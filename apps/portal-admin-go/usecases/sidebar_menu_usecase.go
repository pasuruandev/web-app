package usecases

import (
	"context"
	"fmt"
	"strings"
	"time"

	"go.laravel.com/cache"
	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
)

const (
	sidebarMenuVersionCacheKey = "sidebar_menus:version"
	sidebarMenuCacheForever    = 10 * 365 * 24 * time.Hour
)

type SidebarMenuUsecase struct {
	repo sql.SidebarMenuRepository
}

func NewSidebarMenuUsecase(repo sql.SidebarMenuRepository) *SidebarMenuUsecase {
	return &SidebarMenuUsecase{repo: repo}
}

func DefaultSidebarMenuUsecase() *SidebarMenuUsecase {
	return NewSidebarMenuUsecase(sql.NewSidebarMenuRepository())
}

func (u *SidebarMenuUsecase) List(
	ctx context.Context,
	search string,
	page pagination.Page,
) (*pagination.Paginator[models.SidebarMenu], error) {
	return u.repo.Paginate(ctx, strings.TrimSpace(search), page)
}

func (u *SidebarMenuUsecase) ListAll(ctx context.Context, search string) ([]models.SidebarMenu, error) {
	return u.repo.ListAll(ctx, strings.TrimSpace(search))
}

func (u *SidebarMenuUsecase) ListActiveForUser(ctx context.Context, user *models.User) ([]models.SidebarMenu, error) {
	if user == nil || user.AccessType == nil {
		return []models.SidebarMenu{}, nil
	}

	key, err := u.activeMenuCacheKey(ctx, *user.AccessType)
	if err != nil {
		return u.repo.ListActiveForUser(ctx, user)
	}

	return cache.Remember(ctx, key, sidebarMenuCacheForever, func(ctx context.Context) ([]models.SidebarMenu, error) {
		return u.repo.ListActiveForUser(ctx, user)
	})
}

func (u *SidebarMenuUsecase) ListParentOptions(ctx context.Context, excludeID *int64) ([]models.SidebarMenu, error) {
	return u.repo.ListParentOptions(ctx, excludeID)
}

func (u *SidebarMenuUsecase) ListGroups(ctx context.Context) ([]models.SidebarMenuGroup, error) {
	return u.repo.ListGroups(ctx)
}

func (u *SidebarMenuUsecase) FindWithRelations(ctx context.Context, id int64) (models.SidebarMenu, error) {
	return u.repo.FindWithRelations(ctx, id)
}

func (u *SidebarMenuUsecase) Create(ctx context.Context, data sql.CreateSidebarMenuData) (models.SidebarMenu, error) {
	menu, err := u.repo.Create(ctx, data)
	if err != nil {
		return models.SidebarMenu{}, err
	}

	u.invalidateActiveMenuCache(ctx)
	return menu, nil
}

func (u *SidebarMenuUsecase) Update(
	ctx context.Context,
	menu models.SidebarMenu,
	data sql.UpdateSidebarMenuData,
) (models.SidebarMenu, error) {
	updated, err := u.repo.Update(ctx, menu, data)
	if err != nil {
		return models.SidebarMenu{}, err
	}

	u.invalidateActiveMenuCache(ctx)
	return updated, nil
}

func (u *SidebarMenuUsecase) Reorder(ctx context.Context, orderedIDs []int64) error {
	if err := u.repo.Reorder(ctx, orderedIDs); err != nil {
		return err
	}

	u.invalidateActiveMenuCache(ctx)
	return nil
}

func (u *SidebarMenuUsecase) Delete(ctx context.Context, menu models.SidebarMenu, deletedBy *int64) error {
	if err := u.repo.Delete(ctx, menu, deletedBy); err != nil {
		return err
	}

	u.invalidateActiveMenuCache(ctx)
	return nil
}

func (u *SidebarMenuUsecase) RefreshCache(ctx context.Context) error {
	_, err := cache.IncrementOrAdd(ctx, sidebarMenuVersionCacheKey, 1, sidebarMenuCacheForever)
	return err
}

func (u *SidebarMenuUsecase) activeMenuCacheKey(ctx context.Context, accessType int) (string, error) {
	version, ok, err := cache.Get[int64](ctx, sidebarMenuVersionCacheKey)
	if err != nil {
		return "", err
	}
	if !ok {
		version, err = cache.IncrementOrAdd(ctx, sidebarMenuVersionCacheKey, 1, sidebarMenuCacheForever)
		if err != nil {
			return "", err
		}
	}

	return fmt.Sprintf("sidebar_menus:active:v%d:access_type:%d", version, accessType), nil
}

func (u *SidebarMenuUsecase) invalidateActiveMenuCache(ctx context.Context) {
	_ = u.RefreshCache(ctx)
}
