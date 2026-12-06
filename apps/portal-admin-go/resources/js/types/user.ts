export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    role_access: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

export interface AccessTypeOption {
    value: number;
    label: string;
}

export interface RoleAccessOption {
    value: number;
    label: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedUsers {
    data: User[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}
