package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/cache"
	"go.laravel.com/factory"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/repositories/sql"
	"app/tests"
	"app/usecases"
)

func TestSidebarMenuRelationshipsAndAccessFiltering(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	client.Create(factories.SidebarMenuGroup.State(func(_ *factory.Faker, g *models.SidebarMenuGroup) {
		g.Key = "utama"
		g.Label = "Utama"
		g.SortOrder = 10
	}))

	parentMenu := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, menu *models.SidebarMenu) {
		routeName := "admin.dashboard"
		icon := "_admin._layout.icons.sidebar.dashboard"
		menu.Label = "Dashboard"
		menu.RouteName = &routeName
		menu.Icon = &icon
		menu.Group = "utama"
		menu.SortOrder = 10
	}))

	childMenu := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, menu *models.SidebarMenu) {
		routeName := "admin.sidebar_menu.index"
		icon := "_admin._layout.icons.sidebar.data_master"
		menu.ParentID = &parentMenu.ID
		menu.Label = "Manajemen Sidebar"
		menu.RouteName = &routeName
		menu.Icon = &icon
		menu.Group = "utama"
		menu.SortOrder = 20
	}))

	if err := model.Create(ctx, &models.SidebarMenuAccess{
		SidebarMenuID: parentMenu.ID,
		AccessType:    models.AccessTypeSuperAdmin,
	}); err != nil {
		t.Fatalf("create access for parent menu: %v", err)
	}
	if err := model.Create(ctx, &models.SidebarMenuAccess{
		SidebarMenuID: childMenu.ID,
		AccessType:    models.AccessTypeSuperAdmin,
	}); err != nil {
		t.Fatalf("create access for child menu: %v", err)
	}

	loadedParent, err := model.Query[models.SidebarMenu]().
		With("children", "accesses").
		Where("id", "=", parentMenu.ID).
		First(ctx)
	if err != nil {
		t.Fatalf("load parent menu: %v", err)
	}
	if len(loadedParent.Children) != 1 || loadedParent.Children[0].ID != childMenu.ID {
		t.Fatalf("expected 1 child menu, got %#v", loadedParent.Children)
	}
	if len(loadedParent.Accesses) != 1 || loadedParent.Accesses[0].AccessType != models.AccessTypeSuperAdmin {
		t.Fatalf("expected 1 access_type=1, got %#v", loadedParent.Accesses)
	}

	superAdmin := client.Create(factories.User)
	repo := sql.NewSidebarMenuRepository()
	activeMenus, err := repo.ListActiveForUser(ctx, &superAdmin)
	if err != nil {
		t.Fatalf("list active menus for user: %v", err)
	}
	if len(activeMenus) != 1 || activeMenus[0].Href == nil || *activeMenus[0].Href != "/dashboard" {
		t.Fatalf("expected 1 parent menu with href '/dashboard', got %#v", activeMenus)
	}
	if len(activeMenus[0].Children) != 1 || activeMenus[0].Children[0].Href == nil || *activeMenus[0].Children[0].Href != "/sidebar-menus" {
		t.Fatalf("expected 1 child menu with href '/sidebar-menus', got %#v", activeMenus[0].Children)
	}

	userWithoutAccess := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.RoleAccess = models.RoleUser
	}))
	noMenus, err := repo.ListActiveForUser(ctx, &userWithoutAccess)
	if err != nil {
		t.Fatalf("list active menus for user without menu access: %v", err)
	}
	if len(noMenus) != 0 {
		t.Fatalf("expected 0 menus for user without menu access, got %d", len(noMenus))
	}
}

