package usecases

import (
	"context"
	"regexp"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

type EventUsecase struct {
	repo sql.EventRepository
}

func NewEventUsecase(repo sql.EventRepository) *EventUsecase {
	return &EventUsecase{repo: repo}
}

func DefaultEventUsecase() *EventUsecase {
	return NewEventUsecase(sql.NewEventRepository())
}

func (u *EventUsecase) List(
	ctx context.Context,
	filters sql.EventFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Event], error) {
	filters.Keywords = strings.TrimSpace(filters.Keywords)
	filters.Category = strings.TrimSpace(filters.Category)
	filters.Status = strings.TrimSpace(filters.Status)

	return u.repo.Paginate(ctx, filters, page)
}

func (u *EventUsecase) FindByID(ctx context.Context, id int64) (models.Event, error) {
	return u.repo.FindByID(ctx, id)
}

func (u *EventUsecase) ListSpeakerMembers(ctx context.Context) ([]models.SpeakerMemberOption, error) {
	return u.repo.ListSpeakerMembers(ctx)
}

func (u *EventUsecase) Create(ctx context.Context, data sql.SaveEventData) (int64, error) {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Title)
	}
	return u.repo.Create(ctx, data)
}

func (u *EventUsecase) Update(ctx context.Context, id int64, data sql.SaveEventData) error {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Title)
	}
	return u.repo.Update(ctx, id, data)
}

func (u *EventUsecase) Delete(ctx context.Context, id int64) error {
	return u.repo.Delete(ctx, id)
}

var nonSlugChars = regexp.MustCompile(`[^a-z0-9]+`)

func SlugifyEventTitle(title string) string {
	slug := strings.ToLower(strings.TrimSpace(title))
	slug = nonSlugChars.ReplaceAllString(slug, "-")
	return strings.Trim(slug, "-")
}
