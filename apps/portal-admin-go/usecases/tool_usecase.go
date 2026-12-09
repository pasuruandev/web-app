package usecases

import (
	"context"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

type ToolUsecase struct {
	repo         sql.ToolRepository
	categoryRepo sql.ToolCategoryRepository
}

func NewToolUsecase(repo sql.ToolRepository, categoryRepo sql.ToolCategoryRepository) *ToolUsecase {
	return &ToolUsecase{repo: repo, categoryRepo: categoryRepo}
}

func DefaultToolUsecase() *ToolUsecase {
	return NewToolUsecase(sql.NewToolRepository(), sql.NewToolCategoryRepository())
}

func (u *ToolUsecase) List(
	ctx context.Context,
	filters sql.ToolFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Tool], error) {
	filters.Keywords = strings.TrimSpace(filters.Keywords)
	filters.Featured = strings.TrimSpace(filters.Featured)
	return u.repo.Paginate(ctx, filters, page)
}

func (u *ToolUsecase) ListCategoryOptions(ctx context.Context) ([]models.ToolCategoryOption, error) {
	return u.categoryRepo.ListOptions(ctx)
}

func (u *ToolUsecase) FindByID(ctx context.Context, id int64) (models.Tool, error) {
	return u.repo.FindByID(ctx, id)
}

func (u *ToolUsecase) Create(ctx context.Context, data sql.SaveToolData) (int64, error) {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Name)
	}
	return u.repo.Create(ctx, data)
}

func (u *ToolUsecase) Update(ctx context.Context, id int64, data sql.SaveToolData) error {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Name)
	}
	return u.repo.Update(ctx, id, data)
}

func (u *ToolUsecase) Delete(ctx context.Context, id int64) error {
	return u.repo.Delete(ctx, id)
}
