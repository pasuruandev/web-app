package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/factory"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestUsersIndexListsAndSearchesUsers(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	alice := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Name = "Alice Anderson"
		u.Email = "alice@example.com"
	}))
	client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Name = "Bob Builder"
		u.Email = "bob@example.com"
	}))

	client.ActingAs(&actor).Get("/users").
		AssertOK().
		AssertInertia("Users/Index").
		AssertProp("filters.search", "").
		AssertProp("roleAccessOptions.0.value", models.RoleSuperAdmin)

	client.ActingAs(&actor).Get("/users?search=Alice").
		AssertOK().
		AssertInertia("Users/Index").
		AssertProp("filters.search", "Alice").
		AssertProp("users.total", 1).
		AssertProp("users.data.0.id", alice.ID)
}

func TestUsersCreatePageRenders(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)

	client.ActingAs(&actor).Get("/users/create").
		AssertOK().
		AssertInertia("Users/Create").
		AssertProp("roleAccessOptions.0.value", models.RoleSuperAdmin)
}

func TestUsersStoreCreatesUserAndValidatesInput(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)

	client.ActingAs(&actor).Post("/users", url.Values{
		"name":        {""},
		"email":       {"not-an-email"},
		"password":    {"short"},
		"role_access": {"99"},
	}).AssertInvalid("name", "email", "password", "role_access")

	client.ActingAs(&actor).Post("/users", url.Values{
		"name":        {"Jane Doe"},
		"email":       {"Jane@Example.com"},
		"password":    {"secret123"},
		"role_access": {fmt.Sprintf("%d", models.RoleAdmin)},
	}).AssertRedirect("/users")

	client.AssertDatabaseHas("users", db.Values{
		"name":        "Jane Doe",
		"email":       "jane@example.com",
		"role_access": models.RoleAdmin,
	})

	created, err := model.Query[models.User]().WhereEq("email", "jane@example.com").First(client.Context())
	if err != nil {
		t.Fatalf("expected created user: %v", err)
	}
	if !hash.Check("secret123", created.Password) {
		t.Fatalf("expected stored password to be hashed")
	}
	if created.EmailVerifiedAt == nil {
		t.Fatalf("expected created user to have email_verified_at set")
	}

	client.ActingAs(&actor).Post("/users", url.Values{
		"name":     {"Duplicate"},
		"email":    {"jane@example.com"},
		"password": {"secret123"},
	}).AssertInvalid("email")
}

func TestUsersShowAndEditPagesRender(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get(fmt.Sprintf("/users/%d", user.ID)).
		AssertOK().
		AssertInertia("Users/Show").
		AssertProp("user.id", user.ID).
		AssertProp("roleAccessOptions.0.value", models.RoleSuperAdmin)

	client.ActingAs(&user).Get(fmt.Sprintf("/users/%d/edit", user.ID)).
		AssertOK().
		AssertInertia("Users/Edit").
		AssertProp("user.id", user.ID).
		AssertProp("roleAccessOptions.0.value", models.RoleSuperAdmin)
}

func TestUsersUpdateModifiesUserAndIgnoresOwnEmail(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Name = "Original Name"
		u.Email = "original@example.com"
	}))
	other := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Email = "other@example.com"
	}))

	client.ActingAs(&user).Put(fmt.Sprintf("/users/%d", user.ID), url.Values{
		"name":        {"Updated Name"},
		"email":       {"original@example.com"},
		"role_access": {fmt.Sprintf("%d", models.RoleAdmin)},
	}).AssertRedirect("/users")

	client.AssertDatabaseHas("users", db.Values{
		"id":          user.ID,
		"name":        "Updated Name",
		"email":       "original@example.com",
		"role_access": models.RoleAdmin,
	})

	client.ActingAs(&user).Put(fmt.Sprintf("/users/%d", user.ID), url.Values{
		"name":        {"Updated Name"},
		"email":       {other.Email},
		"role_access": {"99"},
	}).AssertInvalid("email", "role_access")
}

func TestUsersResetPasswordResetsToDefaultPassword(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	user := client.Create(factories.User)

	client.ActingAs(&actor).Post(fmt.Sprintf("/users/%d/reset-password", user.ID), url.Values{}).
		AssertRedirect(fmt.Sprintf("/users/%d", user.ID))

	reloaded, err := model.Find[models.User](client.Context(), user.ID)
	if err != nil {
		t.Fatalf("reload user: %v", err)
	}
	expectedPassword := models.DefaultUserPassword()
	if !hash.Check(expectedPassword, reloaded.Password) {
		t.Fatalf("expected password to be reset to %q", expectedPassword)
	}
}

func TestUsersDestroyDeletesUser(t *testing.T) {
	client := tests.New(t)
	actor := client.Create(factories.User)
	user := client.Create(factories.User)

	client.ActingAs(&actor).Delete(fmt.Sprintf("/users/%d", user.ID)).AssertRedirect("/users")

	reloaded, err := model.Find[models.User](client.Context(), user.ID)
	if err != nil {
		t.Fatalf("reload deleted user: %v", err)
	}
	if reloaded.DeletedAt == nil {
		t.Fatalf("expected deleted_at to be set")
	}
}
