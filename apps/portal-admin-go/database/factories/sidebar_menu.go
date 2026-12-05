package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var SidebarMenu = factory.New(func(fake *factory.Faker) models.SidebarMenu {
	word := fake.Word()
	routeName := "admin." + word + ".index"
	icon := "circle"
	return models.SidebarMenu{
		Label:     word,
		RouteName: &routeName,
		Icon:      &icon,
		Group:     "utama",
		SortOrder: 0,
		IsActive:  true,
	}
})
