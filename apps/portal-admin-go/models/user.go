package models

import (
	"context"
	"strconv"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/mail"
)

const (
	RoleSuperAdmin = 1
	RoleAdmin      = 2
	RoleUser       = 3

	AccessTypeSuperAdmin = 1

	DefaultUserPassword = "pasdev123"
)

type AccessTypeOption struct {
	Value int    `json:"value"`
	Label string `json:"label"`
}

func AccessTypeOptions() []AccessTypeOption {
	return []AccessTypeOption{
		{Value: AccessTypeSuperAdmin, Label: "Super Admin"},
	}
}

type RoleAccessOption struct {
	Value int    `json:"value"`
	Label string `json:"label"`
}

func RoleAccessOptions() []RoleAccessOption {
	return []RoleAccessOption{
		{Value: RoleSuperAdmin, Label: "Super Admin"},
		{Value: RoleAdmin, Label: "Admin"},
		{Value: RoleUser, Label: "User"},
	}
}

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	RoleAccess      int        `json:"role_access" db:",default"`
	IsActive        bool       `json:"is_active"`
	CreatedBy       *int64     `json:"created_by"`
	UpdatedBy       *int64     `json:"updated_by"`
	DeletedBy       *int64     `json:"deleted_by"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
	DeletedAt       *time.Time `json:"deleted_at"`
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func (u User) MailAddress() mail.Address {
	return mail.Address{Name: u.Name, Email: u.Email}
}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func (u User) HasVerifiedEmail() bool {
	return u.EmailVerifiedAt != nil
}

func (u User) EmailForVerification() string {
	return u.Email
}

func (u User) IsSuperAdmin() bool {
	return u.RoleAccess == RoleSuperAdmin
}
