package usecases_test

import (
	"context"
	"errors"
	"testing"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
	"app/usecases"
)

type mockUserRepository struct {
	paginateFn func(ctx context.Context, search string, page pagination.Page) (*pagination.Paginator[models.User], error)
	createFn   func(ctx context.Context, data sql.CreateUserData) (models.User, error)
	updateFn   func(ctx context.Context, user models.User, data sql.UpdateUserData) (models.User, error)
	deleteFn   func(ctx context.Context, user models.User, deletedBy *int64) error
}

func (m *mockUserRepository) Paginate(
	ctx context.Context,
	search string,
	page pagination.Page,
) (*pagination.Paginator[models.User], error) {
	return m.paginateFn(ctx, search, page)
}

func (m *mockUserRepository) Create(ctx context.Context, data sql.CreateUserData) (models.User, error) {
	return m.createFn(ctx, data)
}

func (m *mockUserRepository) Update(
	ctx context.Context,
	user models.User,
	data sql.UpdateUserData,
) (models.User, error) {
	return m.updateFn(ctx, user, data)
}

func (m *mockUserRepository) Delete(ctx context.Context, user models.User, deletedBy *int64) error {
	return m.deleteFn(ctx, user, deletedBy)
}

func TestUserUsecaseListTrimsSearchAndDelegatesToRepository(t *testing.T) {
	var gotSearch string
	var gotPage pagination.Page
	wantPage := pagination.Page{Number: 2, Size: 10}
	wantPaginator := &pagination.Paginator[models.User]{}

	uc := usecases.NewUserUsecase(&mockUserRepository{
		paginateFn: func(_ context.Context, search string, page pagination.Page) (*pagination.Paginator[models.User], error) {
			gotSearch = search
			gotPage = page
			return wantPaginator, nil
		},
	})

	got, err := uc.List(context.Background(), "  alice  ", wantPage)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got != wantPaginator {
		t.Fatalf("expected paginator pointer %p, got %p", wantPaginator, got)
	}
	if gotSearch != "alice" {
		t.Fatalf("expected trimmed search %q, got %q", "alice", gotSearch)
	}
	if gotPage.Number != wantPage.Number || gotPage.Size != wantPage.Size {
		t.Fatalf("expected page %+v, got %+v", wantPage, gotPage)
	}
}

func TestUserUsecaseCreateDelegatesAndPropagatesError(t *testing.T) {
	wantUser := models.User{ID: 7, Name: "Jane", Email: "jane@example.com"}
	wantData := sql.CreateUserData{Name: "Jane", Email: "jane@example.com", Password: "secret123"}

	uc := usecases.NewUserUsecase(&mockUserRepository{
		createFn: func(_ context.Context, data sql.CreateUserData) (models.User, error) {
			if data != wantData {
				t.Fatalf("expected data %+v, got %+v", wantData, data)
			}
			return wantUser, nil
		},
	})

	got, err := uc.Create(context.Background(), wantData)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got.ID != wantUser.ID || got.Email != wantUser.Email {
		t.Fatalf("expected user %+v, got %+v", wantUser, got)
	}

	wantErr := errors.New("create failed")
	ucErr := usecases.NewUserUsecase(&mockUserRepository{
		createFn: func(context.Context, sql.CreateUserData) (models.User, error) {
			return models.User{}, wantErr
		},
	})

	if _, err := ucErr.Create(context.Background(), wantData); !errors.Is(err, wantErr) {
		t.Fatalf("expected error %v, got %v", wantErr, err)
	}
}