func TestSidebarMenusCRUD(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()
	actor := client.Create(factories.User)

	client.Create(factories.SidebarMenuGroup.State(func(_ *factory.Faker, g *models.SidebarMenuGroup) {
		g.Key = "utama"
		g.Label = "Utama"
		g.SortOrder = 10
	}))

	client.ActingAs(&actor).Get("/sidebar-menus").
		AssertOK().
		AssertInertia("SidebarMenus/Index")

	client.ActingAs(&actor).Get("/sidebar-menus/create").
		AssertOK().
		AssertInertia("SidebarMenus/Create")

	client.ActingAs(&actor).PostJSON("/sidebar-menus", map[string]any{
		"label": "",
		"group": "",
	}).AssertInvalid("label", "group")

	client.ActingAs(&actor).PostJSON("/sidebar-menus", map[string]any{
		"label":        "Pengguna Aplikasi",
		"route_name":   "admin.users.index",
		"icon":         "_admin._layout.icons.sidebar.user",
		"group":        "utama",
		"sort_order":   40,
		"is_active":    true,
		"access_types": []int{models.AccessTypeSuperAdmin},
	}).AssertRedirect("/sidebar-menus")

	created, err := model.Query[models.SidebarMenu]().
		With("accesses").
		Where("route_name", "=", "admin.users.index").
		First(ctx)
	if err != nil {
		t.Fatalf("find created sidebar menu: %v", err)
	}
	if created.Label != "Pengguna Aplikasi" || len(created.Accesses) != 1 {
		t.Fatalf("unexpected created menu: %#v", created)
	}

	editURL := fmt.Sprintf("/sidebar-menus/%d/edit", created.ID)
	client.ActingAs(&actor).Get(editURL).
		AssertOK().
		AssertInertia("SidebarMenus/Edit")

	client.ActingAs(&actor).Get("/sidebar-menus").
		AssertOK().
		AssertInertia("SidebarMenus/Index").
		AssertProp("menus.0.href", "/users").
		AssertProp("sidebarMenus.0.href", "/users")

	updateURL := fmt.Sprintf("/sidebar-menus/%d", created.ID)
	client.ActingAs(&actor).PutJSON(updateURL, map[string]any{
		"label":        "Manajemen Sidebar",
		"route_name":   "admin.sidebar_menu.index",
		"href":         "/custom-sidebar-path",
		"icon":         "_admin._layout.icons.sidebar.data_master",
		"group":        "utama",
		"sort_order":   50,
		"is_active":    true,
		"access_types": []int{},
	}).AssertRedirect("/sidebar-menus")

	updated, err := model.Query[models.SidebarMenu]().
		With("accesses").
		Where("id", "=", created.ID).
		First(ctx)
	if err != nil {
		t.Fatalf("find updated sidebar menu: %v", err)
	}
	if updated.Label != "Manajemen Sidebar" || updated.RouteName == nil || *updated.RouteName != "admin.sidebar_menu.index" || updated.Href == nil || *updated.Href != "/custom-sidebar-path" || len(updated.Accesses) != 0 {
		t.Fatalf("unexpected updated menu: %#v", updated)
	}

	client.ActingAs(&actor).Get("/sidebar-menus").
		AssertOK().
		AssertInertia("SidebarMenus/Index").
		AssertProp("menus.0.href", "/custom-sidebar-path")

	client.ActingAs(&actor).Delete(updateURL).
		AssertRedirect("/sidebar-menus")

	count, err := model.Query[models.SidebarMenu]().WhereNull("deleted_at").Count(ctx)
	if err != nil {
		t.Fatalf("count active sidebar menus: %v", err)
	}
	if count != 0 {
		t.Fatalf("expected 0 active sidebar menus after delete, got %d", count)
	}
}

func TestSidebarMenusReorder(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()
	actor := client.Create(factories.User)

	first := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, menu *models.SidebarMenu) {
		menu.Label = "First"
		menu.SortOrder = 10
	}))
	second := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, menu *models.SidebarMenu) {
		menu.Label = "Second"
		menu.SortOrder = 20
	}))

	client.ActingAs(&actor).PostJSON("/sidebar-menus/reorder", map[string]any{
		"ordered_ids": []int64{second.ID, first.ID},
	}).AssertRedirect("/sidebar-menus")

	reloadedFirst, err := model.Query[models.SidebarMenu]().Where("id", "=", first.ID).First(ctx)
	if err != nil {
		t.Fatalf("reload first menu: %v", err)
	}
	reloadedSecond, err := model.Query[models.SidebarMenu]().Where("id", "=", second.ID).First(ctx)
	if err != nil {
		t.Fatalf("reload second menu: %v", err)
	}

	if reloadedSecond.SortOrder != 10 || reloadedFirst.SortOrder != 20 {
		t.Fatalf("expected second=10 and first=20, got second=%d first=%d", reloadedSecond.SortOrder, reloadedFirst.SortOrder)
	}
}

