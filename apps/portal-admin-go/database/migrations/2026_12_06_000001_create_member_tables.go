package migrations

import (
	"context"

	"go.laravel.com/schema"
)

// createMemberTables ensures Better Auth and profile tables exist in isolated
// test databases while remaining a no-op when running against pasdev_db.
func createMemberTables(ctx context.Context) error {
	hasUser, err := schema.HasTable(ctx, "user")
	if err != nil {
		return err
	}
	if !hasUser {
		err = schema.Create(ctx, "user", func(table *schema.Blueprint) {
			table.String("id").Primary()
			table.String("name")
			table.String("email").Unique()
			table.Boolean("email_verified").Default(false)
			table.Text("image").Nullable()
			table.Boolean("is_onboard").Default(false)
			table.Boolean("is_mentor").Default(false)
			table.Timestamps()
		})
		if err != nil {
			return err
		}
	}

	hasOccupations, err := schema.HasTable(ctx, "occupations")
	if err != nil {
		return err
	}
	if !hasOccupations {
		err = schema.Create(ctx, "occupations", func(table *schema.Blueprint) {
			table.ID()
			table.String("name").Unique()
			table.Integer("sort_order").Default(0)
			table.Boolean("is_active").Default(true)
			table.Timestamps()
		})
		if err != nil {
			return err
		}
	}

	hasProfiles, err := schema.HasTable(ctx, "profiles")
	if err != nil {
		return err
	}
	if !hasProfiles {
		err = schema.Create(ctx, "profiles", func(table *schema.Blueprint) {
			table.String("user_id").Primary()
			table.String("username").Nullable().Unique()
			table.BigInteger("occupation_id")
			table.String("job_level").Nullable()
			table.String("institution").Nullable()
			table.Integer("work_experience_years").Nullable()
			table.String("province")
			table.String("regency")
			table.Text("bio").Nullable()
			table.Text("skills").Nullable()
			table.String("instagram").Nullable()
			table.String("github").Nullable()
			table.String("linkedin").Nullable()
			table.Integer("joined_year").Nullable()
			table.Timestamps()
		})
		if err != nil {
			return err
		}
	}

	return nil
}
