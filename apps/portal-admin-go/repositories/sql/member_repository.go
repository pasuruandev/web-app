package sql

import (
	"context"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/pagination"

	"app/models"
)

type MemberFilters struct {
	Keywords  string
	IsOnboard string
	Province  string
	Regency   string
}

type UpdateMemberData struct {
	Name                string
	Email               string
	EmailVerified       bool
	IsOnboard           bool
	IsMentor            bool
	Username            *string
	OccupationID        *int64
	JobLevel            *string
	Institution         *string
	WorkExperienceYears *int
	Province            *string
	Regency             *string
	Bio                 *string
	Instagram           *string
	Github              *string
	Linkedin            *string
	JoinedYear          *int
}

type MemberRepository interface {
	Paginate(ctx context.Context, filters MemberFilters, page pagination.Page) (*pagination.Paginator[models.Member], error)
	FindByID(ctx context.Context, id string) (models.Member, error)
	ListActiveOccupations(ctx context.Context) ([]models.OccupationOption, error)
	Update(ctx context.Context, id string, hasProfile bool, data UpdateMemberData) error
	ToggleMentor(ctx context.Context, id string) (bool, error)
	Delete(ctx context.Context, id string) error
}

type SQLMemberRepository struct{}

func NewMemberRepository() MemberRepository {
	return SQLMemberRepository{}
}

func memberBaseQuery() *db.Query {
	return db.Table("user as u").
		LeftJoin("profiles as p", "u.id", "=", "p.user_id").
		LeftJoin("occupations as o", "p.occupation_id", "=", "o.id").
		Select(
			"u.id",
			"u.name",
			"u.email",
			"u.email_verified",
			"u.image",
			"u.is_onboard",
			"u.is_mentor",
			"u.created_at",
			"u.updated_at",
			"p.user_id as profile_user_id",
			"p.username",
			"p.occupation_id",
			"o.name as occupation_name",
			"p.job_level",
			"p.institution",
			"p.work_experience_years",
			"p.province",
			"p.regency",
			"p.bio",
			"p.skills",
			"p.instagram",
			"p.github",
			"p.linkedin",
			"p.joined_year",
		)
}

func (SQLMemberRepository) Paginate(
	ctx context.Context,
	filters MemberFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Member], error) {
	query := memberBaseQuery()

	if filters.Keywords != "" {
		pattern := "%" + filters.Keywords + "%"
		query = query.WhereGroup(func(q *db.Query) *db.Query {
			return q.WhereLike("u.name", pattern, false).
				OrWhereLike("u.email", pattern, false).
				OrWhereLike("p.username", pattern, false)
		})
	}

	if filters.IsOnboard == "1" {
		query = query.WhereEq("u.is_onboard", true)
	} else if filters.IsOnboard == "0" {
		query = query.WhereEq("u.is_onboard", false)
	}

	if filters.Province != "" && filters.Province != "all" {
		query = query.WhereEq("p.province", filters.Province)
	}

	if filters.Regency != "" && filters.Regency != "all" {
		query = query.WhereEq("p.regency", filters.Regency)
	}

	return query.OrderByDesc("u.created_at").OrderByDesc("u.id").Paginate[models.Member](ctx, page)
}

func (SQLMemberRepository) FindByID(ctx context.Context, id string) (models.Member, error) {
	return memberBaseQuery().WhereEq("u.id", id).First[models.Member](ctx)
}

func (SQLMemberRepository) ListActiveOccupations(ctx context.Context) ([]models.OccupationOption, error) {
	return db.Table("occupations").
		Select("id", "name").
		WhereEq("is_active", true).
		OrderBy("sort_order").
		OrderBy("name").
		Get[models.OccupationOption](ctx)
}

func (SQLMemberRepository) Update(ctx context.Context, id string, hasProfile bool, data UpdateMemberData) error {
	now := date.Now(ctx)

	return db.Transaction(ctx, func(tx context.Context) error {
		_, err := db.Table("user").WhereEq("id", id).Update(tx, db.Values{
			"name":           data.Name,
			"email":          data.Email,
			"email_verified": data.EmailVerified,
			"is_onboard":     data.IsOnboard,
			"is_mentor":      data.IsMentor,
			"updated_at":     now,
		})
		if err != nil {
			return err
		}

		if hasProfile {
			_, err = db.Table("profiles").WhereEq("user_id", id).Update(tx, db.Values{
				"username":              data.Username,
				"occupation_id":         data.OccupationID,
				"job_level":             data.JobLevel,
				"institution":           data.Institution,
				"work_experience_years": data.WorkExperienceYears,
				"province":              data.Province,
				"regency":               data.Regency,
				"bio":                   data.Bio,
				"instagram":             data.Instagram,
				"github":                data.Github,
				"linkedin":              data.Linkedin,
				"joined_year":           data.JoinedYear,
				"updated_at":            now,
			})
			if err != nil {
				return err
			}
		}

		return nil
	})
}

func (SQLMemberRepository) ToggleMentor(ctx context.Context, id string) (bool, error) {
	return db.TransactionValue(ctx, func(tx context.Context) (bool, error) {
		current, err := db.Table("user").WhereEq("id", id).Value[bool](tx, "is_mentor")
		if err != nil {
			return false, err
		}

		nextStatus := !current
		_, err = db.Table("user").WhereEq("id", id).Update(tx, db.Values{
			"is_mentor":  nextStatus,
			"updated_at": date.Now(tx),
		})
		if err != nil {
			return false, err
		}

		return nextStatus, nil
	})
}

func (SQLMemberRepository) Delete(ctx context.Context, id string) error {
	return db.Transaction(ctx, func(tx context.Context) error {
		if _, err := db.Table("profiles").WhereEq("user_id", id).Delete(tx); err != nil {
			return err
		}
		_, err := db.Table("user").WhereEq("id", id).Delete(tx)
		return err
	})
}
