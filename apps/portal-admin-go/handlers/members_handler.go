package handlers

import (
	"os"
	"strings"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/repositories/sql"
	"app/usecases"
)

type MemberHandler struct {
	memberUsecase *usecases.MemberUsecase
}

func NewMemberHandler(memberUsecase *usecases.MemberUsecase) *MemberHandler {
	return &MemberHandler{memberUsecase: memberUsecase}
}

type MemberFilters struct {
	Keywords  string `json:"keywords"`
	IsOnboard string `json:"is_onboard"`
	Province  string `json:"province"`
	Regency   string `json:"regency"`
}

type UpdateMember struct {
	Name                string  `json:"name"`
	Email               string  `json:"email" transform:"lowercase"`
	EmailVerified       bool    `json:"email_verified"`
	IsOnboard           bool    `json:"is_onboard"`
	IsMentor            bool    `json:"is_mentor"`
	Username            *string `json:"username"`
	OccupationID        *int64  `json:"occupation_id"`
	JobLevel            *string `json:"job_level"`
	Institution         *string `json:"institution"`
	WorkExperienceYears *int    `json:"work_experience_years"`
	Province            *string `json:"province"`
	Regency             *string `json:"regency"`
	Bio                 *string `json:"bio"`
	Instagram           *string `json:"instagram"`
	Github              *string `json:"github"`
	Linkedin            *string `json:"linkedin"`
	JoinedYear          *int    `json:"joined_year"`

	memberID   string
	hasProfile bool
}

func (f *UpdateMember) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), rule.Unique("user", "email").Ignore(f.memberID)),
		rule.Field(&f.Username, rule.When(
			f.hasProfile && f.Username != nil && strings.TrimSpace(*f.Username) != "",
			rule.Min(3),
			rule.Max(30),
			rule.Regex(`^[a-z0-9_]+$`),
			rule.Unique("profiles", "username").WhereGroup(func(q *db.Query) *db.Query {
				return q.Where("user_id", "!=", f.memberID)
			}),
		)),
		rule.Field(&f.OccupationID, rule.When(f.hasProfile, rule.Required, rule.Exists("occupations", "id"))),
		rule.Field(&f.JobLevel, rule.When(
			f.hasProfile && f.JobLevel != nil && strings.TrimSpace(*f.JobLevel) != "",
			rule.In("junior", "medior", "senior"),
		)),
		rule.Field(&f.Institution, rule.When(f.hasProfile, rule.Max(100))),
		rule.Field(&f.WorkExperienceYears, rule.When(f.hasProfile && f.WorkExperienceYears != nil, rule.Min(0), rule.Max(255))),
		rule.Field(&f.Province, rule.When(f.hasProfile, rule.Required, rule.Max(60))),
		rule.Field(&f.Regency, rule.When(f.hasProfile, rule.Required, rule.Max(60))),
		rule.Field(&f.Bio, rule.When(f.hasProfile, rule.Max(480))),
		rule.Field(&f.Instagram, rule.When(f.hasProfile, rule.Max(60))),
		rule.Field(&f.Github, rule.When(f.hasProfile, rule.Max(60))),
		rule.Field(&f.Linkedin, rule.When(f.hasProfile, rule.Max(60))),
		rule.Field(&f.JoinedYear, rule.When(f.hasProfile && f.JoinedYear != nil, rule.Min(1900), rule.Max(2100))),
	)
}

func (h *MemberHandler) Index(r *web.Request) *web.Response {
	queryFilters, err := r.Query[MemberFilters]()
	if err != nil {
		return web.Fail(err)
	}

	filters := sql.MemberFilters{
		Keywords:  strings.TrimSpace(queryFilters.Keywords),
		IsOnboard: strings.TrimSpace(queryFilters.IsOnboard),
		Province:  strings.TrimSpace(queryFilters.Province),
		Regency:   strings.TrimSpace(queryFilters.Regency),
	}

	paginated, err := h.memberUsecase.List(r, filters, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}
	paginated = paginated.Map(func(member models.Member) models.Member {
		member.Image = resolveStorageDisplayURL(r, member.Image, "avatars")
		return member
	})

	regions := h.memberUsecase.GetRegions()

	return inertia.Render("Members/Index", inertia.Props{
		"members": paginated,
		"filters": map[string]string{
			"keywords":   filters.Keywords,
			"is_onboard": filters.IsOnboard,
			"province":   filters.Province,
			"regency":    filters.Regency,
		},
		"provinces":           regions.Provinces,
		"regenciesByProvince": regions.RegenciesByProvince,
		"jobLevels":           models.JobLevelOptions(),
	})
}

