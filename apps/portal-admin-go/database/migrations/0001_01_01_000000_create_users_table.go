package migrations

import (
	"context"

	"go.laravel.com/schema"
	"go.laravel.com/session"
)

func createUsersTable(ctx context.Context) error {
	err := schema.Create(ctx, "users", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("email").Unique()
		table.Timestamp("email_verified_at").Nullable()
		table.String("password")
		table.RememberToken()
		table.Integer("role_access").Default(3)
		table.Integer("access_type").Nullable()
		table.Boolean("is_active").Default(true)
		table.BigInteger("created_by").Nullable()
		table.BigInteger("updated_by").Nullable()
		table.BigInteger("deleted_by").Nullable()
		table.Timestamps()
		table.Timestamp("deleted_at").Nullable()
	})
	if err != nil {
		return err
	}

	return session.CreateTable(ctx)
}
