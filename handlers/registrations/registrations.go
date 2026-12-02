package registrations

import (
	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Registration struct {
	Name     string `json:"name"`
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *Registration) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name,
			rule.Required.Message("名前を入力してください。"),
			rule.Max(255).Message("名前は255文字以内で入力してください。"),
		),
		rule.Field(&f.Email,
			rule.Required.Message("メールアドレスを入力してください。"),
			rule.Email.Message("メールアドレスの形式が正しくありません。"),
			rule.Max(255).Message("メールアドレスは255文字以内で入力してください。"),
			model.Unique[models.User]().Message("このメールアドレスはすでに登録されています。"),
		),
		rule.Field(&f.Password,
			rule.Required.Message("パスワードを入力してください。"),
			rule.Password.Message("パスワードは8文字以上で入力してください。"),
			hash.Password.Message("パスワードが長すぎます。"),
			rule.Confirmed.Message("確認用のパスワードが一致しません。"),
		),
	)
}

func Create(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "新規登録"})

	return inertia.Render("Auth/Register", inertia.Props{})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[Registration]()
	if err != nil {
		return web.Fail(err)
	}

	password, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{Name: form.Name, Email: form.Email, Password: password}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("todos.index")
}
