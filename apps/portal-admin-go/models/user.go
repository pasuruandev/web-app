package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/mail"
)

const (
	RoleSuperAdmin = 1
	RoleAdmin      = 2
	RoleUser       = 3

	AccessTypeSuperAdmin = 1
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

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	RoleAccess      int        `json:"role_access" db:",default"`
	AccessType      *int       `json:"access_type"`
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

func (u User) IsSuperAdmin() bool {
	return u.AccessType != nil && *u.AccessType == AccessTypeSuperAdmin
}