func (h *MemberHandler) Show(r *web.Request) *web.Response {
	id := r.PathValue("member")
	member, err := h.memberUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}
	member.Image = resolveStorageDisplayURL(r, member.Image, "avatars")

	webURL := strings.TrimRight(strings.TrimSpace(os.Getenv("WEB_URL")), "/")
	if webURL == "" {
		webURL = "http://localhost:3010"
	}

	return inertia.Render("Members/Show", inertia.Props{
		"member":    member,
		"jobLevels": models.JobLevelOptions(),
		"webUrl":    webURL,
	})
}

func (h *MemberHandler) Edit(r *web.Request) *web.Response {
	id := r.PathValue("member")
	member, err := h.memberUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}
	member.Image = resolveStorageDisplayURL(r, member.Image, "avatars")

	occupations, err := h.memberUsecase.ListActiveOccupations(r)
	if err != nil {
		return web.Fail(err)
	}

	regions := h.memberUsecase.GetRegions()

	return inertia.Render("Members/Edit", inertia.Props{
		"member":              member,
		"occupations":         occupations,
		"jobLevels":           models.JobLevelOptions(),
		"provinces":           regions.Provinces,
		"regenciesByProvince": regions.RegenciesByProvince,
	})
}

func (h *MemberHandler) Update(r *web.Request) *web.Response {
	id := r.PathValue("member")
	member, err := h.memberUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	hasProfile := member.ProfileUserID != nil && *member.ProfileUserID != ""
	form := UpdateMember{
		memberID:   member.ID,
		hasProfile: hasProfile,
	}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	err = h.memberUsecase.Update(r, member.ID, hasProfile, sql.UpdateMemberData{
		Name:                strings.TrimSpace(form.Name),
		Email:               strings.TrimSpace(form.Email),
		EmailVerified:       form.EmailVerified,
		IsOnboard:           form.IsOnboard,
		IsMentor:            form.IsMentor,
		Username:            trimOptionalString(form.Username),
		OccupationID:        form.OccupationID,
		JobLevel:            trimOptionalString(form.JobLevel),
		Institution:         trimOptionalString(form.Institution),
		WorkExperienceYears: form.WorkExperienceYears,
		Province:            trimOptionalString(form.Province),
		Regency:             trimOptionalString(form.Regency),
		Bio:                 trimOptionalString(form.Bio),
		Instagram:           trimOptionalString(form.Instagram),
		Github:              trimOptionalString(form.Github),
		Linkedin:            trimOptionalString(form.Linkedin),
		JoinedYear:          form.JoinedYear,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data member berhasil diperbarui!")

	return web.RedirectRoute("members.index")
}

func (h *MemberHandler) ToggleMentor(r *web.Request) *web.Response {
	id := r.PathValue("member")
	if _, err := h.memberUsecase.FindByID(r, id); err != nil {
		return web.Fail(err)
	}

	isMentor, err := h.memberUsecase.ToggleMentor(r, id)
	if err != nil {
		return web.Fail(err)
	}

	message := "Status Mentor member berhasil dihapus"
	if isMentor {
		message = "Member berhasil ditandai sebagai Mentor"
	}
	inertia.Flash(r, "toast", message)

	return web.RedirectRoute("members.show", "member", id)
}

func (h *MemberHandler) Destroy(r *web.Request) *web.Response {
	id := r.PathValue("member")
	if _, err := h.memberUsecase.FindByID(r, id); err != nil {
		return web.Fail(err)
	}

	if err := h.memberUsecase.Delete(r, id); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data member berhasil dihapus.")

	return web.RedirectRoute("members.index")
}
