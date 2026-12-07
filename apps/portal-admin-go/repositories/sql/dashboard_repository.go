package sql

import (
	"context"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/db"

	"app/models"
)

type MemberGrowthRow struct {
	CreatedAt time.Time `db:"created_at"`
	IsOnboard bool      `db:"is_onboard"`
}

type EventSummaryRow struct {
	Category string  `db:"category"`
	Date     string  `db:"date"`
	EndDate  *string `db:"end_date"`
}

type DashboardRepository interface {
	GetKPI(ctx context.Context, today string, since30d time.Time) (models.DashboardKPI, error)
	ListMemberGrowthRows(ctx context.Context, since time.Time) ([]MemberGrowthRow, error)
	ListEventSummaryRows(ctx context.Context) ([]EventSummaryRow, error)
	ListTopRegencies(ctx context.Context, limit int) ([]models.DistributionItem, error)
	ListTopOccupations(ctx context.Context, limit int) ([]models.DistributionItem, error)
	ListUpcomingEvents(ctx context.Context, today string, limit int) ([]models.Event, error)
	ListRecentEvents(ctx context.Context, today string, limit int) ([]models.Event, error)
	ListRecentMembers(ctx context.Context, limit int) ([]models.Member, error)
}

type SQLDashboardRepository struct{}

func NewDashboardRepository() DashboardRepository {
	return SQLDashboardRepository{}
}

func (SQLDashboardRepository) GetKPI(ctx context.Context, today string, since30d time.Time) (models.DashboardKPI, error) {
	var kpi models.DashboardKPI
	var err error

	if kpi.TotalMembers, err = db.Table("user").Count(ctx); err != nil {
		return kpi, err
	}
	if kpi.OnboardedMembers, err = db.Table("user").WhereEq("is_onboard", true).Count(ctx); err != nil {
		return kpi, err
	}
	if kpi.VerifiedMembers, err = db.Table("user").WhereEq("email_verified", true).Count(ctx); err != nil {
		return kpi, err
	}
	if kpi.TotalMentors, err = db.Table("user").WhereEq("is_mentor", true).Count(ctx); err != nil {
		return kpi, err
	}
	if kpi.NewMembers30d, err = db.Table("user").Where("created_at", ">=", since30d).Count(ctx); err != nil {
		return kpi, err
	}

	if kpi.TotalEvents, err = db.Table("events").Count(ctx); err != nil {
		return kpi, err
	}
	if kpi.UpcomingEvents, err = db.Table("events").
		WhereRaw("COALESCE(NULLIF(end_date, ''), date) >= ?", today).
		Count(ctx); err != nil {
		return kpi, err
	}
	kpi.CompletedEvents = max(kpi.TotalEvents-kpi.UpcomingEvents, 0)

	if kpi.OnlineEvents, err = db.Table("events").WhereEq("is_online", true).Count(ctx); err != nil {
		return kpi, err
	}
	kpi.OfflineEvents = max(kpi.TotalEvents-kpi.OnlineEvents, 0)

	if kpi.TotalSpeakers, err = db.Table("event_speakers").Count(ctx); err != nil {
		return kpi, err
	}

	return kpi, nil
}

func (SQLDashboardRepository) ListMemberGrowthRows(ctx context.Context, since time.Time) ([]MemberGrowthRow, error) {
	return db.Table("user").
		Select("created_at", "is_onboard").
		Where("created_at", ">=", since).
		OrderBy("created_at").
		Get[MemberGrowthRow](ctx)
}

func (SQLDashboardRepository) ListEventSummaryRows(ctx context.Context) ([]EventSummaryRow, error) {
	return db.Table("events").
		Select("category", "date", "end_date").
		Get[EventSummaryRow](ctx)
}

func (SQLDashboardRepository) ListTopRegencies(ctx context.Context, limit int) ([]models.DistributionItem, error) {
	return db.Table("profiles").
		Select("regency as name").
		SelectRaw("COUNT(*) as count").
		WhereNotNull("regency").
		Where("regency", "!=", "").
		GroupBy("regency").
		OrderByDesc("count").
		OrderBy("regency").
		Limit(limit).
		Get[models.DistributionItem](ctx)
}

func (SQLDashboardRepository) ListTopOccupations(ctx context.Context, limit int) ([]models.DistributionItem, error) {
	return db.Table("profiles as p").
		Join("occupations as o", "p.occupation_id", "=", "o.id").
		Select("o.name as name").
		SelectRaw("COUNT(*) as count").
		GroupBy("o.id", "o.name").
		OrderByDesc("count").
		OrderBy("o.name").
		Limit(limit).
		Get[models.DistributionItem](ctx)
}

func (SQLDashboardRepository) ListUpcomingEvents(ctx context.Context, today string, limit int) ([]models.Event, error) {
	events, err := eventBaseQuery().
		WhereRaw("COALESCE(NULLIF(end_date, ''), date) >= ?", today).
		OrderBy("date").
		OrderBy("id").
		Limit(limit).
		Get[models.Event](ctx)
	if err != nil {
		return nil, err
	}
	for i := range events {
		events[i].Status = deriveEventStatus(events[i], today)
	}
	return events, nil
}

func (SQLDashboardRepository) ListRecentEvents(ctx context.Context, today string, limit int) ([]models.Event, error) {
	events, err := eventBaseQuery().
		OrderByDesc("date").
		OrderByDesc("id").
		Limit(limit).
		Get[models.Event](ctx)
	if err != nil {
		return nil, err
	}
	for i := range events {
		events[i].Status = deriveEventStatus(events[i], today)
	}
	return events, nil
}

func (SQLDashboardRepository) ListRecentMembers(ctx context.Context, limit int) ([]models.Member, error) {
	return memberBaseQuery().
		OrderByDesc("u.created_at").
		OrderByDesc("u.id").
		Limit(limit).
		Get[models.Member](ctx)
}

var _ = date.Now
