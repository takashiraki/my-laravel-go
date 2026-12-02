package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestVisitorsCanRegister(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {"Taro"},
		"email":                 {"Taro@example.com"},
		"password":              {"password123"},
		"password_confirmation": {"password123"},
	}).AssertRedirect("/todos").AssertAuthenticated()

	client.AssertDatabaseHas("users", db.Values{"email": "taro@example.com"})
}

func TestAnEmailCanOnlyBeRegisteredOnce(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/register", url.Values{
		"name":                  {"Taro"},
		"email":                 {user.Email},
		"password":              {"short"},
		"password_confirmation": {"short"},
	}).AssertInvalid("email", "password")
}

func TestUsersCanLogIn(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}, "remember": {"true"}}).
		AssertRedirect("/todos").
		AssertAuthenticatedAs(&user).
		AssertCookiePresent("remember_web")

	client.Get("/login").AssertRedirect("/")
}

func TestRepeatedLoginFailuresAreBlocked(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	for range 5 {
		client.Post("/login", url.Values{"email": {user.Email}, "password": {"wrong"}}).
			AssertInvalidMessage("email", "正しくありません")
	}

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).
		AssertInvalidMessage("email", "失敗が続いています")
}

func TestUsersCanLogOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).
		AssertAuthenticatedAs(&user)

	client.Post("/logout", nil).AssertRedirect("/login").AssertGuest()
}
