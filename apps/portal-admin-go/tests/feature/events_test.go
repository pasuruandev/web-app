package feature_test

import (
	"bytes"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"net/url"
	"strings"
	"testing"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/tests"
)

func TestEventsRequiresAuthentication(t *testing.T) {
	client := tests.New(t)
	client.Get("/events").AssertRedirect("/login")
}

func TestEventsIndexListsAndFiltersEvents(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	if err := db.Table("events").Insert(ctx, db.Values{
		"slug":        "meetup-web-modern-nextjs",
		"title":       "Meetup: Membangun Web Modern dengan Next.js",
		"category":    "Tech Meetup",
		"date":        "2099-12-05",
		"location":    "Pasuruan",
		"is_online":   false,
		"description": "Ngobrol santai seputar arsitektur web modern.",
		"fee":         0,
		"created_at":  now,
		"updated_at":  now,
	}); err != nil {
		t.Fatalf("insert event-1: %v", err)
	}

	if err := db.Table("events").Insert(ctx, db.Values{
		"slug":        "workshop-figma-untuk-pemula",
		"title":       "Workshop UI/UX: Figma untuk Pemula",
		"category":    "Workshop",
		"date":        "2020-11-10",
		"location":    "Online via Zoom",
		"is_online":   true,
		"description": "Praktik langsung merancang wireframe di Figma.",
		"fee":         0,
		"created_at":  now,
		"updated_at":  now,
	}); err != nil {
		t.Fatalf("insert event-2: %v", err)
	}

	client.ActingAs(&actor).Get("/events").
		AssertOK().
		AssertInertia("Events/Index").
		AssertProp("events.total", 2)

	client.ActingAs(&actor).Get("/events?keywords=Next.js").
		AssertOK().
		AssertInertia("Events/Index").
		AssertProp("events.total", 1).
		AssertProp("events.data.0.slug", "meetup-web-modern-nextjs")

	client.ActingAs(&actor).Get("/events?category=Workshop").
		AssertOK().
		AssertInertia("Events/Index").
		AssertProp("events.total", 1).
		AssertProp("events.data.0.slug", "workshop-figma-untuk-pemula")

	client.ActingAs(&actor).Get("/events?status=completed").
		AssertOK().
		AssertInertia("Events/Index").
		AssertProp("events.total", 1).
		AssertProp("events.data.0.slug", "workshop-figma-untuk-pemula")
}