func TestUserUsecaseUpdateDelegatesAndPropagatesError(t *testing.T) {
	existing := models.User{ID: 3, Name: "Old", Email: "old@example.com"}
	newPassword := "newsecret123"
	updateData := sql.UpdateUserData{Name: "New", Email: "new@example.com", Password: &newPassword}

	uc := usecases.NewUserUsecase(&mockUserRepository{
		updateFn: func(_ context.Context, user models.User, data sql.UpdateUserData) (models.User, error) {
			if user.ID != existing.ID {
				t.Fatalf("expected user ID %d, got %d", existing.ID, user.ID)
			}
			if data.Name != updateData.Name || data.Email != updateData.Email || data.Password != updateData.Password {
				t.Fatalf("unexpected update data: %+v", data)
			}
			user.Name = data.Name
			user.Email = data.Email
			return user, nil
		},
	})

	got, err := uc.Update(context.Background(), existing, updateData)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got.Name != "New" || got.Email != "new@example.com" {
		t.Fatalf("unexpected updated user: %+v", got)
	}

	wantErr := errors.New("update failed")
	ucErr := usecases.NewUserUsecase(&mockUserRepository{
		updateFn: func(context.Context, models.User, sql.UpdateUserData) (models.User, error) {
			return models.User{}, wantErr
		},
	})

	if _, err := ucErr.Update(context.Background(), existing, updateData); !errors.Is(err, wantErr) {
		t.Fatalf("expected error %v, got %v", wantErr, err)
	}
}

func TestUserUsecaseResetPasswordDelegatesWithDefaultPassword(t *testing.T) {
	existing := models.User{
		ID:         5,
		Name:       "Jane",
		Email:      "jane@example.com",
		RoleAccess: models.RoleAdmin,
		IsActive:   true,
	}
	actorID := int64(1)

	expectedPassword := models.DefaultUserPassword()
	uc := usecases.NewUserUsecase(&mockUserRepository{
		updateFn: func(_ context.Context, user models.User, data sql.UpdateUserData) (models.User, error) {
			if user.ID != existing.ID {
				t.Fatalf("expected user ID %d, got %d", existing.ID, user.ID)
			}
			if data.Password == nil || *data.Password != expectedPassword {
				t.Fatalf("expected default password %q, got %v", expectedPassword, data.Password)
			}
			if data.Name != existing.Name || data.Email != existing.Email || data.RoleAccess != existing.RoleAccess {
				t.Fatalf("expected existing user fields to be preserved, got %+v", data)
			}
			return user, nil
		},
	})

	if _, err := uc.ResetPassword(context.Background(), existing, &actorID); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestUserUsecaseResetPasswordUsesEnvDefaultPassword(t *testing.T) {
	t.Setenv("DEFAULT_USER_PASSWORD", "custom-env-pass")

	existing := models.User{
		ID:         5,
		Name:       "Jane",
		Email:      "jane@example.com",
		RoleAccess: models.RoleAdmin,
		IsActive:   true,
	}
	actorID := int64(1)

	uc := usecases.NewUserUsecase(&mockUserRepository{
		updateFn: func(_ context.Context, user models.User, data sql.UpdateUserData) (models.User, error) {
			if data.Password == nil || *data.Password != "custom-env-pass" {
				t.Fatalf("expected default password %q, got %v", "custom-env-pass", data.Password)
			}
			return user, nil
		},
	})

	if _, err := uc.ResetPassword(context.Background(), existing, &actorID); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}

func TestUserUsecaseDeleteDelegatesAndPropagatesError(t *testing.T) {
	target := models.User{ID: 9, Name: "Delete Me"}
	var deletedID int64

	uc := usecases.NewUserUsecase(&mockUserRepository{
		deleteFn: func(_ context.Context, user models.User, _ *int64) error {
			deletedID = user.ID
			return nil
		},
	})

	if err := uc.Delete(context.Background(), target, nil); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if deletedID != target.ID {
		t.Fatalf("expected deleted ID %d, got %d", target.ID, deletedID)
	}

	wantErr := errors.New("delete failed")
	ucErr := usecases.NewUserUsecase(&mockUserRepository{
		deleteFn: func(context.Context, models.User, *int64) error {
			return wantErr
		},
	})

	if err := ucErr.Delete(context.Background(), target, nil); !errors.Is(err, wantErr) {
		t.Fatalf("expected error %v, got %v", wantErr, err)
	}
}
