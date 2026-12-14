package sql

import (
	"context"
	"strings"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/pagination"

	"app/models"
)

type EventFilters struct {
	Keywords string
	Category string
	Status   string
}

type SaveEventSpeakerData struct {
	UserID    string
	Role      *string
	Topic     *string
	SortOrder int
}

type SaveEventData struct {
	Slug                 string
	Title                string
	Category             string
	Date                 string
	EndDate              *string
	StartTime            *string
	EndTime              *string
	Location             string
	Address              *string
	IsOnline             bool
	Description          string
	LongDescription      *string
	Benefits             *string
	Notes                *string
	Speakers             []SaveEventSpeakerData
	Agenda               *string
	Partners             *string
	BannerURL            *string
	BannerFit            *string
	Hashtag              *string
	Organizer            *string
	Fee                  *int
	RequiresVerification bool
	RegistrationLabel    *string
	RegistrationURL      *string
}

type EventRepository interface {
	Paginate(ctx context.Context, filters EventFilters, page pagination.Page) (*pagination.Paginator[models.Event], error)
	FindByID(ctx context.Context, id int64) (models.Event, error)
	ListSpeakerMembers(ctx context.Context) ([]models.SpeakerMemberOption, error)
	Create(ctx context.Context, data SaveEventData) (int64, error)
	Update(ctx context.Context, id int64, data SaveEventData) error
	Delete(ctx context.Context, id int64) error
}

type SQLEventRepository struct{}

func NewEventRepository() EventRepository {
	return SQLEventRepository{}
}

func eventBaseQuery() *db.Query {
	return db.Table("events").Select(
		"id",
		"slug",
		"title",
		"category",
		"date",
		"end_date",
		"start_time",
		"end_time",
		"location",
		"address",
		"is_online",
		"description",
		"long_description",
		"benefits",
		"notes",
		"agenda",
		"partners",
		"banner_url",
		"banner_fit",
		"hashtag",
		"organizer",
		"fee",
		"requires_verification",
		"registration_label",
		"registration_url",
		"created_at",
		"updated_at",
	)
}

func deriveEventStatus(event models.Event, today string) string {
	compareDate := strings.TrimSpace(event.Date)
	if event.EndDate != nil && strings.TrimSpace(*event.EndDate) != "" {
		compareDate = strings.TrimSpace(*event.EndDate)
	}
	if compareDate >= today {
		return "upcoming"
	}
	return "completed"
}

func (SQLEventRepository) Paginate(
	ctx context.Context,
	filters EventFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Event], error) {
	query := eventBaseQuery()
	today := date.Now(ctx).Format("2006-01-02")

	if filters.Keywords != "" {
		pattern := "%" + filters.Keywords + "%"
		query = query.WhereGroup(func(q *db.Query) *db.Query {
			return q.WhereLike("title", pattern, false).
				OrWhereLike("slug", pattern, false).
				OrWhereLike("location", pattern, false)
		})
	}

	if filters.Category != "" && filters.Category != "all" {
		query = query.WhereEq("category", filters.Category)
	}

	if filters.Status == "upcoming" {
		query = query.WhereRaw("COALESCE(NULLIF(end_date, ''), date) >= ?", today)
	} else if filters.Status == "completed" {
		query = query.WhereRaw("COALESCE(NULLIF(end_date, ''), date) < ?", today)
	}

	paginated, err := query.OrderByDesc("date").OrderByDesc("id").Paginate[models.Event](ctx, page)
	if err != nil {
		return nil, err
	}

	items := paginated.Items()
	for i := range items {
		items[i].Status = deriveEventStatus(items[i], today)
	}

	return paginated, nil
}

func (SQLEventRepository) FindByID(ctx context.Context, id int64) (models.Event, error) {
	event, err := eventBaseQuery().WhereEq("id", id).First[models.Event](ctx)
	if err != nil {
		return models.Event{}, err
	}

	today := date.Now(ctx).Format("2006-01-02")
	event.Status = deriveEventStatus(event, today)

	speakers, err := db.Table("event_speakers as es").
		Join("user as u", "es.user_id", "=", "u.id").
		LeftJoin("profiles as p", "u.id", "=", "p.user_id").
		Select(
			"es.id",
			"es.event_id",
			"es.user_id",
			"u.name",
			"u.email",
			"u.image",
			"p.username",
			"es.role",
			"es.topic",
			"es.sort_order",
		).
		WhereEq("es.event_id", id).
		OrderBy("es.sort_order").
		OrderBy("es.id").
		Get[models.EventSpeaker](ctx)
	if err != nil {
		return models.Event{}, err
	}
	if speakers == nil {
		speakers = []models.EventSpeaker{}
	}
	event.Speakers = speakers

	return event, nil
}

