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

type ToolFilters struct {
	Keywords   string
	CategoryID int64
	Featured   string
}

type SaveToolData struct {
	Slug        string
	Name        string
	Description string
	CategoryID  int64
	URL         string
	License     string
	RepoURL     string
	UseCases    string
	Featured    bool
	UserID      *string
}

type ToolRepository interface {
	Paginate(ctx context.Context, filters ToolFilters, page pagination.Page) (*pagination.Paginator[models.Tool], error)
	FindByID(ctx context.Context, id int64) (models.Tool, error)
	Create(ctx context.Context, data SaveToolData) (int64, error)
	Update(ctx context.Context, id int64, data SaveToolData) error
	Delete(ctx context.Context, id int64) error
}

type SQLToolRepository struct{}

func NewToolRepository() ToolRepository {
	return SQLToolRepository{}
}

func toolBaseQuery() *db.Query {
	return db.Table("tools as t").
		Join("tool_categories as tc", "t.category_id", "=", "tc.id").
		Select(
			"t.id",
			"t.slug",
			"t.name",
			"t.description",
			"t.category_id",
			"tc.name as category_name",
			"t.url",
			"t.license",
			"t.repo_url",
			"t.use_cases",
			"t.featured",
			"t.user_id",
			"t.created_at",
			"t.updated_at",
		)
}

func (SQLToolRepository) Paginate(
	ctx context.Context,
	filters ToolFilters,
	page pagination.Page,
) (*pagination.Paginator[models.Tool], error) {
	query := toolBaseQuery()

	if filters.Keywords != "" {
		pattern := "%" + filters.Keywords + "%"
		query = query.WhereGroup(func(q *db.Query) *db.Query {
			return q.WhereLike("t.name", pattern, false).
				OrWhereLike("t.slug", pattern, false).
				OrWhereLike("t.description", pattern, false).
				OrWhereLike("t.license", pattern, false)
		})
	}

	if filters.CategoryID > 0 {
		query = query.WhereEq("t.category_id", filters.CategoryID)
	}

	if filters.Featured == "featured" {
		query = query.WhereEq("t.featured", true)
	} else if filters.Featured == "regular" {
		query = query.WhereEq("t.featured", false)
	}

	return query.OrderByDesc("t.featured").OrderByDesc("t.id").Paginate[models.Tool](ctx, page)
}

func (SQLToolRepository) FindByID(ctx context.Context, id int64) (models.Tool, error) {
	return toolBaseQuery().WhereEq("t.id", id).First[models.Tool](ctx)
}

func (SQLToolRepository) Create(ctx context.Context, data SaveToolData) (int64, error) {
	now := date.Now(ctx).UTC()
	return db.Table("tools").InsertGetID(ctx, toolValues(data, now, true))
}

func (SQLToolRepository) Update(ctx context.Context, id int64, data SaveToolData) error {
	now := date.Now(ctx).UTC()
	_, err := db.Table("tools").WhereEq("id", id).Update(ctx, toolValues(data, now, false))
	return err
}

func (SQLToolRepository) Delete(ctx context.Context, id int64) error {
	_, err := db.Table("tools").WhereEq("id", id).Delete(ctx)
	return err
}

func toolValues(data SaveToolData, now time.Time, includeCreatedAt bool) map[string]any {
	useCases := strings.TrimSpace(data.UseCases)
	if useCases == "" {
		useCases = "[]"
	}

	values := map[string]any{
		"slug":        strings.TrimSpace(data.Slug),
		"name":        strings.TrimSpace(data.Name),
		"description": strings.TrimSpace(data.Description),
		"category_id": data.CategoryID,
		"url":         strings.TrimSpace(data.URL),
		"license":     strings.TrimSpace(data.License),
		"repo_url":    strings.TrimSpace(data.RepoURL),
		"use_cases":   useCases,
		"featured":    data.Featured,
		"updated_at":  now,
	}
	if includeCreatedAt {
		values["user_id"] = data.UserID
		values["created_at"] = now
	}
	return values
}
