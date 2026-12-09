package handlers

import (
	"strconv"
	"strings"

	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/repositories/sql"
	"app/usecases"
)

type ArticleHandler struct {
	articleUsecase *usecases.ArticleUsecase
}

func NewArticleHandler(articleUsecase *usecases.ArticleUsecase) *ArticleHandler {
	return &ArticleHandler{articleUsecase: articleUsecase}
}

type ArticleFilters struct {
	Keywords   string `json:"keywords"`
	CategoryID int64  `json:"category_id"`
	Status     string `json:"status"`
}

type ArticleFormInput struct {
	Title      string `json:"title"`
	Summary    string `json:"summary"`
	URL        string `json:"url"`
	CategoryID int64  `json:"category_id"`
	UserID     string `json:"user_id"`
	Status     string `json:"status"`
}

func (f *ArticleFormInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Min(3), rule.Max(200)),
		rule.Field(&f.Summary, rule.Required, rule.Min(10), rule.Max(500)),
		rule.Field(&f.URL, rule.Required, rule.URL, rule.Max(500)),
		rule.Field(&f.CategoryID, rule.Required, rule.Min(1), rule.Exists("article_categories", "id")),
		rule.Field(&f.UserID, rule.Required, rule.Exists("user", "id")),
		rule.Field(&f.Status, rule.Required, rule.In("published", "waiting_acceptance", "draft", "archived")),
	)
}

func (h *ArticleHandler) Index(r *web.Request) *web.Response {
	queryFilters, err := r.Query[ArticleFilters]()
	if err != nil {
		return web.Fail(err)
	}

	filters := sql.ArticleFilters{
		Keywords:   strings.TrimSpace(queryFilters.Keywords),
		CategoryID: queryFilters.CategoryID,
		Status:     strings.TrimSpace(queryFilters.Status),
	}

	paginated, err := h.articleUsecase.List(r, filters, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}

	categories, err := h.articleUsecase.ListCategoryOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	waitingAcceptanceCount, err := h.articleUsecase.CountWaitingAcceptance(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Articles/Index", inertia.Props{
		"articles":               paginated,
		"filters":                filters,
		"categories":             categories,
		"statusOptions":          models.ArticleStatusOptions(),
		"waitingAcceptanceCount": waitingAcceptanceCount,
		"webUrl":                 resolveWebURL(),
	})
}

func (h *ArticleHandler) Create(r *web.Request) *web.Response {
	categories, err := h.articleUsecase.ListCategoryOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	members, err := h.articleUsecase.ListMemberOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Articles/Create", inertia.Props{
		"categories":    categories,
		"members":       members,
		"statusOptions": models.ArticleStatusOptions(),
	})
}

func (h *ArticleHandler) Store(r *web.Request) *web.Response {
	form, err := r.Validate[ArticleFormInput]()
	if err != nil {
		return web.Fail(err)
	}

	member, err := h.articleUsecase.FindMemberByID(r, strings.TrimSpace(form.UserID))
	if err != nil {
		return web.Fail(err)
	}

	_, err = h.articleUsecase.Create(r, formToSaveArticleData(form, member.ID, member.Name))
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Artikel berhasil ditambahkan!")
	return web.RedirectRoute("articles.index")
}

func (h *ArticleHandler) Show(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("article"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	article, err := h.articleUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Articles/Show", inertia.Props{
		"article": article,
		"webUrl":  resolveWebURL(),
	})
}

func (h *ArticleHandler) Edit(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("article"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	article, err := h.articleUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	categories, err := h.articleUsecase.ListCategoryOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	members, err := h.articleUsecase.ListMemberOptions(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Articles/Edit", inertia.Props{
		"article":       article,
		"categories":    categories,
		"members":       members,
		"statusOptions": models.ArticleStatusOptions(),
	})
}

func (h *ArticleHandler) Update(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("article"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	existing, err := h.articleUsecase.FindByID(r, id)
	if err != nil {
		return web.Fail(err)
	}

	form := ArticleFormInput{}
	if err := r.ValidateInto(&form); err != nil {
		return web.Fail(err)
	}

	member, err := h.articleUsecase.FindMemberByID(r, strings.TrimSpace(form.UserID))
	if err != nil {
		return web.Fail(err)
	}

	if err := h.articleUsecase.Update(r, existing.ID, formToSaveArticleData(form, member.ID, member.Name)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Artikel berhasil diperbarui!")
	return web.RedirectRoute("articles.index")
}

func (h *ArticleHandler) Destroy(r *web.Request) *web.Response {
	id, err := strconv.ParseInt(r.PathValue("article"), 10, 64)
	if err != nil || id <= 0 {
		return web.Abort(404)
	}

	if _, err := h.articleUsecase.FindByID(r, id); err != nil {
		return web.Fail(err)
	}

	if err := h.articleUsecase.Delete(r, id); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Artikel berhasil dihapus!")
	return web.RedirectRoute("articles.index")
}

func formToSaveArticleData(form ArticleFormInput, userID string, authorName string) sql.SaveArticleData {
	return sql.SaveArticleData{
		Title:      strings.TrimSpace(form.Title),
		Summary:    strings.TrimSpace(form.Summary),
		URL:        strings.TrimSpace(form.URL),
		CategoryID: form.CategoryID,
		AuthorName: strings.TrimSpace(authorName),
		Status:     strings.TrimSpace(form.Status),
		UserID:     &userID,
	}
}
