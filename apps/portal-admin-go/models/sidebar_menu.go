package models

import (
	"strings"
	"time"
)

type SidebarMenu struct {
	ID        int64      `json:"id"`
	ParentID  *int64     `json:"parent_id"`
	Label     string     `json:"label"`
	RouteName *string    `json:"route_name"`
	Icon      *string    `json:"icon"`
	Group     string     `json:"group"`
	SortOrder int        `json:"sort_order" db:",default"`
	IsActive  bool       `json:"is_active"`
	CreatedBy *int64     `json:"created_by"`
	UpdatedBy *int64     `json:"updated_by"`
	DeletedBy *int64     `json:"deleted_by"`
	CreatedAt *time.Time `json:"created_at"`
	UpdatedAt *time.Time `json:"updated_at"`
	DeletedAt *time.Time `json:"deleted_at"`

	Href         *string `json:"href"`
	ActivePrefix string  `json:"active_prefix" db:"-"`

	Parent   *SidebarMenu        `json:"parent,omitzero" model:"belongs_to,foreign_key=parent_id"`
	Children []SidebarMenu       `json:"children,omitzero" model:"has_many,foreign_key=parent_id"`
	Accesses []SidebarMenuAccess `json:"accesses,omitzero" model:"has_many,foreign_key=sidebar_menu_id"`
}

func ResolveRouteHref(routeName *string) string {
	if routeName == nil {
		return "#"
	}
	name := strings.TrimSpace(*routeName)
	if name == "" || name == "#" {
		return "#"
	}
	if strings.HasPrefix(name, "/") {
		return name
	}

	switch name {
	case "admin.dashboard", "dashboard":
		return "/dashboard"
	case "admin.users.index", "users.index":
		return "/users"
	case "admin.sidebar_menu.index", "admin.sidebar-menus.index", "sidebar-menus.index":
		return "/sidebar-menus"
	case "admin.members.index", "members.index":
		return "/members"
	case "admin.events.index", "events.index":
		return "/events"
	case "admin.tools.index", "tools.index":
		return "/tools"
	case "admin.tool_categories.index", "admin.tool-categories.index", "tool-categories.index":
		return "/tool-categories"
	case "admin.articles.index", "articles.index":
		return "/articles"
	case "admin.article_categories.index", "admin.article-categories.index", "article-categories.index":
		return "/article-categories"
	default:
		trimmed := strings.TrimPrefix(name, "admin.")
		trimmed = strings.TrimSuffix(trimmed, ".index")
		trimmed = strings.ReplaceAll(trimmed, "_", "-")
		trimmed = strings.ReplaceAll(trimmed, ".", "/")
		if trimmed == "" {
			return "#"
		}
		return "/" + trimmed
	}
}

func ResolveMenuHref(href *string, routeName *string) string {
	if href != nil {
		trimmed := strings.TrimSpace(*href)
		if trimmed != "" {
			return trimmed
		}
	}
	return ResolveRouteHref(routeName)
}

func (m *SidebarMenu) PopulateHref() {
	resolved := ResolveMenuHref(m.Href, m.RouteName)
	m.Href = &resolved
	if resolved != "#" {
		m.ActivePrefix = resolved
	} else {
		m.ActivePrefix = ""
	}
	if m.Parent != nil {
		m.Parent.PopulateHref()
	}
	for i := range m.Children {
		m.Children[i].PopulateHref()
	}
}
