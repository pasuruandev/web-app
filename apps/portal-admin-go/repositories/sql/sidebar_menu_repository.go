package sql

import (
	"cmp"
	"context"
	"slices"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/pagination"

	"app/models"
)

type CreateSidebarMenuData struct {
	ParentID    *int64
	Label       string
	RouteName   *string
	Href        *string
	Icon        *string
	Group       string
	SortOrder   int
	IsActive    bool
	AccessTypes []int
	CreatedBy   *int64
}

type UpdateSidebarMenuData struct {
	ParentID    *int64
	Label       string
	RouteName   *string
	Href        *string
	Icon        *string
	Group       string
	SortOrder   int
	IsActive    bool
	AccessTypes []int
	UpdatedBy   *int64
}

type SidebarMenuRepository interface {
	Paginate(ctx context.Context, search string, page pagination.Page) (*pagination.Paginator[models.SidebarMenu], error)
	ListAll(ctx context.Context, search string) ([]models.SidebarMenu, error)
	ListActiveForUser(ctx context.Context, user *models.User) ([]models.SidebarMenu, error)
	ListParentOptions(ctx context.Context, excludeID *int64) ([]models.SidebarMenu, error)
	ListGroups(ctx context.Context) ([]models.SidebarMenuGroup, error)
	FindWithRelations(ctx context.Context, id int64) (models.SidebarMenu, error)
	Create(ctx context.Context, data CreateSidebarMenuData) (models.SidebarMenu, error)
	Update(ctx context.Context, menu models.SidebarMenu, data UpdateSidebarMenuData) (models.SidebarMenu, error)
	Reorder(ctx context.Context, orderedIDs []int64) error
	Delete(ctx context.Context, menu models.SidebarMenu, deletedBy *int64) error
}

type SQLSidebarMenuRepository struct{}

func NewSidebarMenuRepository() SidebarMenuRepository {
	return SQLSidebarMenuRepository{}
}

func (SQLSidebarMenuRepository) Paginate(
	ctx context.Context,
	search string,
	page pagination.Page,
) (*pagination.Paginator[models.SidebarMenu], error) {
	query := model.Query[models.SidebarMenu]().
		With("parent", "accesses").
		WhereNull("deleted_at")

	if search != "" {
		pattern := "%" + search + "%"
		query = query.WhereGroup(func(q *model.Builder[models.SidebarMenu]) *model.Builder[models.SidebarMenu] {
			return q.WhereLike("label", pattern, false).
				OrWhereLike("route_name", pattern, false).
				OrWhereLike("href", pattern, false)
		})
	}

	paginated, err := query.OrderBy("sort_order").OrderBy("id").Paginate(ctx, page)
	if err != nil {
		return nil, err
	}

	items := paginated.Items()
	for i := range items {
		items[i].PopulateHref()
	}

	return paginated, nil
}

func (SQLSidebarMenuRepository) ListAll(ctx context.Context, search string) ([]models.SidebarMenu, error) {
	query := model.Query[models.SidebarMenu]().
		With("parent", "accesses").
		WhereNull("deleted_at")

	if search != "" {
		pattern := "%" + search + "%"
		query = query.WhereGroup(func(q *model.Builder[models.SidebarMenu]) *model.Builder[models.SidebarMenu] {
			return q.WhereLike("label", pattern, false).
				OrWhereLike("route_name", pattern, false).
				OrWhereLike("href", pattern, false)
		})
	}

	menus, err := query.OrderBy("sort_order").OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}

	for i := range menus {
		menus[i].PopulateHref()
	}

	return menus, nil
}

func (SQLSidebarMenuRepository) ListActiveForUser(ctx context.Context, user *models.User) ([]models.SidebarMenu, error) {
	if user == nil || user.RoleAccess == 0 {
		return []models.SidebarMenu{}, nil
	}

	accesses, err := model.Query[models.SidebarMenuAccess]().
		Where("access_type", "=", user.RoleAccess).
		Get(ctx)
	if err != nil {
		return nil, err
	}
	if len(accesses) == 0 {
		return []models.SidebarMenu{}, nil
	}

	accessible := make(map[int64]bool, len(accesses))
	for _, access := range accesses {
		accessible[access.SidebarMenuID] = true
	}

	allMenus, err := model.Query[models.SidebarMenu]().
		WhereNull("deleted_at").
		Where("is_active", "=", true).
		OrderBy("sort_order").
		OrderBy("id").
		Get(ctx)
	if err != nil {
		return nil, err
	}

	childrenByParent := make(map[int64][]models.SidebarMenu)
	var parents []models.SidebarMenu

	for _, menu := range allMenus {
		if !accessible[menu.ID] {
			continue
		}
		menu.PopulateHref()
		if menu.ParentID == nil {
			parents = append(parents, menu)
		} else {
			childrenByParent[*menu.ParentID] = append(childrenByParent[*menu.ParentID], menu)
		}
	}

	for i := range parents {
		children := childrenByParent[parents[i].ID]
		slices.SortFunc(children, compareSidebarMenus)
		parents[i].Children = children
	}

	slices.SortFunc(parents, compareSidebarMenus)

	return parents, nil
}

