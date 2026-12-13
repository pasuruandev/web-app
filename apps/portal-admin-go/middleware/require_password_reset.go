package middleware

import "go.laravel.com/web"

const SessionMustChangePasswordKey = "must_change_password"

func MustChangePassword(r *web.Request) bool {
	mustChange, _ := r.Session().Get(SessionMustChangePasswordKey).(bool)
	return mustChange
}

type RequirePasswordReset struct{}

func (m RequirePasswordReset) Handle(r *web.Request, next web.Next) *web.Response {
	if MustChangePassword(r) {
		return web.RedirectRoute("password.force-reset")
	}

	return next(r)
}
