package sql

import (
	"context"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"
	"go.laravel.com/pagination"

	"app/models"
)

type CreateUserData struct {
	Name       string
	Email      string
	Password   string
	RoleAccess int
	AccessType *int
	IsActive   bool
	CreatedBy  *int64
}

type UpdateUserData struct {
	Name       string
	Email      string
	Password   *string
	RoleAccess int
	AccessType *int
	IsActive   bool
	UpdatedBy  *int64
}

type UserRepository interface {
	Paginate(ctx context.Context, search string, page pagination.Page) (*pagination.Paginator[models.User], error)
	Create(ctx context.Context, data CreateUserData) (models.User, error)
	Update(ctx context.Context, user models.User, data UpdateUserData) (models.User, error)
	Delete(ctx context.Context, user models.User, deletedBy *int64) error
}

type SQLUserRepository struct{}

func NewUserRepository() UserRepository {
	return SQLUserRepository{}
}

func (SQLUserRepository) Paginate(
	ctx context.Context,
	search string,
	page pagination.Page,
) (*pagination.Paginator[models.User], error) {
	query := model.Query[models.User]().WhereNull("deleted_at")

	if search != "" {
		pattern := "%" + search + "%"
		query = query.WhereGroup(func(q *model.Builder[models.User]) *model.Builder[models.User] {
			return q.WhereLike("name", pattern, false).OrWhereLike("email", pattern, false)
		})
	}

	return query.Latest("id").Paginate(ctx, page)
}

func (SQLUserRepository) Create(ctx context.Context, data CreateUserData) (models.User, error) {
	hashedPassword, err := hash.Make(ctx, data.Password)
	if err != nil {
		return models.User{}, err
	}

	roleAccess := data.RoleAccess
	if roleAccess == 0 {
		roleAccess = models.RoleUser
	}

	now := date.Now(ctx)
	user := models.User{
		Name:            data.Name,
		Email:           data.Email,
		EmailVerifiedAt: &now,
		Password:        hashedPassword,
		RoleAccess:      roleAccess,
		AccessType:      data.AccessType,
		IsActive:        data.IsActive,
		CreatedBy:       data.CreatedBy,
	}

	if err := model.Create(ctx, &user); err != nil {
		return models.User{}, err
	}

	return user, nil
}

func (SQLUserRepository) Update(
	ctx context.Context,
	user models.User,
	data UpdateUserData,
) (models.User, error) {
	user.Name = data.Name
	user.Email = data.Email
	if data.RoleAccess != 0 {
		user.RoleAccess = data.RoleAccess
	}
	user.AccessType = data.AccessType
	user.IsActive = data.IsActive
	user.UpdatedBy = data.UpdatedBy
	if data.Password != nil {
		hashedPassword, err := hash.Make(ctx, *data.Password)
		if err != nil {
			return models.User{}, err
		}
		user.Password = hashedPassword
	}

	if err := model.Save(ctx, &user); err != nil {
		return models.User{}, err
	}

	return user, nil
}

func (SQLUserRepository) Delete(ctx context.Context, user models.User, deletedBy *int64) error {
	now := date.Now(ctx)
	return model.Update(ctx, &user, db.Values{
		"deleted_at": now,
		"deleted_by": deletedBy,
	})
}
