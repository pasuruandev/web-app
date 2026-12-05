package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var SidebarMenuGroup = factory.New(func(fake *factory.Faker) models.SidebarMenuGroup {
	word := fake.Unique().Word()
	return models.SidebarMenuGroup{
		Key:       word,
		Label:     word,
		Color:     "blue",
		SortOrder: 10,
	}
})
