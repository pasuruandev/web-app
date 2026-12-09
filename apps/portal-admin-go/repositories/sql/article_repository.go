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

type ArticleFilters struct {
	Keywords   string
	CategoryID int64
	Status     string
}

type SaveArticleData struct {
	Title      string
	Summary    string
	URL        string
	CategoryID int64
	AuthorName string
	Status     string
	UserID     *string
}

type ArticleRepository interface {
	Paginate(ctx context.Context, filters ArticleFilters, page pagination.Page) (*pagination.Paginator[models.Article], error)
	CountWaitingAcceptance(ctx context.Context) (int64, error)
	ListCategoryOptions(ctx context.Context) ([]models.ArticleCategoryOption, error)
	ListMemberOptions(ctx context.Context) ([]models.ArticleMemberOption, error)
	FindMemberByID(ctx context.Context, id string) (models.ArticleMemberOption, error)
	FindByID(ctx context.Context, id int64) (models.Article, error)
	Create(ctx context.Context, data SaveArticleData) (int64, error)
	Update(ctx context.Context, id int64, data SaveArticleData) error
	Delete(ctx context.Context, id int64) error
}

type SQLArticleRepository struct{}

func NewArticleRepository() ArticleRepository {
	return SQLArticleRepository{}
}

func articleBaseQuery() *db.Query {
	return db.Table("articles as a").
		Join("article_categories as ac", "a.category_id", "=", "ac.id").
		Select(
			"a.id",
			"a.title",
			"a.summary",
			"a.url",
			"a.category_id",
			"ac.name as category_name",
			"a.author_name",
			"a.status",
			"a.user_id",
			"a.created_at",
			"a.updated_at",
		)
}

func (SQLArticleRepository) Paginate(
	ctx context.Context,
	filters ArticleFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Article], error) {
	query := articleBaseQuery()

	if filters.Keywords != "" {
		pattern := "%" + filters.Keywords + "%"
		query = query.WhereGroup(func(q *db.Query) *db.Query {
			return q.WhereLike("a.title", pattern, false).
				OrWhereLike("a.author_name", pattern, false).
				OrWhereLike("a.summary", pattern, false)
		})
	}

	if filters.CategoryID > 0 {
		query = query.WhereEq("a.category_id", filters.CategoryID)
	}

	if filters.Status != "" {
		query = query.WhereEq("a.status", filters.Status)
	}

	return query.OrderByDesc("a.id").Paginate[models.Article](ctx, page)
}

func (SQLArticleRepository) CountWaitingAcceptance(ctx context.Context) (int64, error) {
	count, err := db.Table("articles").WhereEq("status", "waiting_acceptance").Count(ctx)
	return int64(count), err
}

func (SQLArticleRepository) ListCategoryOptions(ctx context.Context) ([]models.ArticleCategoryOption, error) {
	return db.Table("article_categories").
		Select("id", "slug", "name", "is_active").
		OrderBy("sort_order").
		OrderBy("id").
		Get[models.ArticleCategoryOption](ctx)
}

func (SQLArticleRepository) ListMemberOptions(ctx context.Context) ([]models.ArticleMemberOption, error) {
	return db.Table("user as u").
		LeftJoin("profiles as p", "u.id", "=", "p.user_id").
		Select("u.id", "u.name", "p.username", "u.email").
		OrderBy("u.name").
		OrderBy("u.id").
		Get[models.ArticleMemberOption](ctx)
}

func (SQLArticleRepository) FindMemberByID(ctx context.Context, id string) (models.ArticleMemberOption, error) {
	return db.Table("user as u").
		LeftJoin("profiles as p", "u.id", "=", "p.user_id").
		Select("u.id", "u.name", "p.username", "u.email").
		WhereEq("u.id", id).
		First[models.ArticleMemberOption](ctx)
}

func (SQLArticleRepository) FindByID(ctx context.Context, id int64) (models.Article, error) {
	return articleBaseQuery().WhereEq("a.id", id).First[models.Article](ctx)
}

func (SQLArticleRepository) Create(ctx context.Context, data SaveArticleData) (int64, error) {
	now := date.Now(ctx).UTC()
	return db.Table("articles").InsertGetID(ctx, articleValues(data, now, true))
}

func (SQLArticleRepository) Update(ctx context.Context, id int64, data SaveArticleData) error {
	now := date.Now(ctx).UTC()
	_, err := db.Table("articles").WhereEq("id", id).Update(ctx, articleValues(data, now, false))
	return err
}

func (SQLArticleRepository) Delete(ctx context.Context, id int64) error {
	_, err := db.Table("articles").WhereEq("id", id).Delete(ctx)
	return err
}

func articleValues(data SaveArticleData, now time.Time, includeCreatedAt bool) map[string]any {
	status := strings.TrimSpace(data.Status)
	if status == "" {
		status = "draft"
	}

	values := map[string]any{
		"title":       strings.TrimSpace(data.Title),
		"summary":     strings.TrimSpace(data.Summary),
		"url":         strings.TrimSpace(data.URL),
		"category_id": data.CategoryID,
		"author_name": strings.TrimSpace(data.AuthorName),
		"status":      status,
		"user_id":     data.UserID,
		"updated_at":  now,
	}
	if includeCreatedAt {
		values["created_at"] = now
	}
	return values
}
