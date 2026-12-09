package usecases

import (
	"context"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

type ArticleUsecase struct {
	repo sql.ArticleRepository
}

func NewArticleUsecase(repo sql.ArticleRepository) *ArticleUsecase {
	return &ArticleUsecase{repo: repo}
}

func DefaultArticleUsecase() *ArticleUsecase {
	return NewArticleUsecase(sql.NewArticleRepository())
}

func (u *ArticleUsecase) List(
	ctx context.Context,
	filters sql.ArticleFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Article], error) {
	filters.Keywords = strings.TrimSpace(filters.Keywords)
	filters.Status = strings.TrimSpace(filters.Status)
	return u.repo.Paginate(ctx, filters, page)
}

func (u *ArticleUsecase) CountWaitingAcceptance(ctx context.Context) (int64, error) {
	return u.repo.CountWaitingAcceptance(ctx)
}

func (u *ArticleUsecase) ListCategoryOptions(ctx context.Context) ([]models.ArticleCategoryOption, error) {
	return u.repo.ListCategoryOptions(ctx)
}

func (u *ArticleUsecase) ListMemberOptions(ctx context.Context) ([]models.ArticleMemberOption, error) {
	return u.repo.ListMemberOptions(ctx)
}

func (u *ArticleUsecase) FindMemberByID(ctx context.Context, id string) (models.ArticleMemberOption, error) {
	return u.repo.FindMemberByID(ctx, id)
}

func (u *ArticleUsecase) FindByID(ctx context.Context, id int64) (models.Article, error) {
	return u.repo.FindByID(ctx, id)
}

func (u *ArticleUsecase) Create(ctx context.Context, data sql.SaveArticleData) (int64, error) {
	return u.repo.Create(ctx, data)
}

func (u *ArticleUsecase) Update(ctx context.Context, id int64, data sql.SaveArticleData) error {
	return u.repo.Update(ctx, id, data)
}

func (u *ArticleUsecase) Delete(ctx context.Context, id int64) error {
	return u.repo.Delete(ctx, id)
}
