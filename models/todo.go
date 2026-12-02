package models

import (
	"time"

	"go.laravel.com/auth"
)

type Todo struct {
	ID        int64     `json:"id"`
	UserID    int64     `json:"user_id"`
	Title     string    `json:"title"`
	Completed bool      `json:"completed" db:",default"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	User *User `json:"user,omitzero" model:"belongs_to"`
}

func UpdateTodo(todo *Todo) auth.Ability[User] {
	return todo.ownerOnly
}

func DeleteTodo(todo *Todo) auth.Ability[User] {
	return todo.ownerOnly
}

func (todo *Todo) ownerOnly(user *User) error {
	if user.ID != todo.UserID {
		return auth.DenyAsNotFound()
	}

	return nil
}
