package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_03_125220_create_sidebar_menu_groups_table", Run: createSidebarMenuGroupsTable},
	{Name: "2026_12_03_125228_create_sidebar_menus_table", Run: createSidebarMenusTable},
	{Name: "2026_12_03_125237_create_sidebar_menu_accesses_table", Run: createSidebarMenuAccessesTable},
	{Name: "2026_12_06_000001_create_member_tables", Run: createMemberTables},
	{Name: "2026_12_06_000002_create_events_table", Run: createEventsTable},
	{Name: "2026_12_13_000001_add_href_to_sidebar_menus_table", Run: addHrefToSidebarMenusTable},
}
