package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addHrefToSidebarMenusTable(ctx context.Context) error {
	hasColumn, err := schema.HasColumn(ctx, "sidebar_menus", "href")
	if err != nil {
		return err
	}
	if hasColumn {
		return nil
	}

	return schema.Alter(ctx, "sidebar_menus", func(table *schema.Blueprint) {
		table.String("href").Nullable()
	})
}
