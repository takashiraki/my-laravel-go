package jobs

import (
	"context"
	"log/slog"

	"app/models"
)

type LogNewTodo struct {
	Todo models.Todo `queue:"model"`
}

func (j LogNewTodo) Handle(ctx context.Context) error {
	slog.InfoContext(ctx, "Todoが追加されました", "id", j.Todo.ID)

	return nil
}