func TestEventsCrudLifecycle(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	for _, member := range []struct {
		id    string
		name  string
		email string
	}{
		{id: "spk-1", name: "Raka Pratama", email: "raka@example.com"},
		{id: "spk-2", name: "Nadia Putri", email: "nadia@example.com"},
	} {
		if err := db.Table("user").Insert(ctx, db.Values{
			"id":             member.id,
			"name":           member.name,
			"email":          member.email,
			"email_verified": true,
			"is_onboard":     true,
			"is_mentor":      true,
			"created_at":     now,
			"updated_at":     now,
		}); err != nil {
			t.Fatalf("insert speaker member %s: %v", member.id, err)
		}
	}

	client.ActingAs(&actor).Get("/events/create").
		AssertOK().
		AssertInertia("Events/Create").
		AssertProp("speakerMembers.0.name", "Nadia Putri").
		AssertProp("speakerMembers.1.name", "Raka Pratama")

	client.ActingAs(&actor).PostJSON("/events", map[string]any{
		"slug":                  "meetup-web-modern-nextjs",
		"title":                 "Meetup: Membangun Web Modern dengan Next.js",
		"category":              "Tech Meetup",
		"date":                  "2099-12-05",
		"start_time":            "09:00",
		"end_time":              "12:00",
		"location":              "Pasuruan",
		"description":           "Ngobrol santai seputar Next.js.",
		"benefits":              `["App Router","Deployment"]`,
		"notes":                 `["Bawa laptop"]`,
		"fee":                   0,
		"requires_verification": true,
		"speakers": []map[string]any{
			{"user_id": "spk-1", "role": "Frontend Lead", "topic": "App Router"},
			{"user_id": "spk-2", "role": "Staff Engineer", "topic": "Server Components"},
		},
	}).AssertRedirect("/events")

	type eventRow struct {
		ID   int64  `db:"id"`
		Date string `db:"date"`
	}

	created, err := db.Table("events").Select("id", "date").WhereEq("slug", "meetup-web-modern-nextjs").First[eventRow](ctx)
	if err != nil || created.ID == 0 {
		t.Fatalf("expected created event, err=%v id=%d", err, created.ID)
	}

	speakerCount, err := db.Table("event_speakers").WhereEq("event_id", created.ID).Count(ctx)
	if err != nil || speakerCount != 2 {
		t.Fatalf("expected 2 speakers, got %d err=%v", speakerCount, err)
	}

	client.ActingAs(&actor).Get(fmt.Sprintf("/events/%d", created.ID)).
		AssertOK().
		AssertInertia("Events/Show").
		AssertProp("event.slug", "meetup-web-modern-nextjs").
		AssertProp("event.status", "upcoming").
		AssertProp("event.requires_verification", true).
		AssertProp("event.speakers.0.user_id", "spk-1").
		AssertProp("event.speakers.1.user_id", "spk-2")

	client.ActingAs(&actor).Get(fmt.Sprintf("/events/%d/edit", created.ID)).
		AssertOK().
		AssertInertia("Events/Edit").
		AssertProp("event.id", int(created.ID)).
		AssertProp("speakerMembers.0.name", "Nadia Putri")

	client.ActingAs(&actor).PutJSON(fmt.Sprintf("/events/%d", created.ID), map[string]any{
		"slug":                  "meetup-web-modern-nextjs",
		"title":                 "Meetup: Membangun Web Modern dengan Next.js (Updated)",
		"category":              "Tech Meetup",
		"date":                  "2020-12-05",
		"location":              "Pasuruan",
		"description":           "Ngobrol santai seputar Next.js.",
		"fee":                   0,
		"requires_verification": false,
		"speakers": []map[string]any{
			{"user_id": "spk-2", "role": "Staff Engineer", "topic": "Deployment"},
		},
	}).AssertRedirect("/events")

	client.ActingAs(&actor).Get(fmt.Sprintf("/events/%d", created.ID)).
		AssertOK().
		AssertInertia("Events/Show").
		AssertProp("event.status", "completed").
		AssertProp("event.requires_verification", false)

	speakerCountAfterUpdate, err := db.Table("event_speakers").WhereEq("event_id", created.ID).Count(ctx)
	if err != nil || speakerCountAfterUpdate != 1 {
		t.Fatalf("expected 1 speaker after update, got %d err=%v", speakerCountAfterUpdate, err)
	}

	client.ActingAs(&actor).Delete(fmt.Sprintf("/events/%d", created.ID)).
		AssertRedirect("/events")

	count, err := db.Table("events").WhereEq("id", created.ID).Count(ctx)
	if err != nil {
		t.Fatalf("count deleted event: %v", err)
	}
	if count != 0 {
		t.Fatalf("expected event to be deleted, count=%d", count)
	}

	speakerCountAfterDelete, err := db.Table("event_speakers").WhereEq("event_id", created.ID).Count(ctx)
	if err != nil || speakerCountAfterDelete != 0 {
		t.Fatalf("expected 0 speakers after delete, got %d err=%v", speakerCountAfterDelete, err)
	}
}

func TestEventsBannerUploadToStorage(t *testing.T) {
	client := tests.New(t, laraveltest.FakeDisk("public"))
	actor := client.Create(factories.User)
	ctx := client.Context()

	img := image.NewRGBA(image.Rect(0, 0, 4, 4))
	img.Set(0, 0, color.RGBA{R: 16, G: 185, B: 129, A: 255})
	var buf bytes.Buffer
	if err := png.Encode(&buf, img); err != nil {
		t.Fatalf("encode png: %v", err)
	}

	client.ActingAs(&actor).Upload("/events", url.Values{
		"slug":        {"meetup-banner-upload"},
		"title":       {"Meetup Banner Upload"},
		"category":    {"Tech Meetup"},
		"date":        {"2099-12-05"},
		"location":    {"Pasuruan"},
		"description": {"Event dengan upload banner."},
	}, webtest.File{
		Field:   "banner",
		Name:    "banner.png",
		Content: buf.Bytes(),
	}).AssertRedirect("/events")

	type bannerRow struct {
		BannerURL *string `db:"banner_url"`
	}
	row, err := db.Table("events").Select("banner_url").WhereEq("slug", "meetup-banner-upload").First[bannerRow](ctx)
	if err != nil {
		t.Fatalf("fetch uploaded event: %v", err)
	}
	if row.BannerURL == nil || !strings.Contains(*row.BannerURL, "event-banners/") {
		t.Fatalf("expected banner_url under event-banners/, got %v", row.BannerURL)
	}
}
