import type { PaginatorMeta } from './tool';

export interface ArticleCategoryItem {
    id: number;
    slug: string;
    name: string;
    sort_order: number;
    is_active: boolean;
    articles_count: number;
    created_at: string;
    updated_at: string;
}

export interface ArticleCategoryOption {
    id: number;
    slug: string;
    name: string;
    is_active: boolean;
}

export interface ArticleMemberOption {
    id: string;
    name: string;
    username: string | null;
    email: string;
}

export type ArticleStatus = 'published' | 'waiting_acceptance' | 'draft' | 'archived';

export interface ArticleStatusOption {
    value: ArticleStatus;
    label: string;
}

export interface ArticleItem {
    id: number;
    title: string;
    summary: string;
    url: string;
    category_id: number;
    category_name: string;
    author_name: string;
    status: ArticleStatus;
    user_id: string | null;
    created_at: string;
    updated_at: string;
}

export type PaginatedArticles = PaginatorMeta<ArticleItem>;
export type PaginatedArticleCategories = PaginatorMeta<ArticleCategoryItem>;

export interface ArticleFilters {
    keywords: string;
    category_id: number;
    status: string;
}

export const ARTICLE_STATUS_LABELS: Record<ArticleStatus, string> = {
    published: 'Published',
    waiting_acceptance: 'Waiting Acceptance',
    draft: 'Draft',
    archived: 'Archived',
};

export const ARTICLE_STATUS_BADGES: Record<ArticleStatus, string> = {
    published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    waiting_acceptance: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    draft: 'bg-muted text-muted-foreground',
    archived: 'bg-slate-500/15 text-slate-700 dark:text-slate-400',
};

export interface ArticleCategoryFilters {
    keywords: string;
    status: string;
}
