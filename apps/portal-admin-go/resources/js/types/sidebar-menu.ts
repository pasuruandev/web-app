import type { PaginationLink } from './user';

export interface SidebarMenuGroup {
    id: number;
    key: string;
    label: string;
    color: string;
    sort_order: number;
    created_at: string | null;
    updated_at: string | null;
}

export interface SidebarMenuAccess {
    id: number;
    sidebar_menu_id: number;
    access_type: number;
    created_by: number | null;
    created_at: string | null;
}

export interface SidebarMenu {
    id: number;
    parent_id: number | null;
    label: string;
    route_name: string | null;
    icon: string | null;
    group: string;
    sort_order: number;
    is_active: boolean;
    href: string;
    active_prefix: string | null;
    created_at: string | null;
    updated_at: string | null;
    parent?: SidebarMenu | null;
    children?: SidebarMenu[];
    accesses?: SidebarMenuAccess[];
}

export interface PaginatedSidebarMenus {
    data: SidebarMenu[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}
