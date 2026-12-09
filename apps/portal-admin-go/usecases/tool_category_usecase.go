package usecases

import (
	"context"
	"errors"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

var ErrToolCategoryInUse = errors.New("kategori masih digunakan oleh data tools")

type ToolCategoryUsecase struct {
	repo sql.ToolCategoryRepository
}

func NewToolCategoryUsecase(repo sql.ToolCategoryRepository) *ToolCategoryUsecase {
	return &ToolCategoryUsecase{repo: repo}
}

func DefaultToolCategoryUsecase() *ToolCategoryUsecase {
	return NewToolCategoryUsecase(sql.NewToolCategoryRepository())
}

func (u *ToolCategoryUsecase) List(
	ctx context.Context,
	filters sql.ToolCategoryFilters,
	page pagination.Page,
) (*pagination.Paginator[models.ToolCategory], error) {
	filters.Keywords = strings.TrimSpace(filters.Keywords)
	filters.Status = strings.TrimSpace(filters.Status)
	return u.repo.Paginate(ctx, filters, page)
}

func (u *ToolCategoryUsecase) ListOptions(ctx context.Context) ([]models.ToolCategoryOption, error) {
	return u.repo.ListOptions(ctx)
}

func (u *ToolCategoryUsecase) FindByID(ctx context.Context, id int64) (models.ToolCategory, error) {
	return u.repo.FindByID(ctx, id)
}

func (u *ToolCategoryUsecase) Create(ctx context.Context, data sql.SaveToolCategoryData) (int64, error) {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Name)
	}
	return u.repo.Create(ctx, data)
}

func (u *ToolCategoryUsecase) Update(ctx context.Context, id int64, data sql.SaveToolCategoryData) error {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Name)
	}
	return u.repo.Update(ctx, id, data)
}

func (u *ToolCategoryUsecase) Delete(ctx context.Context, id int64) error {
	count, err := u.repo.CountTools(ctx, id)
	if err != nil {
		return err
	}
	if count > 0 {
		return ErrToolCategoryInUse
	}
	return u.repo.Delete(ctx, id)
}
