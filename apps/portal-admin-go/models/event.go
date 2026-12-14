package models

import "time"

type EventOption struct {
	Value string `json:"value"`
	Label string `json:"label"`
}

func EventCategoryOptions() []EventOption {
	return []EventOption{
		{Value: "Tech Meetup", Label: "Tech Meetup"},
		{Value: "Workshop", Label: "Workshop"},
		{Value: "Tech Talk", Label: "Tech Talk"},
		{Value: "Sharing Session", Label: "Sharing Session"},
		{Value: "Hackathon", Label: "Hackathon"},
		{Value: "Community Gathering", Label: "Community Gathering"},
	}
}

func EventStatusOptions() []EventOption {
	return []EventOption{
		{Value: "upcoming", Label: "Upcoming"},
		{Value: "completed", Label: "Completed"},
	}
}

func EventBannerFitOptions() []EventOption {
	return []EventOption{
		{Value: "cover", Label: "Cover (Crop)"},
		{Value: "poster", Label: "Poster (Full)"},
	}
}

type EventSpeaker struct {
	ID        int64   `json:"id"`
	EventID   int64   `json:"event_id"`
	UserID    string  `json:"user_id"`
	Name      string  `json:"name"`
	Email     string  `json:"email"`
	Image     *string `json:"image"`
	Username  *string `json:"username"`
	Role      *string `json:"role"`
	Topic     *string `json:"topic"`
	SortOrder int     `json:"sort_order"`
}

type SpeakerMemberOption struct {
	ID             string  `json:"id"`
	Name           string  `json:"name"`
	Email          string  `json:"email"`
	Image          *string `json:"image"`
	Username       *string `json:"username"`
	OccupationName *string `json:"occupation_name"`
	Institution    *string `json:"institution"`
	IsMentor       bool    `json:"is_mentor"`
}

type Event struct {
	ID                   int64          `json:"id"`
	Slug                 string         `json:"slug"`
	Title                string         `json:"title"`
	Category             string         `json:"category"`
	Status               string         `json:"status" db:"-"`
	Date                 string         `json:"date"`
	EndDate              *string        `json:"end_date"`
	StartTime            *string        `json:"start_time"`
	EndTime              *string        `json:"end_time"`
	Location             string         `json:"location"`
	Address              *string        `json:"address"`
	IsOnline             bool           `json:"is_online"`
	Description          string         `json:"description"`
	LongDescription      *string        `json:"long_description"`
	Benefits             *string        `json:"benefits"`
	Notes                *string        `json:"notes"`
	Speakers             []EventSpeaker `json:"speakers" db:"-"`
	Agenda               *string        `json:"agenda"`
	Partners             *string        `json:"partners"`
	BannerURL            *string        `json:"banner_url"`
	BannerFit            *string        `json:"banner_fit"`
	Hashtag              *string        `json:"hashtag"`
	Organizer            *string        `json:"organizer"`
	Fee                  *int           `json:"fee"`
	RequiresVerification bool           `json:"requires_verification"`
	RegistrationLabel    *string        `json:"registration_label"`
	RegistrationURL      *string        `json:"registration_url"`
	CreatedAt            time.Time      `json:"created_at"`
	UpdatedAt            time.Time      `json:"updated_at"`
}
