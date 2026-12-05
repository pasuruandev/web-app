package sql_test

import (
	"testing"

	"go.laravel.com/factory"
	"go.laravel.com/hash"
	"go.laravel.com/model"
	"go.laravel.com/pagination"

	"app/database/factories"
	"app/models"
	"app/repositories/sql"
	"app/tests"
)

func TestSQLUserRepositoryPaginateFiltersAndOrdersByLatestID(t *testing.T) {
	client := tests.New(t)
	repo := sql.NewUserRepository()

	alice := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Name = "Alice Anderson"
		u.Email = "alice@example.com"
	}))
	bob := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.Name = "Bob Builder"
		u.Email = "bob@example.com"
	}))

	all, err := repo.Paginate(client.Context(), "", pagination.Page{Number: 1, Size: 10})
	if err != nil {
		t.Fatalf("paginate all failed: %v", err)
	}
	if all.Total() != 2 {
		t.Fatalf("expected total 2, got %d", all.Total())
	}
	if items := all.Items(); items[0].ID != bob.ID || items[1].ID != alice.ID {
		t.Fatalf("expected latest-first order [%d, %d], got [%d, %d]", bob.ID, alice.ID, items[0].ID, items[1].ID)
	}

	byName, err := repo.Paginate(client.Context(), "alice", pagination.Page{Number: 1, Size: 10})
	if err != nil {
		t.Fatalf("paginate by name failed: %v", err)
	}
	if byName.Total() != 1 || byName.Items()[0].ID != alice.ID {
		t.Fatalf("expected only Alice (%d), got %+v", alice.ID, byName.Items())
	}

	byEmail, err := repo.Paginate(client.Context(), "BOB@EXAMPLE", pagination.Page{Number: 1, Size: 10})
	if err != nil {
		t.Fatalf("paginate by email failed: %v", err)
	}
	if byEmail.Total() != 1 || byEmail.Items()[0].ID != bob.ID {
		t.Fatalf("expected only Bob (%d), got %+v", bob.ID, byEmail.Items())
	}
}

func TestSQLUserRepositoryCreateHashesPasswordAndSetsVerifiedAt(t *testing.T) {
	client := tests.New(t)
	repo := sql.NewUserRepository()

	created, err := repo.Create(client.Context(), sql.CreateUserData{
		Name:     "Jane Doe",
		Email:    "jane@example.com",
		Password: "secret123",
	})
	if err != nil {
		t.Fatalf("create failed: %v", err)
	}

	if created.ID == 0 {
		t.Fatalf("expected non-zero user ID")
	}
	if created.EmailVerifiedAt == nil {
		t.Fatalf("expected email_verified_at to be set")
	}
	if !hash.Check("secret123", created.Password) {
		t.Fatalf("expected password to be hashed")
	}
}

func TestSQLUserRepositoryUpdateHandlesOptionalPassword(t *testing.T) {
	client := tests.New(t)
	repo := sql.NewUserRepository()

	user, err := repo.Create(client.Context(), sql.CreateUserData{
		Name:     "Original",
		Email:    "original@example.com",
		Password: "oldpassword1",
	})
	if err != nil {
		t.Fatalf("setup create failed: %v", err)
	}

	updatedWithoutPassword, err := repo.Update(client.Context(), user, sql.UpdateUserData{
		Name:     "Renamed",
		Email:    "renamed@example.com",
		Password: nil,
	})
	if err != nil {
		t.Fatalf("update without password failed: %v", err)
	}
	if updatedWithoutPassword.Name != "Renamed" || updatedWithoutPassword.Email != "renamed@example.com" {
		t.Fatalf("unexpected updated fields: %+v", updatedWithoutPassword)
	}
	if !hash.Check("oldpassword1", updatedWithoutPassword.Password) {
		t.Fatalf("expected existing password to remain unchanged")
	}

	newPassword := "newpassword2"
	updatedWithPassword, err := repo.Update(client.Context(), updatedWithoutPassword, sql.UpdateUserData{
		Name:     "Renamed Again",
		Email:    "renamed@example.com",
		Password: &newPassword,
	})
	if err != nil {
		t.Fatalf("update with password failed: %v", err)
	}

	persisted, err := model.Find[models.User](client.Context(), updatedWithPassword.ID)
	if err != nil {
		t.Fatalf("reload failed: %v", err)
	}
	if !hash.Check("newpassword2", persisted.Password) {
		t.Fatalf("expected updated password to be hashed and persisted")
	}
}

func TestSQLUserRepositoryDeleteSoftDeletesUser(t *testing.T) {
	client := tests.New(t)
	repo := sql.NewUserRepository()
	user := client.Create(factories.User)

	if err := repo.Delete(client.Context(), user, nil); err != nil {
		t.Fatalf("delete failed: %v", err)
	}

	reloaded, err := model.Find[models.User](client.Context(), user.ID)
	if err != nil {
		t.Fatalf("reload deleted user: %v", err)
	}
	if reloaded.DeletedAt == nil {
		t.Fatalf("expected deleted_at to be set")
	}
}
