export interface ToolCategoryItem {
    id: number;
    slug: string;
    name: string;
    sort_order: number;
    is_active: boolean;
    tools_count: number;
    created_at: string;
    updated_at: string;
}

export interface ToolCategoryOption {
    id: number;
    slug: string;
    name: string;
    is_active: boolean;
}

export interface ToolItem {
    id: number;
    slug: string;
    name: string;
    description: string;
    category_id: number;
    category_name: string;
    url: string;
    license: string;
    repo_url: string;
    use_cases: string;
    featured: boolean;
    user_id: string | null;
    created_at: string;
    updated_at: string;
}

export interface PaginatorMeta<T> {
    data: T[];
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    from: number;
    to: number;
}

export type PaginatedTools = PaginatorMeta<ToolItem>;
export type PaginatedToolCategories = PaginatorMeta<ToolCategoryItem>;

export interface ToolFilters {
    keywords: string;
    category_id: number;
    featured: string;
}

export interface ToolCategoryFilters {
    keywords: string;
    status: string;
}

export function parseUseCases(raw: string | null | undefined): string[] {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed.filter((item): item is string => typeof item === 'string');
        }
    } catch {
        // Ignore malformed JSON and fall back to empty list
    }
    return [];
}

export function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
