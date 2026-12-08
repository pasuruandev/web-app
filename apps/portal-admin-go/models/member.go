package models

import "time"

type JobLevelOption struct {
	Value string `json:"value"`
	Label string `json:"label"`
}

func JobLevelOptions() []JobLevelOption {
	return []JobLevelOption{
		{Value: "junior", Label: "Junior / Freshgraduate"},
		{Value: "medior", Label: "Medior"},
		{Value: "senior", Label: "Senior"},
	}
}

type OccupationOption struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

type Member struct {
	ID                  string    `json:"id"`
	Name                string    `json:"name"`
	Email               string    `json:"email"`
	EmailVerified       bool      `json:"email_verified"`
	Image               *string   `json:"image"`
	IsOnboard           bool      `json:"is_onboard"`
	IsMentor            bool      `json:"is_mentor"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
	ProfileUserID       *string   `json:"profile_user_id"`
	Username            *string   `json:"username"`
	OccupationID        *int64    `json:"occupation_id"`
	OccupationName      *string   `json:"occupation_name"`
	JobLevel            *string   `json:"job_level"`
	Institution         *string   `json:"institution"`
	WorkExperienceYears *int      `json:"work_experience_years"`
	Province            *string   `json:"province"`
	Regency             *string   `json:"regency"`
	Bio                 *string   `json:"bio"`
	Skills              *string   `json:"skills"`
	Instagram           *string   `json:"instagram"`
	Github              *string   `json:"github"`
	Linkedin            *string   `json:"linkedin"`
	JoinedYear          *int      `json:"joined_year"`
}
