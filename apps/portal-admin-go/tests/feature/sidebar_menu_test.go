package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/factory"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/repositories/sql"
	"app/tests"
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
	if len(activeMenus) != 1 || activeMenus[0].Href != "/dashboard" {
		t.Fatalf("expected 1 parent menu with href '/dashboard', got %#v", activeMenus)
	}
	if len(activeMenus[0].Children) != 1 || activeMenus[0].Children[0].Href != "/sidebar-menus" {
		t.Fatalf("expected 1 child menu with href '/sidebar-menus', got %#v", activeMenus[0].Children)
	}

	userWithoutAccess := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.AccessType = nil
	}))
	noMenus, err := repo.ListActiveForUser(ctx, &userWithoutAccess)
	if err != nil {
		t.Fatalf("list active menus for user without access_type: %v", err)
	}
	if len(noMenus) != 0 {
		t.Fatalf("expected 0 menus for user without access_type, got %d", len(noMenus))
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
	if updated.Label != "Manajemen Sidebar" || updated.RouteName == nil || *updated.RouteName != "admin.sidebar_menu.index" || len(updated.Accesses) != 0 {
		t.Fatalf("unexpected updated menu: %#v", updated)
	}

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
