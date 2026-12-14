package migrations

import (
	"context"

	"go.laravel.com/schema"
)

// createEventsTable ensures events and event_speakers tables exist in isolated test
// databases while remaining a no-op when running against pasdev_db (managed by apps/api).
func createEventsTable(ctx context.Context) error {
	hasEvents, err := schema.HasTable(ctx, "events")
	if err != nil {
		return err
	}
	if !hasEvents {
		err = schema.Create(ctx, "events", func(table *schema.Blueprint) {
			table.ID()
			table.String("slug").Unique()
			table.String("title")
			table.String("category")
			table.String("date")
			table.String("end_date").Nullable()
			table.String("start_time").Nullable()
			table.String("end_time").Nullable()
			table.String("location")
			table.String("address").Nullable()
			table.Boolean("is_online").Default(false)
			table.Text("description")
			table.Text("long_description").Nullable()
			table.Text("benefits").Nullable()
			table.Text("notes").Nullable()
			table.Text("agenda").Nullable()
			table.Text("partners").Nullable()
			table.String("banner_url").Nullable()
			table.String("banner_fit").Nullable()
			table.String("hashtag").Nullable()
			table.String("organizer").Nullable()
			table.Integer("fee").Nullable()
			table.Boolean("requires_verification").Default(false)
			table.String("registration_label").Nullable()
			table.String("registration_url").Nullable()
			table.Timestamps()
		})
		if err != nil {
			return err
		}
	}

	hasSpeakers, err := schema.HasTable(ctx, "event_speakers")
	if err != nil {
		return err
	}
	if !hasSpeakers {
		err = schema.Create(ctx, "event_speakers", func(table *schema.Blueprint) {
			table.ID()
			table.BigInteger("event_id")
			table.String("user_id")
			table.String("role").Nullable()
			table.String("topic").Nullable()
			table.Integer("sort_order").Default(0)
			table.Timestamps()
		})
		if err != nil {
			return err
		}
	}

	return nil
}