func (SQLSidebarMenuRepository) ListParentOptions(ctx context.Context, excludeID *int64) ([]models.SidebarMenu, error) {
	query := model.Query[models.SidebarMenu]().
		WhereNull("deleted_at").
		WhereNull("parent_id").
		OrderBy("sort_order").
		OrderBy("id")

	if excludeID != nil {
		query = query.Where("id", "!=", *excludeID)
	}

	menus, err := query.Get(ctx)
	if err != nil {
		return nil, err
	}
	for i := range menus {
		menus[i].PopulateHref()
	}
	return menus, nil
}

func (SQLSidebarMenuRepository) ListGroups(ctx context.Context) ([]models.SidebarMenuGroup, error) {
	return model.Query[models.SidebarMenuGroup]().
		OrderBy("sort_order").
		OrderBy("id").
		Get(ctx)
}

func (SQLSidebarMenuRepository) FindWithRelations(ctx context.Context, id int64) (models.SidebarMenu, error) {
	menu, err := model.Query[models.SidebarMenu]().
		With("parent", "accesses").
		WhereNull("deleted_at").
		Where("id", "=", id).
		First(ctx)
	if err != nil {
		return models.SidebarMenu{}, err
	}
	menu.PopulateHref()
	return menu, nil
}

func (SQLSidebarMenuRepository) Create(ctx context.Context, data CreateSidebarMenuData) (models.SidebarMenu, error) {
	group := data.Group
	if group == "" {
		group = "utama"
	}

	menu := models.SidebarMenu{
		ParentID:  data.ParentID,
		Label:     data.Label,
		RouteName: data.RouteName,
		Href:      data.Href,
		Icon:      data.Icon,
		Group:     group,
		SortOrder: data.SortOrder,
		IsActive:  data.IsActive,
		CreatedBy: data.CreatedBy,
	}

	err := db.Transaction(ctx, func(tx context.Context) error {
		if err := model.Create(tx, &menu); err != nil {
			return err
		}
		return syncMenuAccesses(tx, menu.ID, data.AccessTypes, data.CreatedBy)
	})
	if err != nil {
		return models.SidebarMenu{}, err
	}

	menu.PopulateHref()
	return menu, nil
}

func (SQLSidebarMenuRepository) Update(
	ctx context.Context,
	menu models.SidebarMenu,
	data UpdateSidebarMenuData,
) (models.SidebarMenu, error) {
	group := data.Group
	if group == "" {
		group = menu.Group
	}
	if group == "" {
		group = "utama"
	}

	menu.ParentID = data.ParentID
	menu.Label = data.Label
	menu.RouteName = data.RouteName
	menu.Href = data.Href
	menu.Icon = data.Icon
	menu.Group = group
	menu.SortOrder = data.SortOrder
	menu.IsActive = data.IsActive
	menu.UpdatedBy = data.UpdatedBy

	err := db.Transaction(ctx, func(tx context.Context) error {
		if err := model.Save(tx, &menu); err != nil {
			return err
		}
		return syncMenuAccesses(tx, menu.ID, data.AccessTypes, data.UpdatedBy)
	})
	if err != nil {
		return models.SidebarMenu{}, err
	}

	menu.PopulateHref()
	return menu, nil
}

func (SQLSidebarMenuRepository) Reorder(ctx context.Context, orderedIDs []int64) error {
	return db.Transaction(ctx, func(tx context.Context) error {
		for index, id := range orderedIDs {
			_, err := model.Query[models.SidebarMenu]().
				Where("id", "=", id).
				Update(tx, db.Values{"sort_order": (index + 1) * 10})
			if err != nil {
				return err
			}
		}
		return nil
	})
}

func (SQLSidebarMenuRepository) Delete(ctx context.Context, menu models.SidebarMenu, deletedBy *int64) error {
	now := date.Now(ctx)
	return model.Update(ctx, &menu, db.Values{
		"deleted_at": now,
		"deleted_by": deletedBy,
	})
}

func syncMenuAccesses(ctx context.Context, menuID int64, accessTypes []int, actorID *int64) error {
	if _, err := model.Query[models.SidebarMenuAccess]().Where("sidebar_menu_id", "=", menuID).Delete(ctx); err != nil {
		return err
	}

	now := date.Now(ctx)
	seen := make(map[int]bool, len(accessTypes))
	for _, accessType := range accessTypes {
		if seen[accessType] {
			continue
		}
		seen[accessType] = true

		access := models.SidebarMenuAccess{
			SidebarMenuID: menuID,
			AccessType:    accessType,
			CreatedBy:     actorID,
			CreatedAt:     &now,
		}
		if err := model.Create(ctx, &access); err != nil {
			return err
		}
	}

	return nil
}

func compareSidebarMenus(a, b models.SidebarMenu) int {
	if c := cmp.Compare(a.SortOrder, b.SortOrder); c != 0 {
		return c
	}
	return cmp.Compare(a.ID, b.ID)
}
