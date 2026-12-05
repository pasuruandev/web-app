package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSidebarMenuGroupsTable(ctx context.Context) error {
	return schema.Create(ctx, "sidebar_menu_groups", func(table *schema.Blueprint) {
		table.ID()
		table.String("key").Unique()
		table.String("label")
		table.String("color").Default("blue")
		table.Integer("sort_order").Default(0)
		table.Timestamps()
	})
}
