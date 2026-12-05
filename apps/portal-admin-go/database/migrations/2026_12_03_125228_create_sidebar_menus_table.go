package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSidebarMenusTable(ctx context.Context) error {
	return schema.Create(ctx, "sidebar_menus", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("parent_id").Nullable().References("sidebar_menus").CascadeOnDelete()
		table.String("label")
		table.String("route_name").Nullable()
		table.String("icon").Nullable()
		table.String("group")
		table.Integer("sort_order").Default(0)
		table.Boolean("is_active").Default(true)
		table.BigInteger("created_by").Nullable()
		table.BigInteger("updated_by").Nullable()
		table.BigInteger("deleted_by").Nullable()
		table.Timestamps()
		table.Timestamp("deleted_at").Nullable()

		table.Index("parent_id")
		table.Index("group", "sort_order")
	})
}
