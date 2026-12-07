package feature_test

import (
	"testing"
	"time"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestTheDashboardPageRenders(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/dashboard").AssertOK().AssertInertia("Dashboard")
}

func TestDashboardDisplaysRealMemberAndEventData(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	occID, err := db.Table("occupations").InsertGetID(ctx, db.Values{
		"name":       "Backend Engineer",
		"sort_order": 1,
		"is_active":  true,
		"created_at": now,
		"updated_at": now,
	})
	if err != nil {
		t.Fatalf("insert occupation: %v", err)
	}

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "dash-member-1",
		"name":           "Siti Rahma",
		"email":          "siti@example.com",
		"email_verified": true,
		"is_onboard":     true,
		"is_mentor":      true,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert dash-member-1: %v", err)
	}

	if err := db.Table("profiles").Insert(ctx, db.Values{
		"user_id":               "dash-member-1",
		"username":              "siti_dev",
		"occupation_id":         occID,
		"job_level":             "senior",
		"institution":           "Pasdev Studio",
		"work_experience_years": 5,
		"province":              "JAWA TIMUR",
		"regency":               "KOTA PASURUAN",
		"created_at":            now,
		"updated_at":            now,
	}); err != nil {
		t.Fatalf("insert profile: %v", err)
	}

	if err := db.Table("events").Insert(ctx, db.Values{
		"slug":        "pasdev-meetup-go",
		"title":       "Pasdev Meetup Go & Inertia",
		"category":    "Tech Meetup",
		"date":        "2099-12-20",
		"location":    "Pasuruan",
		"is_online":   false,
		"description": "Belajar Go bersama komunitas.",
		"fee":         0,
		"created_at":  now,
		"updated_at":  now,
	}); err != nil {
		t.Fatalf("insert upcoming event: %v", err)
	}

	if err := db.Table("events").Insert(ctx, db.Values{
		"slug":        "pasdev-workshop-react",
		"title":       "Workshop React Dasar",
		"category":    "Workshop",
		"date":        "2020-05-10",
		"location":    "Online via Zoom",
		"is_online":   true,
		"description": "Workshop pengenalan React.",
		"fee":         0,
		"created_at":  now,
		"updated_at":  now,
	}); err != nil {
		t.Fatalf("insert completed event: %v", err)
	}

	client.ActingAs(&actor).Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("kpi.total_members", 1).
		AssertProp("kpi.total_mentors", 1).
		AssertProp("kpi.total_events", 2).
		AssertProp("kpi.upcoming_events", 1).
		AssertProp("kpi.completed_events", 1).
		AssertProp("kpi.online_events", 1).
		AssertProp("kpi.offline_events", 1).
		AssertProp("upcomingEvents.0.title", "Pasdev Meetup Go & Inertia").
		AssertProp("recentMembers.0.name", "Siti Rahma").
		AssertProp("topRegencies.0.name", "KOTA PASURUAN").
		AssertProp("topOccupations.0.name", "Backend Engineer")
}
