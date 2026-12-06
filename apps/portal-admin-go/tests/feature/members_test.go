package feature_test

import (
	"fmt"
	"net/url"
	"testing"
	"time"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestMembersRequiresAuthentication(t *testing.T) {
	client := tests.New(t)
	client.Get("/members").AssertRedirect("/login")
}

func TestMembersIndexListsAndFiltersMembers(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	occID, err := db.Table("occupations").InsertGetID(ctx, db.Values{
		"name":       "Software Engineer",
		"sort_order": 1,
		"is_active":  true,
		"created_at": now,
		"updated_at": now,
	})
	if err != nil {
		t.Fatalf("insert occupation: %v", err)
	}

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-1",
		"name":           "Budi Santoso",
		"email":          "budi@example.com",
		"email_verified": true,
		"is_onboard":     true,
		"is_mentor":      true,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert member-1: %v", err)
	}

	if err := db.Table("profiles").Insert(ctx, db.Values{
		"user_id":               "member-1",
		"username":              "budi_dev",
		"occupation_id":         occID,
		"job_level":             "medior",
		"institution":           "Pasuruan Tech",
		"work_experience_years": 3,
		"province":              "JAWA TIMUR",
		"regency":               "KAB. PASURUAN",
		"bio":                   "Backend developer",
		"created_at":            now,
		"updated_at":            now,
	}); err != nil {
		t.Fatalf("insert profile-1: %v", err)
	}

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-2",
		"name":           "Siti Aminah",
		"email":          "siti@example.com",
		"email_verified": false,
		"is_onboard":     false,
		"is_mentor":      false,
		"created_at":     now.Add(-time.Hour),
		"updated_at":     now.Add(-time.Hour),
	}); err != nil {
		t.Fatalf("insert member-2: %v", err)
	}

	client.ActingAs(&actor).Get("/members").
		AssertOK().
		AssertInertia("Members/Index").
		AssertProp("members.total", 2)

	client.ActingAs(&actor).Get("/members?keywords=budi_dev").
		AssertOK().
		AssertInertia("Members/Index").
		AssertProp("members.total", 1).
		AssertProp("members.data.0.id", "member-1")

	client.ActingAs(&actor).Get("/members?is_onboard=0").
		AssertOK().
		AssertInertia("Members/Index").
		AssertProp("members.total", 1).
		AssertProp("members.data.0.id", "member-2")

	client.ActingAs(&actor).Get("/members?province=JAWA+TIMUR&regency=KAB.+PASURUAN").
		AssertOK().
		AssertInertia("Members/Index").
		AssertProp("members.total", 1).
		AssertProp("members.data.0.id", "member-1")
}

func TestMembersShowAndEditPagesRender(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-show-1",
		"name":           "Andi Wijaya",
		"email":          "andi@example.com",
		"email_verified": true,
		"is_onboard":     false,
		"is_mentor":      false,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert member: %v", err)
	}

	client.ActingAs(&actor).Get("/members/member-show-1").
		AssertOK().
		AssertInertia("Members/Show").
		AssertProp("member.id", "member-show-1").
		AssertProp("webUrl", "http://localhost:3010")

	client.ActingAs(&actor).Get("/members/member-show-1/edit").
		AssertOK().
		AssertInertia("Members/Edit").
		AssertProp("member.id", "member-show-1")
}

