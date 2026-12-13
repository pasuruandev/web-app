package feature_test

import (
	"net/url"
	"strings"
	"testing"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/factory"
	"go.laravel.com/hash"
	"go.laravel.com/mailtest"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertRedirect("/login")
	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/users").AssertRedirect("/login")
	client.Get("/sidebar-menus").AssertRedirect("/login")
}

func TestUsersCanLogInAndLogOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Get("/login").AssertOK().AssertInertia("Auth/Login")

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"wrong-password"},
	}).AssertInvalid("credentials").AssertGuest()

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
		"remember": {"1"},
	}).AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user).
		AssertCookiePresent("remember_web")

	client.Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("auth.user.id", user.ID)

	client.Get("/").AssertRedirect("/dashboard")
	client.Get("/login").AssertRedirect("/dashboard")
	client.Get("/register").AssertRedirect("/dashboard")

	client.Post("/logout", nil).
		AssertRedirect("/").
		AssertGuest()

	client.Get("/dashboard").AssertRedirect("/login")
}

func TestInactiveAndSoftDeletedUsersCannotLogIn(t *testing.T) {
	client := tests.New(t)
	inactive := client.Create(factories.User.State(factories.Inactive))
	deleted := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		now := date.Now(client.Context())
		u.DeletedAt = &now
	}))

	client.Post("/login", url.Values{
		"email":    {inactive.Email},
		"password": {"password"},
	}).AssertInvalid("credentials").AssertGuest()

	client.Post("/login", url.Values{
		"email":    {deleted.Email},
		"password": {"password"},
	}).AssertInvalid("credentials").AssertGuest()
}

func TestUsersCanLogInWithPhpBcryptPrefix(t *testing.T) {
	client := tests.New(t)
	hashed, err := hash.Make(client.Context(), "password")
	if err != nil {
		t.Fatalf("hash password: %v", err)
	}
	phpHashed := strings.Replace(hashed, "$2a$", "$2y$", 1)
	phpHashed = strings.Replace(phpHashed, "$2b$", "$2y$", 1)

	user := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Password = phpHashed
	}))

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)
}

func TestLoginAttemptsAreRateLimited(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	for range 5 {
		client.Post("/login", url.Values{
			"email":    {user.Email},
			"password": {"wrong-password"},
		}).AssertInvalid("credentials")
	}

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertInvalid("credentials").AssertGuest()
}

func TestUsersCanRegister(t *testing.T) {
	client := tests.New(t)

	client.Get("/register").AssertOK().AssertInertia("Auth/Register")

	client.Post("/register", url.Values{
		"name":                  {""},
		"email":                 {"not-an-email"},
		"password":              {"short"},
		"password_confirmation": {"mismatch"},
	}).AssertInvalid("name", "email", "password").AssertGuest()

	client.Post("/register", url.Values{
		"name":                  {"New Member"},
		"email":                 {"Member@Example.com"},
		"password":              {"secret123"},
		"password_confirmation": {"secret123"},
	}).AssertRedirect("/dashboard").AssertAuthenticated()

	client.AssertDatabaseHas("users", db.Values{
		"name":        "New Member",
		"email":       "member@example.com",
		"role_access": models.RoleUser,
		"is_active":   true,
	})

	created, err := model.Query[models.User]().WhereEq("email", "member@example.com").First(client.Context())
	if err != nil {
		t.Fatalf("expected registered user: %v", err)
	}
	if !hash.Check("secret123", created.Password) {
		t.Fatalf("expected stored password to be hashed")
	}

	client.Post("/logout", nil).AssertRedirect("/")

	client.Post("/register", url.Values{
		"name":                  {"Duplicate"},
		"email":                 {"member@example.com"},
		"password":              {"secret123"},
		"password_confirmation": {"secret123"},
	}).AssertInvalid("email")
}