func TestSidebarMenusCacheAndInvalidation(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()
	actor := client.Create(factories.User)

	client.Create(factories.SidebarMenuGroup.State(func(_ *factory.Faker, g *models.SidebarMenuGroup) {
		g.Key = "utama"
		g.Label = "Utama"
		g.SortOrder = 10
	}))

	uc := usecases.DefaultSidebarMenuUsecase()
	created, err := uc.Create(ctx, sql.CreateSidebarMenuData{
		Label:       "Dashboard",
		Group:       "utama",
		SortOrder:   10,
		IsActive:    true,
		AccessTypes: []int{models.AccessTypeSuperAdmin},
	})
	if err != nil {
		t.Fatalf("create initial sidebar menu: %v", err)
	}

	menus, err := uc.ListActiveForUser(ctx, &actor)
	if err != nil {
		t.Fatalf("list active menus (populate cache): %v", err)
	}
	if len(menus) != 1 || menus[0].Label != "Dashboard" {
		t.Fatalf("expected cached menu 'Dashboard', got %#v", menus)
	}

	cached, err := cache.Has(ctx, fmt.Sprintf("sidebar_menus:active:v1:access_type:%d", models.AccessTypeSuperAdmin))
	if err != nil || !cached {
		t.Fatalf("expected sidebar menu to be cached (cached=%v, err=%v)", cached, err)
	}

	// Bypass usecase to confirm subsequent reads come from cache rather than DB.
	if _, err := model.Query[models.SidebarMenu]().Where("id", "=", created.ID).Update(ctx, map[string]any{
		"label": "Updated Directly In DB",
	}); err != nil {
		t.Fatalf("direct db update: %v", err)
	}

	cachedMenus, err := uc.ListActiveForUser(ctx, &actor)
	if err != nil {
		t.Fatalf("list active menus (from cache): %v", err)
	}
	if len(cachedMenus) != 1 || cachedMenus[0].Label != "Dashboard" {
		t.Fatalf("expected stale cached label 'Dashboard', got %#v", cachedMenus)
	}

	// Updating through the handler/usecase must invalidate the cache.
	client.ActingAs(&actor).PutJSON(fmt.Sprintf("/sidebar-menus/%d", created.ID), map[string]any{
		"label":        "Dashboard Baru",
		"route_name":   "admin.dashboard",
		"icon":         "_admin._layout.icons.sidebar.dashboard",
		"group":        "utama",
		"sort_order":   10,
		"is_active":    true,
		"access_types": []int{models.AccessTypeSuperAdmin},
	}).AssertRedirect("/sidebar-menus")

	client.ActingAs(&actor).Get("/sidebar-menus").
		AssertOK().
		AssertProp("sidebarMenus.0.label", "Dashboard Baru")

	// Direct DB change remains hidden behind cache until manual refresh endpoint is called.
	if _, err := model.Query[models.SidebarMenu]().Where("id", "=", created.ID).Update(ctx, map[string]any{
		"label": "Dashboard Manual Refresh",
	}); err != nil {
		t.Fatalf("direct db update before refresh: %v", err)
	}

	client.ActingAs(&actor).Get("/sidebar-menus").
		AssertOK().
		AssertProp("sidebarMenus.0.label", "Dashboard Baru")

	client.ActingAs(&actor).PostJSON("/sidebar-menus/refresh-cache", map[string]any{}).
		AssertRedirect("/sidebar-menus")

	client.ActingAs(&actor).Get("/sidebar-menus").
		AssertOK().
		AssertProp("sidebarMenus.0.label", "Dashboard Manual Refresh")
}
