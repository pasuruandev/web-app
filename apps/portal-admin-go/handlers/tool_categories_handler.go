package handlers

import (
	"errors"
	"strconv"
	"strings"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/repositories/sql"
	"app/usecases"
)

type ToolCategoryHandler struct {
	categoryUsecase *usecases.ToolCategoryUsecase
}

func NewToolCategoryHandler(categoryUsecase *usecases.ToolCategoryUsecase) *ToolCategoryHandler {
	return &ToolCategoryHandler{categoryUsecase: categoryUsecase}
}

type ToolCategoryFilters struct {
	Keywords string `json:"keywords"`
	Status   string `json:"status"`
}

type ToolCategoryFormInput struct {
	Slug       string `json:"slug"`
	Name       string `json:"name"`
	SortOrder  int    `json:"sort_order"`
	IsActive   bool   `json:"is_active"`
	categoryID int64
}

func (f *ToolCategoryFormInput) Rules() validation.Rules {
	slugUnique := rule.Unique("tool_categories", "slug")
	nameUnique := rule.Unique("tool_categories", "name")
	if f.categoryID > 0 {
		slugUnique = slugUnique.WhereGroup(func(q *db.Query) *db.Query {
			return q.Where("id", "!=", f.categoryID)
		})
		nameUnique = nameUnique.WhereGroup(func(q *db.Query) *db.Query {
			return q.Where("id", "!=", f.categoryID)
		})
	}

	return validation.For(f,
		rule.Field(&f.Slug, rule.Required, rule.Max(100), rule.Regex(`^[a-z0-9-]+$`), slugUnique),
		rule.Field(&f.Name, rule.Required, rule.Max(100), nameUnique),
		rule.Field(&f.SortOrder, rule.Min(0)),
	)
}

func (h *ToolCategoryHandler) Index(r *web.Request) *web.Response {
	queryFilters, err := r.Query[ToolCategoryFilters]()
	if err != nil {
		return web.Fail(err)
	}

	filters := sql.ToolCategoryFilters{
		Keywords: strings.TrimSpace(queryFilters.Keywords),
		Status:   strings.TrimSpace(queryFilters.Status),
	}

	paginated, err := h.categoryUsecase.List(r, filters, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("ToolCategories/Index", inertia.Props{
		"categories": paginated,
		"filters":    filters,
	})
}

func (h *ToolCategoryHandler) Create(r *web.Request) *web.Response {
	return inertia.Render("ToolCategories/Create")
}

func (h *ToolCategoryHandler) Store(r *web.Request) *web.Response {
	form, err := r.Validate[ToolCategoryFormInput]()
	if err != nil {
		return web.Fail(err)
	}

	_, err = h.categoryUsecase.Create(r, sql.SaveToolCategoryData{
		Slug:      form.Slug,
		Name:      form.Name,
		SortOrder: form.SortOrder,
		IsActive:  form.IsActive,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori tool berhasil ditambahkan!")
	return web.RedirectRoute("tool-categories.index")
}

func (h *ToolCategoryHandler) Edit(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool_category"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	category, err := h.categoryUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("ToolCategories/Edit", inertia.Props{
		"category": category,
	})
}

func (h *ToolCategoryHandler) Update(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool_category"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	existing, err := h.categoryUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	form := ToolCategoryFormInput{categoryID: existing.ID}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	if err := h.categoryUsecase.Update(r, existing.ID, sql.SaveToolCategoryData{
		Slug:      form.Slug,
		Name:      form.Name,
		SortOrder: form.SortOrder,
		IsActive:  form.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori tool berhasil diperbarui!")
	return web.RedirectRoute("tool-categories.index")
}

func (h *ToolCategoryHandler) Destroy(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool_category"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	if _, err := h.categoryUsecase.FindByID(r, id); err != nil {
		return web.Fail(err)
	}

	if err := h.categoryUsecase.Delete(r, id); err != nil {
		if errors.Is(err, usecases.ErrToolCategoryInUse) {
			inertia.Flash(r, "toast", "Kategori tidak bisa dihapus karena masih digunakan oleh data tools.")
			return web.RedirectRoute("tool-categories.index")
		}
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Kategori tool berhasil dihapus!")
	return web.RedirectRoute("tool-categories.index")
}
