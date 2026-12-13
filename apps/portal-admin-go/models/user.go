package models

import (
	"context"
	"os"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/mail"
)

const (
	RoleSuperAdmin          = 1
	RoleEventDivision       = 2
	RolePublicationDivision = 3

	RoleAdmin            = RoleEventDivision
	RoleUser             = RolePublicationDivision
	AccessTypeSuperAdmin = RoleSuperAdmin
)

func DefaultUserPassword() string {
	return strings.TrimSpace(os.Getenv("DEFAULT_USER_PASSWORD"))
}

func IsDefaultPassword(password string) bool {
	defaultPassword := DefaultUserPassword()
	return defaultPassword != "" && password == defaultPassword
}

type RoleAccessOption struct {
	Value int    `json:"value"`
	Label string `json:"label"`
}

type AccessTypeOption = RoleAccessOption

var RoleAccessList = [...]RoleAccessOption{
	{Value: RoleSuperAdmin, Label: "Super Admin"},
	{Value: RoleEventDivision, Label: "Event Division"},
	{Value: RolePublicationDivision, Label: "Publication Division"},
}

func RoleAccessOptions() []RoleAccessOption {
	options := make([]RoleAccessOption, len(RoleAccessList))
	copy(options, RoleAccessList[:])
	return options
}

func AccessTypeOptions() []AccessTypeOption {
	return RoleAccessOptions()
}

func RoleAccessValues() []int {
	values := make([]int, len(RoleAccessList))
	for i, option := range RoleAccessList {
		values[i] = option.Value
	}
	return values
}

func IsValidRoleAccess(roleAccess int) bool {
	for _, option := range RoleAccessList {
		if option.Value == roleAccess {
			return true
		}
	}
	return false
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
