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

type ToolCategoryFilters struct {
	Keywords string
	Status   string
}

type SaveToolCategoryData struct {
	Slug      string
	Name      string
	SortOrder int
	IsActive  bool
}

type ToolCategoryRepository interface {
	Paginate(ctx context.Context, filters ToolCategoryFilters, page pagination.Page) (*pagination.Paginator[models.ToolCategory], error)
	ListOptions(ctx context.Context) ([]models.ToolCategoryOption, error)
	FindByID(ctx context.Context, id int64) (models.ToolCategory, error)
	CountTools(ctx context.Context, id int64) (int64, error)
	Create(ctx context.Context, data SaveToolCategoryData) (int64, error)
	Update(ctx context.Context, id int64, data SaveToolCategoryData) error
	Delete(ctx context.Context, id int64) error
}

type SQLToolCategoryRepository struct{}

func NewToolCategoryRepository() ToolCategoryRepository {
	return SQLToolCategoryRepository{}
}

func toolCategoryBaseQuery() *db.Query {
	return db.Table("tool_categories").Select(
		"id",
		"slug",
		"name",
		"sort_order",
		"is_active",
		"created_at",
		"updated_at",
	)
}

func (SQLToolCategoryRepository) Paginate(
	ctx context.Context,
	filters ToolCategoryFilters,
	page pagination.Page,
) (*pagination.Paginator[models.ToolCategory], error) {
	query := toolCategoryBaseQuery()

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

	paginated, err := query.OrderBy("sort_order").OrderBy("id").Paginate[models.ToolCategory](ctx, page)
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

		counts, err := db.Table("tools").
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
			items[i].ToolsCount = countByID[items[i].ID]
		}
	}

	return paginated, nil
}

func (SQLToolCategoryRepository) ListOptions(ctx context.Context) ([]models.ToolCategoryOption, error) {
	return db.Table("tool_categories").
		Select("id", "slug", "name", "is_active").
		OrderBy("sort_order").
		OrderBy("name").
		Get[models.ToolCategoryOption](ctx)
}

func (SQLToolCategoryRepository) FindByID(ctx context.Context, id int64) (models.ToolCategory, error) {
	category, err := toolCategoryBaseQuery().WhereEq("id", id).First[models.ToolCategory](ctx)
	if err != nil {
		return models.ToolCategory{}, err
	}

	count, err := (SQLToolCategoryRepository{}).CountTools(ctx, id)
	if err != nil {
		return models.ToolCategory{}, err
	}
	category.ToolsCount = count

	return category, nil
}

func (SQLToolCategoryRepository) CountTools(ctx context.Context, id int64) (int64, error) {
	count, err := db.Table("tools").WhereEq("category_id", id).Count(ctx)
	return int64(count), err
}

func (SQLToolCategoryRepository) Create(ctx context.Context, data SaveToolCategoryData) (int64, error) {
	now := date.Now(ctx).UTC()
	return db.Table("tool_categories").InsertGetID(ctx, toolCategoryValues(data, now, true))
}

func (SQLToolCategoryRepository) Update(ctx context.Context, id int64, data SaveToolCategoryData) error {
	now := date.Now(ctx).UTC()
	_, err := db.Table("tool_categories").WhereEq("id", id).Update(ctx, toolCategoryValues(data, now, false))
	return err
}

func (SQLToolCategoryRepository) Delete(ctx context.Context, id int64) error {
	_, err := db.Table("tool_categories").WhereEq("id", id).Delete(ctx)
	return err
}

func toolCategoryValues(data SaveToolCategoryData, now time.Time, includeCreatedAt bool) map[string]any {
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
