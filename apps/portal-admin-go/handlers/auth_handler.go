package handlers

import (
	"errors"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/rate"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/middleware"
	"app/models"
)

type AuthHandler struct{}

func NewAuthHandler() *AuthHandler {
	return &AuthHandler{}
}

type LoginForm struct {
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

func (f *LoginForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required),
	)
}

type RegisterForm struct {
	Name     string `json:"name"`
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *RegisterForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

type ForgotPasswordForm struct {
	Email string `json:"email" transform:"lowercase"`
}

func (f *ForgotPasswordForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
	)
}

type ResetPasswordForm struct {
	Token    string `json:"token"`
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *ResetPasswordForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Token, rule.Required),
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

type ChangePasswordForm struct {
	CurrentPassword string `json:"current_password"`
	Password        string `json:"password"`
}

func (f *ChangePasswordForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CurrentPassword, rule.Required, auth.CurrentPassword),
		rule.Field(&f.Password, rule.Required, rule.Min(6), hash.Password, rule.Confirmed),
	)
}

type ForceResetPasswordForm struct {
	Password string `json:"password"`
}

func (f *ForceResetPasswordForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func (h *AuthHandler) ShowLogin(r *web.Request) *web.Response {
	return inertia.Render("Auth/Login")
}

func (h *AuthHandler) Login(r *web.Request) *web.Response {
	form, err := r.Validate[LoginForm]()
	if err != nil {
		return web.Fail(err)
	}

	limit := rate.PerMinute(5)
	key := "login:" + strings.ToLower(form.Email) + "|" + r.IP()

	if _, err := rate.Check(r, key, limit); err != nil {
		if tooMany, ok := errors.AsType[*rate.TooManyAttemptsError](err); ok {
			return web.Fail(tooMany.On("credentials", "Too many login attempts. Please try again later."))
		}

		return web.Fail(err)
	}

	user, err := auth.Validate[models.User](r, form.Email, form.Password)
	if err != nil {
		return web.Fail(err)
	}
	if user == nil || user.DeletedAt != nil || !user.IsActive {
		_ = rate.Hit(r, key, limit)

		return web.Invalid("credentials", "Invalid email or password.")
	}

	if err := auth.Login(r, user, form.Remember); err != nil {
		return web.Fail(err)
	}

	_ = rate.Clear(r, key)

	if models.IsDefaultPassword(form.Password) {
		r.Session().Put(middleware.SessionMustChangePasswordKey, true)
		return web.RedirectRoute("password.force-reset")
	}

	r.Session().Forget(middleware.SessionMustChangePasswordKey)

	return auth.RedirectIntendedRoute("dashboard")
}

func (h *AuthHandler) ShowRegister(r *web.Request) *web.Response {
	return inertia.Render("Auth/Register")
}

func (h *AuthHandler) Register(r *web.Request) *web.Response {
	form, err := r.Validate[RegisterForm]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{
		Name:       strings.TrimSpace(form.Name),
		Email:      form.Email,
		Password:   hashed,
		RoleAccess: models.RoleUser,
		IsActive:   true,
	}

	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Welcome! Your account has been created.")

	return web.RedirectRoute("dashboard")
}

func (h *AuthHandler) Logout(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	inertia.ClearHistory(r)

	return web.Redirect("/")
}

func (h *AuthHandler) ShowForgotPassword(r *web.Request) *web.Response {
	return inertia.Render("Auth/ForgotPassword")
}

func (h *AuthHandler) SendResetLink(r *web.Request) *web.Response {
	form, err := r.Validate[ForgotPasswordForm]()
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.SendResetLink[models.User](r, form.Email); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "If that email has an account, we've sent it a reset link.")

	return web.Back()
}

func (h *AuthHandler) ShowResetPassword(r *web.Request) *web.Response {
	token := r.PathValue("token")
	email := r.URL.Query().Get("email")

	user, err := auth.ValidateResetToken[models.User](r, email, token)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Auth/ResetPassword", inertia.Props{
		"token": token,
		"email": email,
		"valid": user != nil,
	})
}

func (h *AuthHandler) ResetPassword(r *web.Request) *web.Response {
	form, err := r.Validate[ResetPasswordForm]()
	if err != nil {
		return web.Fail(err)
	}

	if _, err := auth.ResetPassword[models.User](r, form.Email, form.Token, form.Password); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "status", "Your password has been reset. You can now sign in.")

	return web.RedirectRoute("login")
}

func (h *AuthHandler) ShowChangePassword(r *web.Request) *web.Response {
	return inertia.Render("Auth/ChangePassword")
}

func (h *AuthHandler) ChangePassword(r *web.Request) *web.Response {
	form, err := r.Validate[ChangePasswordForm]()
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.UpdatePassword(r, form.Password); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Password updated successfully!")

	return web.Back()
}

func (h *AuthHandler) ShowForceResetPassword(r *web.Request) *web.Response {
	if !middleware.MustChangePassword(r) {
		return web.RedirectRoute("dashboard")
	}

	return inertia.Render("Auth/ForceResetPassword")
}

func (h *AuthHandler) ForceResetPassword(r *web.Request) *web.Response {
	if !middleware.MustChangePassword(r) {
		return web.RedirectRoute("dashboard")
	}

	form, err := r.Validate[ForceResetPasswordForm]()
	if err != nil {
		return web.Fail(err)
	}

	if models.IsDefaultPassword(form.Password) {
		return web.Invalid("password", "New password must be different from the default password.")
	}

	if err := auth.UpdatePassword(r, form.Password); err != nil {
		return web.Fail(err)
	}

	r.Session().Forget(middleware.SessionMustChangePasswordKey)
	inertia.Flash(r, "toast", "Password updated successfully!")

	return web.RedirectRoute("dashboard")
}