func TestMembersUpdateValidatesAndPersistsChanges(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	occID, err := db.Table("occupations").InsertGetID(ctx, db.Values{
		"name":       "Frontend Engineer",
		"sort_order": 1,
		"is_active":  true,
		"created_at": now,
		"updated_at": now,
	})
	if err != nil {
		t.Fatalf("insert occupation: %v", err)
	}

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-edit-1",
		"name":           "Rina Putri",
		"email":          "rina@example.com",
		"email_verified": false,
		"is_onboard":     true,
		"is_mentor":      false,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert member-edit-1: %v", err)
	}

	if err := db.Table("profiles").Insert(ctx, db.Values{
		"user_id":       "member-edit-1",
		"username":      "rina_putri",
		"occupation_id": occID,
		"province":      "JAWA TIMUR",
		"regency":       "KOTA PASURUAN",
		"created_at":    now,
		"updated_at":    now,
	}); err != nil {
		t.Fatalf("insert profile-edit-1: %v", err)
	}

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-other",
		"name":           "Other User",
		"email":          "other@example.com",
		"email_verified": true,
		"is_onboard":     true,
		"is_mentor":      false,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert member-other: %v", err)
	}

	if err := db.Table("profiles").Insert(ctx, db.Values{
		"user_id":       "member-other",
		"username":      "other_user",
		"occupation_id": occID,
		"province":      "JAWA TIMUR",
		"regency":       "KAB. PASURUAN",
		"created_at":    now,
		"updated_at":    now,
	}); err != nil {
		t.Fatalf("insert profile-other: %v", err)
	}

	client.ActingAs(&actor).Put("/members/member-edit-1", url.Values{
		"name":          {"Rina Updated"},
		"email":         {"other@example.com"},
		"username":      {"other_user"},
		"occupation_id": {fmt.Sprintf("%d", occID)},
		"province":      {"JAWA TIMUR"},
		"regency":       {"KOTA PASURUAN"},
	}).AssertInvalid("email", "username")

	client.ActingAs(&actor).Put("/members/member-edit-1", url.Values{
		"name":                  {"Rina Updated"},
		"email":                 {"rina@example.com"},
		"email_verified":        {"true"},
		"is_onboard":            {"true"},
		"is_mentor":             {"true"},
		"username":              {"rina_putri"},
		"occupation_id":         {fmt.Sprintf("%d", occID)},
		"job_level":             {"senior"},
		"institution":           {"Pasdev Studio"},
		"work_experience_years": {"5"},
		"province":              {"JAWA TIMUR"},
		"regency":               {"KAB. PASURUAN"},
		"bio":                   {"Senior engineer"},
	}).AssertRedirect("/members")

	client.AssertDatabaseHas("user", db.Values{
		"id":             "member-edit-1",
		"name":           "Rina Updated",
		"email":          "rina@example.com",
		"email_verified": true,
		"is_mentor":      true,
	})

	client.AssertDatabaseHas("profiles", db.Values{
		"user_id":     "member-edit-1",
		"job_level":   "senior",
		"institution": "Pasdev Studio",
		"regency":     "KAB. PASURUAN",
	})
}

func TestMembersToggleMentorTogglesStatus(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-mentor-1",
		"name":           "Dian Pratama",
		"email":          "dian@example.com",
		"email_verified": true,
		"is_onboard":     true,
		"is_mentor":      false,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert member: %v", err)
	}

	client.ActingAs(&actor).Post("/members/member-mentor-1/toggle-mentor", url.Values{}).
		AssertRedirect("/members/member-mentor-1")

	client.AssertDatabaseHas("user", db.Values{
		"id":        "member-mentor-1",
		"is_mentor": true,
	})

	client.ActingAs(&actor).Post("/members/member-mentor-1/toggle-mentor", url.Values{}).
		AssertRedirect("/members/member-mentor-1")

	client.AssertDatabaseHas("user", db.Values{
		"id":        "member-mentor-1",
		"is_mentor": false,
	})
}

func TestMembersDestroyDeletesMemberAndProfile(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	ctx := client.Context()
	now := time.Now().UTC()

	occID, err := db.Table("occupations").InsertGetID(ctx, db.Values{
		"name":       "Designer",
		"sort_order": 1,
		"is_active":  true,
		"created_at": now,
		"updated_at": now,
	})
	if err != nil {
		t.Fatalf("insert occupation: %v", err)
	}

	if err := db.Table("user").Insert(ctx, db.Values{
		"id":             "member-del-1",
		"name":           "Hapus Saya",
		"email":          "hapus@example.com",
		"email_verified": true,
		"is_onboard":     true,
		"is_mentor":      false,
		"created_at":     now,
		"updated_at":     now,
	}); err != nil {
		t.Fatalf("insert member: %v", err)
	}

	if err := db.Table("profiles").Insert(ctx, db.Values{
		"user_id":       "member-del-1",
		"occupation_id": occID,
		"province":      "JAWA TIMUR",
		"regency":       "KOTA PASURUAN",
		"created_at":    now,
		"updated_at":    now,
	}); err != nil {
		t.Fatalf("insert profile: %v", err)
	}

	client.ActingAs(&actor).Delete("/members/member-del-1").AssertRedirect("/members")

	client.AssertDatabaseMissing("user", db.Values{"id": "member-del-1"})
	client.AssertDatabaseMissing("profiles", db.Values{"user_id": "member-del-1"})
}
