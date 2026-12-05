package usecases

import (
	"context"
	"strings"

	"go.laravel.com/pagination"

	"app/models"
	"app/repositories/sql"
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
	return u.repo.ListActiveForUser(ctx, user)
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
	return u.repo.Create(ctx, data)
}

func (u *SidebarMenuUsecase) Update(
	ctx context.Context,
	menu models.SidebarMenu,
	data sql.UpdateSidebarMenuData,
) (models.SidebarMenu, error) {
	return u.repo.Update(ctx, menu, data)
}

func (u *SidebarMenuUsecase) Reorder(ctx context.Context, orderedIDs []int64) error {
	return u.repo.Reorder(ctx, orderedIDs)
}

func (u *SidebarMenuUsecase) Delete(ctx context.Context, menu models.SidebarMenu, deletedBy *int64) error {
	return u.repo.Delete(ctx, menu, deletedBy)
}
