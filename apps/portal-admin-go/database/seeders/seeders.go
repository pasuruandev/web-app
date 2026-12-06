package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
}

func database(ctx context.Context) error {
	_, err := factories.SidebarMenuGroup.Create(ctx, func(group *models.SidebarMenuGroup) {
		group.Key = "utama"
		group.Label = "Utama"
		group.Color = "blue"
		group.SortOrder = 10
	})
	if err != nil {
		return err
	}

	menus := []struct {
		Label     string
		RouteName string
		Icon      string
		SortOrder int
	}{
		{Label: "Dashboard", RouteName: "admin.dashboard", Icon: "_admin._layout.icons.sidebar.dashboard", SortOrder: 10},
		{Label: "Member", RouteName: "admin.members.index", Icon: "_admin._layout.icons.sidebar.user", SortOrder: 20},
		{Label: "Kelola Event", RouteName: "admin.events.index", Icon: "_admin._layout.icons.sidebar.event", SortOrder: 30},
		{Label: "Pengguna Aplikasi", RouteName: "admin.users.index", Icon: "_admin._layout.icons.sidebar.user", SortOrder: 40},
		{Label: "Manajemen Sidebar", RouteName: "admin.sidebar_menu.index", Icon: "_admin._layout.icons.sidebar.data_master", SortOrder: 50},
	}

	for _, item := range menus {
		routeName := item.RouteName
		icon := item.Icon
		menu, err := factories.SidebarMenu.Create(ctx, func(m *models.SidebarMenu) {
			m.Label = item.Label
			m.RouteName = &routeName
			m.Icon = &icon
			m.Group = "utama"
			m.SortOrder = item.SortOrder
			m.IsActive = true
		})
		if err != nil {
			return err
		}

		access := models.SidebarMenuAccess{
			SidebarMenuID: menu.ID,
			AccessType:    models.AccessTypeSuperAdmin,
		}
		if err := model.Create(ctx, &access); err != nil {
			return err
		}
	}

	accessType := models.AccessTypeSuperAdmin
	_, err = factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Admin User"
		user.Email = "admin@admin.com"
		user.RoleAccess = models.RoleSuperAdmin
		user.AccessType = &accessType
		user.IsActive = true
	})

	return err
}
