package handlers

import (
	"strings"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/repositories/sql"
	"app/usecases"
)

type SidebarMenuHandler struct {
	sidebarMenuUsecase *usecases.SidebarMenuUsecase
}

func NewSidebarMenuHandler(sidebarMenuUsecase *usecases.SidebarMenuUsecase) *SidebarMenuHandler {
	return &SidebarMenuHandler{sidebarMenuUsecase: sidebarMenuUsecase}
}

type SidebarMenuFilters struct {
	Search string `json:"search"`
}

type StoreSidebarMenu struct {
	ParentID    *int64  `json:"parent_id"`
	Label       string  `json:"label"`
	RouteName   *string `json:"route_name"`
	Href        *string `json:"href"`
	Icon        *string `json:"icon"`
	Group       string  `json:"group"`
	SortOrder   int     `json:"sort_order"`
	IsActive    bool    `json:"is_active"`
	AccessTypes []int   `json:"access_types"`
}

func (f *StoreSidebarMenu) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Label, rule.Required, rule.Max(255)),
		rule.Field(&f.RouteName, rule.Max(255)),
		rule.Field(&f.Href, rule.Max(255)),
		rule.Field(&f.Icon, rule.Max(255)),
		rule.Field(&f.Group, rule.Required, rule.Max(50)),
		rule.Field(&f.SortOrder, rule.Min(0)),
	)
}

type UpdateSidebarMenu struct {
	ParentID    *int64  `json:"parent_id"`
	Label       string  `json:"label"`
	RouteName   *string `json:"route_name"`
	Href        *string `json:"href"`
	Icon        *string `json:"icon"`
	Group       string  `json:"group"`
	SortOrder   int     `json:"sort_order"`
	IsActive    bool    `json:"is_active"`
	AccessTypes []int   `json:"access_types"`
}

func (f *UpdateSidebarMenu) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Label, rule.Required, rule.Max(255)),
		rule.Field(&f.RouteName, rule.Max(255)),
		rule.Field(&f.Href, rule.Max(255)),
		rule.Field(&f.Icon, rule.Max(255)),
		rule.Field(&f.Group, rule.Required, rule.Max(50)),
		rule.Field(&f.SortOrder, rule.Min(0)),
	)
}

type ReorderSidebarMenus struct {
	OrderedIDs []int64 `json:"ordered_ids"`
}

func (f *ReorderSidebarMenus) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.OrderedIDs, rule.Required),
	)
}

func (h *SidebarMenuHandler) Index(r *web.Request) *web.Response {
	filters, err := r.Query[SidebarMenuFilters]()
	if err != nil {
		return web.Fail(err)
	}

	search := strings.TrimSpace(filters.Search)
	menus, err := h.sidebarMenuUsecase.ListAll(r, search)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("SidebarMenus/Index", inertia.Props{
		"menus":       menus,
		"accessTypes": models.AccessTypeOptions(),
		"filters": map[string]string{
			"search": search,
		},
	})
}

func (h *SidebarMenuHandler) Create(r *web.Request) *web.Response {
	parentOptions, err := h.sidebarMenuUsecase.ListParentOptions(r, nil)
	if err != nil {
		return web.Fail(err)
	}

	groups, err := h.sidebarMenuUsecase.ListGroups(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("SidebarMenus/Create", inertia.Props{
		"parentOptions": parentOptions,
		"groups":        groups,
		"accessTypes":   models.AccessTypeOptions(),
	})
}

func (h *SidebarMenuHandler) Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreSidebarMenu]()
	if err != nil {
		return web.Fail(err)
	}

	var createdBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		createdBy = &actor.ID
	}

	_, err = h.sidebarMenuUsecase.Create(r, sql.CreateSidebarMenuData{
		ParentID:    form.ParentID,
		Label:       strings.TrimSpace(form.Label),
		RouteName:   trimOptionalString(form.RouteName),
		Href:        trimOptionalString(form.Href),
		Icon:        trimOptionalString(form.Icon),
		Group:       strings.TrimSpace(form.Group),
		SortOrder:   form.SortOrder,
		IsActive:    form.IsActive,
		AccessTypes: form.AccessTypes,
		CreatedBy:   createdBy,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Sidebar menu created successfully!")

	return web.RedirectRoute("sidebar-menus.index")
}

func (h *SidebarMenuHandler) Edit(r *web.Request) *web.Response {
	menu, err := model.FromRoute[models.SidebarMenu](r, "sidebar_menu")
	if err != nil {
		return web.Fail(err)
	}

	loadedMenu, err := h.sidebarMenuUsecase.FindWithRelations(r, menu.ID)
	if err != nil {
		return web.Fail(err)
	}

	parentOptions, err := h.sidebarMenuUsecase.ListParentOptions(r, &menu.ID)
	if err != nil {
		return web.Fail(err)
	}

	groups, err := h.sidebarMenuUsecase.ListGroups(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("SidebarMenus/Edit", inertia.Props{
		"menu":          loadedMenu,
		"parentOptions": parentOptions,
		"groups":        groups,
		"accessTypes":   models.AccessTypeOptions(),
	})
}

func (h *SidebarMenuHandler) Update(r *web.Request) *web.Response {
	menu, err := model.FromRoute[models.SidebarMenu](r, "sidebar_menu")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateSidebarMenu]()
	if err != nil {
		return web.Fail(err)
	}

	parentID := form.ParentID
	if parentID != nil && *parentID == menu.ID {
		parentID = nil
	}

	var updatedBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		updatedBy = &actor.ID
	}

	_, err = h.sidebarMenuUsecase.Update(r, menu, sql.UpdateSidebarMenuData{
		ParentID:    parentID,
		Label:       strings.TrimSpace(form.Label),
		RouteName:   trimOptionalString(form.RouteName),
		Href:        trimOptionalString(form.Href),
		Icon:        trimOptionalString(form.Icon),
		Group:       strings.TrimSpace(form.Group),
		SortOrder:   form.SortOrder,
		IsActive:    form.IsActive,
		AccessTypes: form.AccessTypes,
		UpdatedBy:   updatedBy,
	})
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Sidebar menu updated successfully!")

	return web.RedirectRoute("sidebar-menus.index")
}

func (h *SidebarMenuHandler) Reorder(r *web.Request) *web.Response {
	form, err := r.Validate[ReorderSidebarMenus]()
	if err != nil {
		return web.Fail(err)
	}

	if err := h.sidebarMenuUsecase.Reorder(r, form.OrderedIDs); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Sidebar menu order updated.")

	return web.RedirectRoute("sidebar-menus.index")
}

func (h *SidebarMenuHandler) RefreshCache(r *web.Request) *web.Response {
	if err := h.sidebarMenuUsecase.RefreshCache(r); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Sidebar menu cache refreshed.")

	return web.RedirectRoute("sidebar-menus.index")
}

func (h *SidebarMenuHandler) Destroy(r *web.Request) *web.Response {
	menu, err := model.FromRoute[models.SidebarMenu](r, "sidebar_menu")
	if err != nil {
		return web.Fail(err)
	}

	var deletedBy *int64
	if actor := models.CurrentUser(r); actor != nil {
		deletedBy = &actor.ID
	}

	if err := h.sidebarMenuUsecase.Delete(r, menu, deletedBy); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Sidebar menu deleted successfully.")

	return web.RedirectRoute("sidebar-menus.index")
}

func trimOptionalString(value *string) *string {
	if value == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*value)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}
