package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/queuetest"

	"app/database/factories"
	"app/jobs"
	"app/models"
	"app/tests"
)

func TestGuestsAreSentToTheLoginPage(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)

	client.Get("/todos").AssertRedirect("/login")
	client.Post("/todos", url.Values{"title": {"x"}}).AssertRedirect("/login")
	client.Patch(todoURL(todo), url.Values{"title": {"x"}}).AssertRedirect("/login")
	client.Delete(todoURL(todo)).AssertRedirect("/login")
}

func TestUsersSeeOnlyTheirOwnTodos(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)
	client.Create(factories.Todo)

	client.ActingAs(todo.User).Get("/todos").
		AssertOK().
		AssertInertia("Todos/Index").
		AssertProp("auth.user", map[string]string{"name": todo.User.Name}).
		AssertProp("todos.0.id", todo.ID).
		AssertPropMissing("todos.1")
}

func TestUsersCanAddATodo(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	queued := queuetest.New(client)

	client.ActingAs(&user).
		Post("/todos", url.Values{"title": {"牛乳を買う"}}).
		AssertRedirect("/todos")

	client.AssertDatabaseHas("todos", db.Values{
		"user_id":   user.ID,
		"title":     "牛乳を買う",
		"completed": false,
	})

	queued.AssertPushedTimes[jobs.LogNewTodo](1)
}

func TestATitleIsRequired(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)
	acting := client.ActingAs(todo.User)

	acting.Post("/todos", url.Values{"title": {""}}).AssertInvalid("title")
	acting.Patch(todoURL(todo), url.Values{"title": {""}}).AssertInvalid("title")
}

func TestUsersCanRenameAndCompleteATodo(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)
	acting := client.ActingAs(todo.User)

	acting.Patch(todoURL(todo), url.Values{"title": {"新しい名前"}}).AssertRedirect("/todos")
	acting.Patch(todoURL(todo), url.Values{"completed": {"true"}}).AssertRedirect("/todos")

	client.AssertDatabaseHas("todos", db.Values{
		"id":        todo.ID,
		"title":     "新しい名前",
		"completed": true,
	})
}

func TestUsersCanDeleteATodo(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)

	client.ActingAs(todo.User).Delete(todoURL(todo)).AssertRedirect("/todos")

	client.AssertModelMissing(&todo)
}

func TestUsersCannotChangeSomeoneElsesTodo(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)
	stranger := client.Create(factories.User)
	acting := client.ActingAs(&stranger)

	acting.Patch(todoURL(todo), url.Values{"title": {"x"}}).AssertNotFound()
	acting.Delete(todoURL(todo)).AssertNotFound()

	client.AssertDatabaseHas("todos", db.Values{"id": todo.ID, "title": todo.Title})
}

func TestLoggingANewTodoSucceeds(t *testing.T) {
	client := tests.New(t)
	todo := client.Create(factories.Todo)

	client.Attempt(jobs.LogNewTodo{Todo: todo}).AssertSucceeded()
}

func todoURL(todo models.Todo) string {
	return fmt.Sprintf("/todos/%d", todo.ID)
}
