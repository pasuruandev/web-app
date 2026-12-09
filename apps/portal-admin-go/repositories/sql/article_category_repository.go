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

type ArticleCategoryFilters struct {
	Keywords string
	Status   string
}

type SaveArticleCategoryData struct {
	Slug      string
	Name      string
	SortOrder int
	IsActive  bool
}

type ArticleCategoryRepository interface {
	Paginate(ctx context.Context, filters ArticleCategoryFilters, page pagination.Page) (*pagination.Paginator[models.ArticleCategory], error)
	FindByID(ctx context.Context, id int64) (models.ArticleCategory, error)
	CountArticles(ctx context.Context, id int64) (int64, error)
	Create(ctx context.Context, data SaveArticleCategoryData) (int64, error)
	Update(ctx context.Context, id int64, data SaveArticleCategoryData) error
	Delete(ctx context.Context, id int64) error
}

type SQLArticleCategoryRepository struct{}

func NewArticleCategoryRepository() ArticleCategoryRepository {
	return SQLArticleCategoryRepository{}
}

func articleCategoryBaseQuery() *db.Query {
	return db.Table("article_categories").Select(
		"id",
		"slug",
		"name",
		"sort_order",
		"is_active",
		"created_at",
		"updated_at",
	)
}

func (SQLArticleCategoryRepository) Paginate(
	ctx context.Context,
	filters ArticleCategoryFilters,
	page pagination.Page,
) (*pagination.Paginator[models.ArticleCategory], error) {
	query := articleCategoryBaseQuery()

	if filters.Keywords != "" {
		pattern := "%" + filters.Keywords + "%"
		query = query.WhereGroup(func(q *db.Query) *db.Query {
			return q.WhereLike("name", pattern, false).
				OrWhereLike("slug", pattern, false)
		})
	}

	if filters.Status == "active" {
		query = query.WhereEq("is_active", true)
	} else if filters.Status == "inactive" {
		query = query.WhereEq("is_active", false)
	}

	paginated, err := query.OrderBy("sort_order").OrderBy("id").Paginate[models.ArticleCategory](ctx, page)
	if err != nil {
		return nil, err
	}

	items := paginated.Items()
	if len(items) > 0 {
		type categoryCount struct {
			CategoryID int64 `json:"category_id"`
			Total      int64 `json:"total"`
		}

		ids := make([]any, 0, len(items))
		for _, item := range items {
			ids = append(ids, item.ID)
		}

		counts, err := db.Table("articles").
			SelectRaw("category_id, COUNT(*) as total").
			WhereIn("category_id", ids).
			GroupBy("category_id").
			Get[categoryCount](ctx)
		if err != nil {
			return nil, err
		}

		countByID := make(map[int64]int64, len(counts))
		for _, row := range counts {
			countByID[row.CategoryID] = row.Total
		}
		for i := range items {
			items[i].ArticlesCount = countByID[items[i].ID]
		}
	}

	return paginated, nil
}

func (SQLArticleCategoryRepository) FindByID(ctx context.Context, id int64) (models.ArticleCategory, error) {
	category, err := articleCategoryBaseQuery().WhereEq("id", id).First[models.ArticleCategory](ctx)
	if err != nil {
		return models.ArticleCategory{}, err
	}

	count, err := (SQLArticleCategoryRepository{}).CountArticles(ctx, id)
	if err != nil {
		return models.ArticleCategory{}, err
	}
	category.ArticlesCount = count

	return category, nil
}

func (SQLArticleCategoryRepository) CountArticles(ctx context.Context, id int64) (int64, error) {
	count, err := db.Table("articles").WhereEq("category_id", id).Count(ctx)
	return int64(count), err
}

func (SQLArticleCategoryRepository) Create(ctx context.Context, data SaveArticleCategoryData) (int64, error) {
	now := date.Now(ctx).UTC()
	return db.Table("article_categories").InsertGetID(ctx, articleCategoryValues(data, now, true))
}

func (SQLArticleCategoryRepository) Update(ctx context.Context, id int64, data SaveArticleCategoryData) error {
	now := date.Now(ctx).UTC()
	_, err := db.Table("article_categories").WhereEq("id", id).Update(ctx, articleCategoryValues(data, now, false))
	return err
}

func (SQLArticleCategoryRepository) Delete(ctx context.Context, id int64) error {
	_, err := db.Table("article_categories").WhereEq("id", id).Delete(ctx)
	return err
}

func articleCategoryValues(data SaveArticleCategoryData, now time.Time, includeCreatedAt bool) map[string]any {
	values := map[string]any{
		"slug":       strings.TrimSpace(data.Slug),
		"name":       strings.TrimSpace(data.Name),
		"sort_order": data.SortOrder,
		"is_active":  data.IsActive,
		"updated_at": now,
	}
	if includeCreatedAt {
		values["created_at"] = now
	}
	return values
}
