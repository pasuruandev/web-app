package feature_test

import (
	"testing"

	"go.laravel.com/factory"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
	"app/usecases"
)

func TestSidebarAccessMiddlewareAllowsAndBlocksByRoleAccess(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	client.Create(factories.SidebarMenuGroup.State(func(_ *factory.Faker, g *models.SidebarMenuGroup) {
		g.Key = "utama"
		g.Label = "Utama"
		g.SortOrder = 10
	}))

	dashboardMenu := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, m *models.SidebarMenu) {
		routeName := "admin.dashboard"
		m.Label = "Dashboard"
		m.RouteName = &routeName
		m.Group = "utama"
		m.SortOrder = 10
		m.IsActive = true
	}))

	masterParent := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, m *models.SidebarMenu) {
		m.Label = "Master Tools"
		m.RouteName = nil
		m.Group = "utama"
		m.SortOrder = 20
		m.IsActive = true
	}))

	eventsMenu := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, m *models.SidebarMenu) {
		routeName := "admin.events.index"
		m.ParentID = &masterParent.ID
		m.Label = "Events"
		m.RouteName = &routeName
		m.Group = "utama"
		m.SortOrder = 21
		m.IsActive = true
	}))

	toolsMenu := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, m *models.SidebarMenu) {
		routeName := "admin.tools.index"
		m.ParentID = &masterParent.ID
		m.Label = "Tools"
		m.RouteName = &routeName
		m.Group = "utama"
		m.SortOrder = 22
		m.IsActive = true
	}))

	inactiveUsersMenu := client.Create(factories.SidebarMenu.State(func(_ *factory.Faker, m *models.SidebarMenu) {
		routeName := "admin.users.index"
		m.Label = "Users"
		m.RouteName = &routeName
		m.Group = "utama"
		m.SortOrder = 30
		m.IsActive = false
	}))

	for _, menuID := range []int64{dashboardMenu.ID, masterParent.ID, eventsMenu.ID, toolsMenu.ID, inactiveUsersMenu.ID} {
		if err := model.Create(ctx, &models.SidebarMenuAccess{
			SidebarMenuID: menuID,
			AccessType:    models.RoleEventDivision,
		}); err != nil {
			t.Fatalf("create sidebar menu access for menu %d: %v", menuID, err)
		}
	}

	eventDivision := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.RoleAccess = models.RoleEventDivision
		u.IsActive = true
	}))

	client.ActingAs(&eventDivision).Get("/dashboard").AssertOK()
	client.ActingAs(&eventDivision).Get("/events").AssertOK()
	client.ActingAs(&eventDivision).Get("/events/create").AssertOK()

	// Prefix boundary: /tools access must not grant /tool-categories.
	client.ActingAs(&eventDivision).Get("/tool-categories").AssertForbidden()
	// Unassigned menu route must be forbidden.
	client.ActingAs(&eventDivision).Get("/members").AssertForbidden()
	// Inactive menu must not grant access.
	client.ActingAs(&eventDivision).Get("/users").AssertForbidden()

	// Account routes remain accessible to authenticated users.
	client.ActingAs(&eventDivision).Get("/change-password").AssertOK()

	// Publication Division without any sidebar menu access is blocked from resource routes.
	publicationDivision := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.RoleAccess = models.RolePublicationDivision
		u.IsActive = true
	}))
	client.ActingAs(&publicationDivision).Get("/dashboard").AssertForbidden()
	client.ActingAs(&publicationDivision).Get("/events").AssertForbidden()
	client.ActingAs(&publicationDivision).Get("/change-password").AssertOK()

	// Unknown role_access not in RoleAccessList is forbidden.
	unknownRoleUser := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.RoleAccess = 99
		u.IsActive = true
	}))
	client.ActingAs(&unknownRoleUser).Get("/dashboard").AssertForbidden()

	// Inactive user is forbidden even if super admin.
	inactiveSuperAdmin := client.Create(factories.User.State(func(_ *factory.Faker, u *models.User) {
		u.RoleAccess = models.RoleSuperAdmin
		u.IsActive = false
	}))
	client.ActingAs(&inactiveSuperAdmin).Get("/dashboard").AssertForbidden()

	// Revoking access and refreshing cache blocks previously allowed route.
	if _, err := model.Query[models.SidebarMenuAccess]().
		Where("sidebar_menu_id", "=", eventsMenu.ID).
		Delete(ctx); err != nil {
		t.Fatalf("delete events menu access: %v", err)
	}
	if err := usecases.DefaultSidebarMenuUsecase().RefreshCache(ctx); err != nil {
		t.Fatalf("refresh sidebar cache: %v", err)
	}
	client.ActingAs(&eventDivision).Get("/events").AssertForbidden()
}
