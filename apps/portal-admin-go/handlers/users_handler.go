package handlers

import (
	"strings"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/repositories/sql"
	"app/usecases"
)

type UserHandler struct {
	userUsecase *usecases.UserUsecase
}

func NewUserHandler(userUsecase *usecases.UserUsecase) *UserHandler {
	return &UserHandler{userUsecase: userUsecase}
}

type UserFilters struct {
	Search string `json:"search"`
}

type StoreUser struct {
	Name       string `json:"name"`
	Email      string `json:"email" transform:"lowercase"`
	Password   string `json:"password"`
	RoleAccess int    `json:"role_access"`
	IsActive   *bool  `json:"is_active"`
}

func (f *StoreUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Password, rule.Required, rule.Min(8)),
		rule.Field(&f.RoleAccess, rule.When(f.RoleAccess != 0, rule.In(models.RoleAccessValues()...))),
	)
}

type UpdateUser struct {
	Name       string `json:"name"`
	Email      string `json:"email" transform:"lowercase"`
	RoleAccess int    `json:"role_access"`
	IsActive   *bool  `json:"is_active"`
	user       models.User
}

func (f *UpdateUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]().Ignore(f.user)),
		rule.Field(&f.RoleAccess, rule.When(f.RoleAccess != 0, rule.In(models.RoleAccessValues()...))),
	)
}

func (h *UserHandler) Index(r *web.Request) *web.Response {
	filters, err := r.Query[UserFilters]()
	if err != nil {
		return web.Fail(err)
	}

	search := strings.TrimSpace(filters.Search)
	paginated, err := h.userUsecase.List(r, search, r.Page(10))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Index", inertia.Props{
		"users": paginated,
		"filters": map[string]string{
			"search": search,
		},
		"roleAccessOptions": models.RoleAccessOptions(),
	})
}

func (h *UserHandler) Create(r *web.Request) *web.Response {
	return inertia.Render("Users/Create", inertia.Props{
		"roleAccessOptions": models.RoleAccessOptions(),
		"defaultPassword":   models.DefaultUserPassword(),
	})
}

func (h *UserHandler) Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreUser]()
	if err != nil {
		return web.Fail(err)
	}

	isActive := true
	if form.IsActive != nil {
		isActive = *form.IsActive
	}

	var createdBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		createdBy = &actor.ID
	}

	_, err = h.userUsecase.Create(r, sql.CreateUserData{
		Name:       form.Name,
		Email:      form.Email,
		Password:   form.Password,
		RoleAccess: form.RoleAccess,
		IsActive:   isActive,
		CreatedBy:  createdBy,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User created successfully!")

	return web.RedirectRoute("users.index")
}

func (h *UserHandler) Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Show", inertia.Props{
		"user":              user,
		"roleAccessOptions": models.RoleAccessOptions(),
		"defaultPassword":   models.DefaultUserPassword(),
	})
}

func (h *UserHandler) Edit(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Edit", inertia.Props{
		"user":              user,
		"roleAccessOptions": models.RoleAccessOptions(),
	})
}

func (h *UserHandler) Update(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	form := UpdateUser{user: user}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	isActive := user.IsActive
	if form.IsActive != nil {
		isActive = *form.IsActive
	}

	var updatedBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		updatedBy = &actor.ID
	}

	_, err = h.userUsecase.Update(r, user, sql.UpdateUserData{
		Name:       form.Name,
		Email:      form.Email,
		RoleAccess: form.RoleAccess,
		IsActive:   isActive,
		UpdatedBy:  updatedBy,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User updated successfully!")

	return web.RedirectRoute("users.index")
}

func (h *UserHandler) ResetPassword(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	var updatedBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		updatedBy = &actor.ID
	}

	if _, err := h.userUsecase.ResetPassword(r, user, updatedBy); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User password reset to default!")

	return web.RedirectRoute("users.show", "user", user.ID)
}

func (h *UserHandler) Destroy(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	var deletedBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		deletedBy = &actor.ID
	}

	if err := h.userUsecase.Delete(r, user, deletedBy); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User deleted successfully.")

	return web.RedirectRoute("users.index")
}