func TestUsersCanResetTheirPassword(t *testing.T) {
	client := tests.New(t)
	emails := mailtest.New(client)
	user := client.Create(factories.User)

	client.Get("/forgot-password").AssertOK().AssertInertia("Auth/ForgotPassword")

	client.Post("/forgot-password", url.Values{
		"email": {user.Email},
	}).AssertRedirect("/forgot-password")

	sent := emails.Queued[auth.ResetPasswordEmail]()
	if len(sent) != 1 {
		t.Fatalf("expected 1 reset email queued, got %d", len(sent))
	}

	link, err := url.Parse(sent[0].Mailable.URL)
	if err != nil {
		t.Fatalf("parse reset link: %v", err)
	}
	token := strings.TrimPrefix(link.Path, "/reset-password/")

	client.Get("/reset-password/"+token+"?email="+url.QueryEscape(user.Email)).
		AssertOK().
		AssertInertia("Auth/ResetPassword").
		AssertProp("valid", true).
		AssertProp("email", user.Email)

	client.Post("/reset-password", url.Values{
		"token":                 {token},
		"email":                 {user.Email},
		"password":              {"new-password-123"},
		"password_confirmation": {"new-password-123"},
	}).AssertRedirect("/login")

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"new-password-123"},
	}).AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)
}

func TestUsersCanChangeTheirPassword(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Get("/change-password").AssertRedirect("/login")

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"password"},
	}).AssertRedirect("/change-password").AssertAuthenticatedAs(&user)

	client.Get("/change-password").
		AssertOK().
		AssertInertia("Auth/ChangePassword")

	client.Put("/change-password", url.Values{
		"current_password":      {"wrong-password"},
		"password":              {"short"},
		"password_confirmation": {"mismatch"},
	}).AssertInvalid("current_password", "password")

	client.Put("/change-password", url.Values{
		"current_password":      {"password"},
		"password":              {"new123"},
		"password_confirmation": {"new123"},
	}).AssertRedirect("/change-password").AssertAuthenticatedAs(&user)

	updated, err := model.Query[models.User]().WhereEq("id", user.ID).First(client.Context())
	if err != nil {
		t.Fatalf("reload user: %v", err)
	}
	if !hash.Check("new123", updated.Password) {
		t.Fatalf("expected password to be updated")
	}
}

func TestUsersWithDefaultPasswordMustResetPasswordOnLogin(t *testing.T) {
	t.Setenv("DEFAULT_USER_PASSWORD", "pasdev123")

	client := tests.New(t)
	hashed, err := hash.Make(client.Context(), "pasdev123")
	if err != nil {
		t.Fatalf("hash default password: %v", err)
	}

	user := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Password = hashed
	}))

	client.Get("/force-reset-password").AssertRedirect("/login")

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"pasdev123"},
	}).AssertRedirect("/force-reset-password").AssertAuthenticatedAs(&user)

	client.Get("/").AssertRedirect("/force-reset-password")
	client.Get("/dashboard").AssertRedirect("/force-reset-password")
	client.Get("/change-password").AssertRedirect("/force-reset-password")

	client.Get("/force-reset-password").
		AssertOK().
		AssertInertia("Auth/ForceResetPassword")

	// Cannot keep the default password.
	client.Put("/force-reset-password", url.Values{
		"password":              {"pasdev123"},
		"password_confirmation": {"pasdev123"},
	}).AssertInvalid("password")

	// Must satisfy minimum length and confirmation.
	client.Put("/force-reset-password", url.Values{
		"password":              {"short"},
		"password_confirmation": {"mismatch"},
	}).AssertInvalid("password")

	// Valid new password clears the requirement and redirects to dashboard.
	client.Put("/force-reset-password", url.Values{
		"password":              {"my-new-secure-pass"},
		"password_confirmation": {"my-new-secure-pass"},
	}).AssertRedirect("/dashboard").AssertAuthenticatedAs(&user)

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")
	client.Get("/force-reset-password").AssertRedirect("/dashboard")

	updated, err := model.Query[models.User]().WhereEq("id", user.ID).First(client.Context())
	if err != nil {
		t.Fatalf("reload user: %v", err)
	}
	if !hash.Check("my-new-secure-pass", updated.Password) {
		t.Fatalf("expected password to be updated")
	}
}
