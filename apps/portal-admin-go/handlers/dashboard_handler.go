package handlers

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/models"
	"app/usecases"
)

type DashboardHandler struct {
	dashboardUsecase *usecases.DashboardUsecase
}

func NewDashboardHandler(dashboardUsecase *usecases.DashboardUsecase) *DashboardHandler {
	return &DashboardHandler{dashboardUsecase: dashboardUsecase}
}

func (h *DashboardHandler) Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	if user == nil || !user.IsSuperAdmin() {
		return inertia.Render("Dashboard", inertia.Props{
			"isSuperAdmin": false,
		})
	}

	data, err := h.dashboardUsecase.GetDashboardData(r)
	if err != nil {
		return web.Fail(err)
	}

	for i := range data.RecentMembers {
		data.RecentMembers[i].Image = resolveStorageDisplayURL(r, data.RecentMembers[i].Image, "avatars")
	}
	for i := range data.UpcomingEvents {
		data.UpcomingEvents[i].BannerURL = resolveStorageDisplayURL(r, data.UpcomingEvents[i].BannerURL, "events")
	}
	for i := range data.RecentEvents {
		data.RecentEvents[i].BannerURL = resolveStorageDisplayURL(r, data.RecentEvents[i].BannerURL, "events")
	}

	return inertia.Render("Dashboard", inertia.Props{
		"isSuperAdmin":    true,
		"kpi":             data.KPI,
		"memberGrowth":    data.MemberGrowth,
		"eventCategories": data.EventCategory,
		"topRegencies":    data.TopRegencies,
		"topOccupations":  data.TopOccupations,
		"upcomingEvents":  data.UpcomingEvents,
		"recentEvents":    data.RecentEvents,
		"recentMembers":   data.RecentMembers,
		"generatedAt":     data.GeneratedAt,
	})
}
