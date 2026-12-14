package middleware

import (
	"fmt"
	"net/http"
	"strings"

	"go.laravel.com/web"

	"app/models"
	"app/usecases"
)

type SidebarAccess struct {
	SidebarMenuUsecase *usecases.SidebarMenuUsecase
}

func (m SidebarAccess) Handle(r *web.Request, next web.Next) *web.Response {
	fmt.Printf("%#+v\n", r.URL)

	fmt.Println("XXXXX")
	user := models.CurrentUser(r)
	if user == nil {
		return web.Abort(http.StatusUnauthorized)
	}
	if !user.IsActive || !models.IsValidRoleAccess(user.RoleAccess) {
		return web.Abort(http.StatusForbidden)
	}
	if user.IsSuperAdmin() {
		return next(r)
	}

	sidebarUsecase := m.SidebarMenuUsecase
	if sidebarUsecase == nil {
		sidebarUsecase = usecases.DefaultSidebarMenuUsecase()
	}

	menus, err := sidebarUsecase.ListActiveForUser(r, user)
	if err != nil {
		return web.Fail(err)
	}

	if !hasSidebarAccess(menus, r.URL.Path) {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}

func hasSidebarAccess(menus []models.SidebarMenu, requestPath string) bool {
	normalizedPath := normalizeRoutePath(requestPath)
	if normalizedPath == "" {
		return false
	}

	for _, menu := range menus {
		if matchesMenuPath(menu, normalizedPath) {
			return true
		}
		if hasSidebarAccess(menu.Children, normalizedPath) {
			return true
		}
	}

	return false
}

func matchesMenuPath(menu models.SidebarMenu, normalizedPath string) bool {
	prefix := menu.ActivePrefix
	if prefix == "" && menu.Href != nil {
		prefix = *menu.Href
	}
	if prefix == "" || prefix == "#" {
		prefix = models.ResolveMenuHref(menu.Href, menu.RouteName)
	}

	normalizedPrefix := normalizeRoutePath(prefix)
	if normalizedPrefix == "" || normalizedPrefix == "#" || normalizedPrefix == "/" {
		return false
	}

	return normalizedPath == normalizedPrefix || strings.HasPrefix(normalizedPath, normalizedPrefix+"/")
}

func normalizeRoutePath(path string) string {
	trimmed := strings.TrimSpace(path)
	if trimmed == "" || trimmed == "#" {
		return trimmed
	}
	if trimmed != "/" {
		trimmed = strings.TrimRight(trimmed, "/")
	}
	return trimmed
}
