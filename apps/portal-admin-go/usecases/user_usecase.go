package usecases

import (
	"context"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

type UserUsecase struct {
	repo sql.UserRepository
}

func NewUserUsecase(repo sql.UserRepository) *UserUsecase {
	return &UserUsecase{repo: repo}
}

func DefaultUserUsecase() *UserUsecase {
	return NewUserUsecase(sql.NewUserRepository())
}

func (u *UserUsecase) List(
	ctx context.Context,
	search string,
	page pagination.Page,
) (*pagination.Paginator[models.User], error) {
	return u.repo.Paginate(ctx, strings.TrimSpace(search), page)
}

func (u *UserUsecase) Create(ctx context.Context, data sql.CreateUserData) (models.User, error) {
	return u.repo.Create(ctx, data)
}

func (u *UserUsecase) Update(
	ctx context.Context,
	user models.User,
	data sql.UpdateUserData,
) (models.User, error) {
	return u.repo.Update(ctx, user, data)
}

func (u *UserUsecase) ResetPassword(
	ctx context.Context,
	user models.User,
	updatedBy *int64,
) (models.User, error) {
	defaultPassword := models.DefaultUserPassword()
	return u.repo.Update(ctx, user, sql.UpdateUserData{
		Name:       user.Name,
		Email:      user.Email,
		Password:   &defaultPassword,
		RoleAccess: user.RoleAccess,
		IsActive:   user.IsActive,
		UpdatedBy:  updatedBy,
	})
}

func (u *UserUsecase) Delete(ctx context.Context, user models.User, deletedBy *int64) error {
	return u.repo.Delete(ctx, user, deletedBy)
}
