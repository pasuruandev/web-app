package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSidebarMenuAccessesTable(ctx context.Context) error {
	return schema.Create(ctx, "sidebar_menu_accesses", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("sidebar_menu_id").Constrained().CascadeOnDelete()
		table.Integer("access_type")
		table.BigInteger("created_by").Nullable()
		table.Timestamp("created_at").Nullable()

		table.Unique("sidebar_menu_id", "access_type").Name("sidebar_menu_accesses_sidebar_menu_id_access_type_unique")
		table.Index("sidebar_menu_id")
	})
}
