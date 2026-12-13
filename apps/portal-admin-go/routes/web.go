package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers"
	"app/middleware"
	"app/usecases"
)

func Web(route *routing.Router, cfg *config.Config) {
	authHandler := handlers.NewAuthHandler()
	dashboardHandler := handlers.NewDashboardHandler(usecases.DefaultDashboardUsecase())
	userHandler := handlers.NewUserHandler(usecases.DefaultUserUsecase())
	memberHandler := handlers.NewMemberHandler(usecases.DefaultMemberUsecase())
	eventHandler := handlers.NewEventHandler(usecases.DefaultEventUsecase())
	toolHandler := handlers.NewToolHandler(usecases.DefaultToolUsecase())
	toolCategoryHandler := handlers.NewToolCategoryHandler(usecases.DefaultToolCategoryUsecase())
	articleHandler := handlers.NewArticleHandler(usecases.DefaultArticleUsecase())
	articleCategoryHandler := handlers.NewArticleCategoryHandler(usecases.DefaultArticleCategoryUsecase())
	sidebarMenuHandler := handlers.NewSidebarMenuHandler(usecases.DefaultSidebarMenuUsecase())

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", authHandler.ShowLogin).Name("login")
		route.Post("/login", authHandler.Login)
		route.Get("/forgot-password", authHandler.ShowForgotPassword).Name("password.request")
		route.Post("/forgot-password", authHandler.SendResetLink).Name("password.email")
		route.Get("/reset-password/{token}", authHandler.ShowResetPassword).Name("password.reset")
		route.Post("/reset-password", authHandler.ResetPassword).Name("password.update")
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", authHandler.Logout).Name("logout")
		route.Get("/force-reset-password", authHandler.ShowForceResetPassword).Name("password.force-reset")
		route.Put("/force-reset-password", authHandler.ForceResetPassword)

		route.Middleware(middleware.RequirePasswordReset{}).Group(func(route *routing.Router) {
			route.Get("/", func(*web.Request) *web.Response {
				return web.RedirectRoute("dashboard")
			})
			route.Get("/change-password", authHandler.ShowChangePassword).Name("password.change")
			route.Put("/change-password", authHandler.ChangePassword)

			route.Middleware(middleware.SidebarAccess{}).Group(func(route *routing.Router) {
				route.Get("/dashboard", dashboardHandler.Show).Name("dashboard")

				route.Post("/users/{user}/reset-password", userHandler.ResetPassword).Name("users.reset-password")
				route.Resource("users", routing.Resource{
					Index:   userHandler.Index,
					Create:  userHandler.Create,
					Store:   userHandler.Store,
					Show:    userHandler.Show,
					Edit:    userHandler.Edit,
					Update:  userHandler.Update,
					Destroy: userHandler.Destroy,
				})

				route.Post("/members/{member}/toggle-mentor", memberHandler.ToggleMentor).Name("members.toggle-mentor")
				route.Resource("members", routing.Resource{
					Index:   memberHandler.Index,
					Show:    memberHandler.Show,
					Edit:    memberHandler.Edit,
					Update:  memberHandler.Update,
					Destroy: memberHandler.Destroy,
				})

				route.Resource("events", routing.Resource{
					Index:   eventHandler.Index,
					Create:  eventHandler.Create,
					Store:   eventHandler.Store,
					Show:    eventHandler.Show,
					Edit:    eventHandler.Edit,
					Update:  eventHandler.Update,
					Destroy: eventHandler.Destroy,
				})

				route.Resource("tools", routing.Resource{
					Index:   toolHandler.Index,
					Create:  toolHandler.Create,
					Store:   toolHandler.Store,
					Show:    toolHandler.Show,
					Edit:    toolHandler.Edit,
					Update:  toolHandler.Update,
					Destroy: toolHandler.Destroy,
				})

				route.Resource("tool-categories", routing.Resource{
					Index:   toolCategoryHandler.Index,
					Create:  toolCategoryHandler.Create,
					Store:   toolCategoryHandler.Store,
					Edit:    toolCategoryHandler.Edit,
					Update:  toolCategoryHandler.Update,
					Destroy: toolCategoryHandler.Destroy,
				})

				route.Resource("articles", routing.Resource{
					Index:   articleHandler.Index,
					Create:  articleHandler.Create,
					Store:   articleHandler.Store,
					Show:    articleHandler.Show,
					Edit:    articleHandler.Edit,
					Update:  articleHandler.Update,
					Destroy: articleHandler.Destroy,
				})

				route.Resource("article-categories", routing.Resource{
					Index:   articleCategoryHandler.Index,
					Create:  articleCategoryHandler.Create,
					Store:   articleCategoryHandler.Store,
					Edit:    articleCategoryHandler.Edit,
					Update:  articleCategoryHandler.Update,
					Destroy: articleCategoryHandler.Destroy,
				})

				route.Post("/sidebar-menus/reorder", sidebarMenuHandler.Reorder).Name("sidebar-menus.reorder")
				route.Post("/sidebar-menus/refresh-cache", sidebarMenuHandler.RefreshCache).Name("sidebar-menus.refresh-cache")
				route.Resource("sidebar-menus", routing.Resource{
					Index:   sidebarMenuHandler.Index,
					Create:  sidebarMenuHandler.Create,
					Store:   sidebarMenuHandler.Store,
					Edit:    sidebarMenuHandler.Edit,
					Update:  sidebarMenuHandler.Update,
					Destroy: sidebarMenuHandler.Destroy,
				})
			})
		})
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
