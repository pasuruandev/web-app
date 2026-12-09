package usecases

import (
	"context"
	"errors"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

var ErrArticleCategoryInUse = errors.New("kategori masih digunakan oleh data artikel")

type ArticleCategoryUsecase struct {
	repo sql.ArticleCategoryRepository
}

func NewArticleCategoryUsecase(repo sql.ArticleCategoryRepository) *ArticleCategoryUsecase {
	return &ArticleCategoryUsecase{repo: repo}
}

func DefaultArticleCategoryUsecase() *ArticleCategoryUsecase {
	return NewArticleCategoryUsecase(sql.NewArticleCategoryRepository())
}

func (u *ArticleCategoryUsecase) List(
	ctx context.Context,
	filters sql.ArticleCategoryFilters,
	page pagination.Page,
) (*pagination.Paginator[models.ArticleCategory], error) {
	filters.Keywords = strings.TrimSpace(filters.Keywords)
	filters.Status = strings.TrimSpace(filters.Status)
	return u.repo.Paginate(ctx, filters, page)
}

func (u *ArticleCategoryUsecase) FindByID(ctx context.Context, id int64) (models.ArticleCategory, error) {
	return u.repo.FindByID(ctx, id)
}

func (u *ArticleCategoryUsecase) Create(ctx context.Context, data sql.SaveArticleCategoryData) (int64, error) {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Name)
	}
	return u.repo.Create(ctx, data)
}

func (u *ArticleCategoryUsecase) Update(ctx context.Context, id int64, data sql.SaveArticleCategoryData) error {
	if strings.TrimSpace(data.Slug) == "" {
		data.Slug = SlugifyEventTitle(data.Name)
	}
	return u.repo.Update(ctx, id, data)
}

func (u *ArticleCategoryUsecase) Delete(ctx context.Context, id int64) error {
	count, err := u.repo.CountArticles(ctx, id)
	if err != nil {
		return err
	}
	if count > 0 {
		return ErrArticleCategoryInUse
	}
	return u.repo.Delete(ctx, id)
}