func (SQLEventRepository) ListSpeakerMembers(ctx context.Context) ([]models.SpeakerMemberOption, error) {
	return db.Table("user as u").
		LeftJoin("profiles as p", "u.id", "=", "p.user_id").
		LeftJoin("occupations as o", "p.occupation_id", "=", "o.id").
		Select(
			"u.id",
			"u.name",
			"u.email",
			"u.image",
			"p.username",
			"o.name as occupation_name",
			"p.institution",
			"u.is_mentor",
		).
		OrderByDesc("u.is_mentor").
		OrderBy("u.name").
		Get[models.SpeakerMemberOption](ctx)
}

func (SQLEventRepository) Create(ctx context.Context, data SaveEventData) (int64, error) {
	now := date.Now(ctx).UTC()
	var createdID int64

	err := db.Transaction(ctx, func(ctx context.Context) error {
		id, err := db.Table("events").InsertGetID(ctx, eventValues(data, now, true))
		if err != nil {
			return err
		}
		createdID = id
		return syncEventSpeakers(ctx, id, data.Speakers, now)
	})
	if err != nil {
		return 0, err
	}
	return createdID, nil
}

func (SQLEventRepository) Update(ctx context.Context, id int64, data SaveEventData) error {
	now := date.Now(ctx).UTC()
	return db.Transaction(ctx, func(ctx context.Context) error {
		if _, err := db.Table("events").WhereEq("id", id).Update(ctx, eventValues(data, now, false)); err != nil {
			return err
		}
		return syncEventSpeakers(ctx, id, data.Speakers, now)
	})
}

func (SQLEventRepository) Delete(ctx context.Context, id int64) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		if _, err := db.Table("event_speakers").WhereEq("event_id", id).Delete(ctx); err != nil {
			return err
		}
		_, err := db.Table("events").WhereEq("id", id).Delete(ctx)
		return err
	})
}

func syncEventSpeakers(ctx context.Context, eventID int64, speakers []SaveEventSpeakerData, now time.Time) error {
	if _, err := db.Table("event_speakers").WhereEq("event_id", eventID).Delete(ctx); err != nil {
		return err
	}

	seen := make(map[string]struct{}, len(speakers))
	for idx, speaker := range speakers {
		if speaker.UserID == "" {
			continue
		}
		if _, exists := seen[speaker.UserID]; exists {
			continue
		}
		seen[speaker.UserID] = struct{}{}

		if err := db.Table("event_speakers").Insert(ctx, db.Values{
			"event_id":   eventID,
			"user_id":    speaker.UserID,
			"role":       speaker.Role,
			"topic":      speaker.Topic,
			"sort_order": idx,
			"created_at": now,
			"updated_at": now,
		}); err != nil {
			return err
		}
	}
	return nil
}

func eventValues(data SaveEventData, now time.Time, isCreate bool) db.Values {
	values := db.Values{
		"slug":                  data.Slug,
		"title":                 data.Title,
		"category":              data.Category,
		"date":                  data.Date,
		"end_date":              data.EndDate,
		"start_time":            data.StartTime,
		"end_time":              data.EndTime,
		"location":              data.Location,
		"address":               data.Address,
		"is_online":             data.IsOnline,
		"description":           data.Description,
		"long_description":      data.LongDescription,
		"benefits":              data.Benefits,
		"notes":                 data.Notes,
		"agenda":                data.Agenda,
		"partners":              data.Partners,
		"banner_url":            data.BannerURL,
		"banner_fit":            data.BannerFit,
		"hashtag":               data.Hashtag,
		"organizer":             data.Organizer,
		"fee":                   data.Fee,
		"requires_verification": data.RequiresVerification,
		"registration_label":    data.RegistrationLabel,
		"registration_url":      data.RegistrationURL,
		"updated_at":            now,
	}
	if isCreate {
		values["created_at"] = now
	}
	return values
}
