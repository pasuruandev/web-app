import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../index';
import {
  sidebarMenuAccessesTable,
  sidebarMenuGroupsTable,
  sidebarMenusTable,
} from '../schema';

export async function sidebarSeeder(): Promise<void> {
  const now = new Date();

  // 1. Seed Groups (insert or update by unique `key`)
  const groups = [
    {
      key: 'utama',
      label: 'Utama',
      color: 'blue',
      sort_order: 10,
    },
  ];

  for (const group of groups) {
    const existing = await db
      .select({ id: sidebarMenuGroupsTable.id })
      .from(sidebarMenuGroupsTable)
      .where(eq(sidebarMenuGroupsTable.key, group.key))
      .limit(1);

    if (existing.length > 0 && existing[0]) {
      await db
        .update(sidebarMenuGroupsTable)
        .set({
          label: group.label,
          color: group.color,
          sort_order: group.sort_order,
          updated_at: now,
        })
        .where(eq(sidebarMenuGroupsTable.id, existing[0].id));
      console.log(`[sidebarSeeder] Updated existing group: ${group.key}`);
    } else {
      await db.insert(sidebarMenuGroupsTable).values({
        ...group,
        created_at: now,
        updated_at: now,
      });
      console.log(`[sidebarSeeder] Created group: ${group.key}`);
    }
  }

  // 2. Seed Menus & Accesses (insert or update by `route_name` / `label` + `group`)
  const menus = [
    {
      parent_label: null as string | null,
      label: 'Dashboard',
      route_name: 'admin.dashboard',
      href: '/dashboard' as string | null,
      icon: '_admin._layout.icons.sidebar.dashboard',
      group: 'utama',
      sort_order: 10,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: null as string | null,
      label: 'Member',
      route_name: 'admin.members.index',
      href: '/members' as string | null,
      icon: '_admin._layout.icons.sidebar.user',
      group: 'utama',
      sort_order: 20,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: null as string | null,
      label: 'Kelola Event',
      route_name: 'admin.events.index',
      href: '/events' as string | null,
      icon: '_admin._layout.icons.sidebar.event',
      group: 'utama',
      sort_order: 30,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: null as string | null,
      label: 'Free Tools',
      route_name: null as string | null,
      href: null as string | null,
      icon: 'wrench',
      group: 'utama',
      sort_order: 35,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: 'Free Tools',
      label: 'List Data',
      route_name: 'admin.tools.index',
      href: '/tools' as string | null,
      icon: 'wrench',
      group: 'utama',
      sort_order: 10,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: 'Free Tools',
      label: 'Category',
      route_name: 'admin.tool_categories.index',
      href: '/tool-categories' as string | null,
      icon: 'tag',
      group: 'utama',
      sort_order: 20,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: null as string | null,
      label: 'Artikel',
      route_name: null as string | null,
      href: null as string | null,
      icon: 'file-text',
      group: 'utama',
      sort_order: 37,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: 'Artikel',
      label: 'List',
      route_name: 'admin.articles.index',
      href: '/articles' as string | null,
      icon: 'file-text',
      group: 'utama',
      sort_order: 10,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: 'Artikel',
      label: 'Category',
      route_name: 'admin.article_categories.index',
      href: '/article-categories' as string | null,
      icon: 'tag',
      group: 'utama',
      sort_order: 20,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: null as string | null,
      label: 'Pengguna Aplikasi',
      route_name: 'admin.users.index',
      href: '/users' as string | null,
      icon: '_admin._layout.icons.sidebar.user',
      group: 'utama',
      sort_order: 40,
      is_active: 1,
      access_types: [1],
    },
    {
      parent_label: null as string | null,
      label: 'Manajemen Sidebar',
      route_name: 'admin.sidebar_menu.index',
      href: '/sidebar-menus' as string | null,
      icon: '_admin._layout.icons.sidebar.data_master',
      group: 'utama',
      sort_order: 50,
      is_active: 1,
      access_types: [1],
    },
  ];

  const menuIdsByLabel = new Map<string, number>();

  for (const { access_types, parent_label, ...rawMenuData } of menus) {
    const parent_id = parent_label
      ? (menuIdsByLabel.get(`${rawMenuData.group}:${parent_label}`) ?? null)
      : null;
    const menuData = { ...rawMenuData, parent_id };

    const existingMenu = await db
      .select({ id: sidebarMenusTable.id })
      .from(sidebarMenusTable)
      .where(
        menuData.route_name
          ? and(
              eq(sidebarMenusTable.route_name, menuData.route_name),
              isNull(sidebarMenusTable.deleted_at),
            )
          : and(
              eq(sidebarMenusTable.label, menuData.label),
              eq(sidebarMenusTable.group, menuData.group),
              isNull(sidebarMenusTable.deleted_at),
            ),
      )
      .limit(1);

    let menuId: number;

    if (existingMenu.length > 0 && existingMenu[0]) {
      menuId = existingMenu[0].id;
      await db
        .update(sidebarMenusTable)
        .set({
          ...menuData,
          updated_at: now,
        })
        .where(eq(sidebarMenusTable.id, menuId));
      console.log(`[sidebarSeeder] Updated existing menu: ${menuData.label}`);
    } else {
      const [result] = await db.insert(sidebarMenusTable).values({
        ...menuData,
        created_by: null,
        updated_by: null,
        deleted_by: null,
        created_at: now,
        updated_at: now,
        deleted_at: null,
      });
      menuId = Number(result.insertId);
      console.log(`[sidebarSeeder] Created menu: ${menuData.label}`);
    }

    menuIdsByLabel.set(`${menuData.group}:${menuData.label}`, menuId);

    // 3. Seed Accesses (insert or update by composite unique `sidebar_menu_id` + `access_type`)
    for (const accessType of access_types) {
      const existingAccess = await db
        .select({ id: sidebarMenuAccessesTable.id })
        .from(sidebarMenuAccessesTable)
        .where(
          and(
            eq(sidebarMenuAccessesTable.sidebar_menu_id, menuId),
            eq(sidebarMenuAccessesTable.access_type, accessType),
          ),
        )
        .limit(1);

      if (existingAccess.length > 0 && existingAccess[0]) {
        await db
          .update(sidebarMenuAccessesTable)
          .set({
            sidebar_menu_id: menuId,
            access_type: accessType,
          })
          .where(eq(sidebarMenuAccessesTable.id, existingAccess[0].id));
        console.log(
          `[sidebarSeeder] Updated existing access type ${accessType} for menu ${menuData.label}`,
        );
      } else {
        await db.insert(sidebarMenuAccessesTable).values({
          sidebar_menu_id: menuId,
          access_type: accessType,
          created_by: null,
          created_at: now,
        });
        console.log(
          `[sidebarSeeder] Created access type ${accessType} for menu ${menuData.label}`,
        );
      }
    }
  }
}
