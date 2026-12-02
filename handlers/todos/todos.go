package todos

import (
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/queue"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/jobs"
	"app/models"
)

type NewTodo struct {
	Title string `json:"title"`
}

func (f *NewTodo) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title,
			rule.Required.Message("やることを入力してください。"),
			rule.Max(255).Message("255文字以内で入力してください。"),
		),
	)
}

type EditTodo struct {
	Title     validation.Sometimes[string] `json:"title"`
	Completed validation.Sometimes[bool]   `json:"completed"`
}

func (f *EditTodo) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title,
			rule.Required.Message("やることを入力してください。"),
			rule.Max(255).Message("255文字以内で入力してください。"),
		),
	)
}

func Index(r *web.Request) *web.Response {
	todos, err := model.Query[models.Todo]().
		Where("user_id", "=", models.CurrentUser(r).ID).
		OrderBy("completed").
		OrderByDesc("id").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{Title: "やること"})

	return inertia.Render("Todos/Index", inertia.Props{"todos": todos})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewTodo]()
	if err != nil {
		return web.Fail(err)
	}

	todo := models.Todo{UserID: models.CurrentUser(r).ID, Title: form.Title}
	if err := model.Create(r, &todo); err != nil {
		return web.Fail(err)
	}

	if _, err := queue.Delay(5*time.Second).Dispatch(r, jobs.LogNewTodo{Todo: todo}); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("todos.index")
}

func Update(r *web.Request) *web.Response {
	todo, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.UpdateTodo(&todo)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[EditTodo]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &todo, db.Values{
		"title":     form.Title,
		"completed": form.Completed,
	}); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("todos.index")
}

func Destroy(r *web.Request) *web.Response {
	todo, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteTodo(&todo)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &todo); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("todos.index")
}
