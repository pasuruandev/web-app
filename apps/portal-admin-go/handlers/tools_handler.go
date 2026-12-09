package handlers

import (
	"encoding/json"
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

type ToolHandler struct {
	toolUsecase *usecases.ToolUsecase
}

func NewToolHandler(toolUsecase *usecases.ToolUsecase) *ToolHandler {
	return &ToolHandler{toolUsecase: toolUsecase}
}

type ToolFilters struct {
	Keywords   string `json:"keywords"`
	CategoryID int64  `json:"category_id"`
	Featured   string `json:"featured"`
}

type ToolFormInput struct {
	Slug        string   `json:"slug"`
	Name        string   `json:"name"`
	Description string   `json:"description"`
	CategoryID  int64    `json:"category_id"`
	URL         string   `json:"url"`
	License     string   `json:"license"`
	RepoURL     string   `json:"repo_url"`
	UseCases    []string `json:"use_cases"`
	Featured    bool     `json:"featured"`
	toolID      int64
}

func (f *ToolFormInput) Rules() validation.Rules {
	slugUnique := rule.Unique("tools", "slug")
	if f.toolID > 0 {
		slugUnique = slugUnique.WhereGroup(func(q *db.Query) *db.Query {
			return q.Where("id", "!=", f.toolID)
		})
	}

	return validation.For(f,
		rule.Field(&f.Slug, rule.Required, rule.Max(150), rule.Regex(`^[a-z0-9-]+$`), slugUnique),
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Description, rule.Required, rule.Max(500)),
		rule.Field(&f.CategoryID, rule.Required, rule.Min(1), rule.Exists("tool_categories", "id")),
		rule.Field(&f.URL, rule.Required, rule.URL, rule.Max(500)),
		rule.Field(&f.License, rule.Required, rule.Max(100)),
		rule.Field(&f.RepoURL, rule.Required, rule.URL, rule.Max(500)),
		rule.Field(&f.UseCases, rule.Required, rule.Min(1)),
	)
}

func (h *ToolHandler) Index(r *web.Request) *web.Response {
	queryFilters, err := r.Query[ToolFilters]()
	if err != nil {
		return web.Fail(err)
	}

	filters := sql.ToolFilters{
		Keywords:   strings.TrimSpace(queryFilters.Keywords),
		CategoryID: queryFilters.CategoryID,
		Featured:   strings.TrimSpace(queryFilters.Featured),
	}

	paginated, err := h.toolUsecase.List(r, filters, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	categories, err := h.toolUsecase.ListCategoryOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Tools/Index", inertia.Props{
		"tools":      paginated,
		"filters":    filters,
		"categories": categories,
		"webUrl":     resolveWebURL(),
	})
}

func (h *ToolHandler) Create(r *web.Request) *web.Response {
	categories, err := h.toolUsecase.ListCategoryOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Tools/Create", inertia.Props{
		"categories": categories,
	})
}

func (h *ToolHandler) Store(r *web.Request) *web.Response {
	form, err := r.Validate[ToolFormInput]()
	if err != nil {
		return web.Fail(err)
	}

	_, err = h.toolUsecase.Create(r, formToSaveToolData(form))
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tool berhasil ditambahkan!")
	return web.RedirectRoute("tools.index")
}

func (h *ToolHandler) Show(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	tool, err := h.toolUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Tools/Show", inertia.Props{
		"tool":   tool,
		"webUrl": resolveWebURL(),
	})
}

func (h *ToolHandler) Edit(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	tool, err := h.toolUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	categories, err := h.toolUsecase.ListCategoryOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Tools/Edit", inertia.Props{
		"tool":       tool,
		"categories": categories,
	})
}

func (h *ToolHandler) Update(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	existing, err := h.toolUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	form := ToolFormInput{toolID: existing.ID}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	if err := h.toolUsecase.Update(r, existing.ID, formToSaveToolData(form)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tool berhasil diperbarui!")
	return web.RedirectRoute("tools.index")
}

func (h *ToolHandler) Destroy(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("tool"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	if _, err := h.toolUsecase.FindByID(r, id); err != nil {
		return web.Fail(err)
	}

	if err := h.toolUsecase.Delete(r, id); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tool berhasil dihapus!")
	return web.RedirectRoute("tools.index")
}

func formToSaveToolData(form ToolFormInput) sql.SaveToolData {
	cleaned := make([]string, 0, len(form.UseCases))
	for _, item := range form.UseCases {
		trimmed := strings.TrimSpace(item)
		if trimmed != "" {
			cleaned = append(cleaned, trimmed)
		}
	}
	encoded, err := json.Marshal(cleaned)
	if err != nil {
		encoded = []byte("[]")
	}

	return sql.SaveToolData{
		Slug:        strings.TrimSpace(form.Slug),
		Name:        strings.TrimSpace(form.Name),
		Description: strings.TrimSpace(form.Description),
		CategoryID:  form.CategoryID,
		URL:         strings.TrimSpace(form.URL),
		License:     strings.TrimSpace(form.License),
		RepoURL:     strings.TrimSpace(form.RepoURL),
		UseCases:    string(encoded),
		Featured:    form.Featured,
	}
}
