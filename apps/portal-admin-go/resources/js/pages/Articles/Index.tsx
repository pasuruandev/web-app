import { Link, router } from '@inertiajs/react';
import { ExternalLink, Eye, FileText, Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import {
    ARTICLE_STATUS_BADGES,
    ARTICLE_STATUS_LABELS,
    type ArticleCategoryOption,
    type ArticleFilters,
    type ArticleItem,
    type ArticleStatusOption,
    type PaginatedArticles,
} from '../../types/article';

interface Props {
    articles: PaginatedArticles;
    filters: ArticleFilters;
    categories: ArticleCategoryOption[];
    statusOptions: ArticleStatusOption[];
    waitingAcceptanceCount: number;
    webUrl: string;
}

export default function ArticlesIndex({
    articles,
    filters,
    categories,
    statusOptions,
    waitingAcceptanceCount,
    webUrl,
}: Props) {
    const [keywords, setKeywords] = useState(filters.keywords ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ? String(filters.category_id) : 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [articleToDelete, setArticleToDelete] = useState<ArticleItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const hasActiveFilters = Boolean(
        filters.keywords || filters.category_id > 0 || (filters.status && filters.status !== 'all'),
    );

    function applyFilters(next: { keywords?: string; category_id?: string; status?: string }) {
        const merged = {
            keywords: next.keywords ?? keywords,
            category_id: next.category_id ?? categoryId,
            status: next.status ?? status,
        };

        const params: Record<string, string> = {};
        if (merged.keywords.trim()) params.keywords = merged.keywords.trim();
        if (merged.category_id && merged.category_id !== 'all') {
            params.category_id = merged.category_id;
        }
        if (merged.status && merged.status !== 'all') {
            params.status = merged.status;
        }

        router.get('/articles', params, { preserveState: true, replace: true });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        applyFilters({});
    }

    function handleReset() {
        setKeywords('');
        setCategoryId('all');
        setStatus('all');
        router.get('/articles', {}, { preserveState: true, replace: true });
    }

    function confirmDelete() {
        if (!articleToDelete) return;
        setDeleting(true);
        router.delete(`/articles/${articleToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setArticleToDelete(null);
            },
        });
    }

    return (
        <AppLayout title="Artikel">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Artikel</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola daftar tulisan member yang tampil di halaman{' '}
                            <span className="font-mono text-xs">/artikel</span>.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {webUrl && (
                            <a
                                href={`${webUrl}/artikel`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonVariants({ variant: 'outline' })}
                            >
                                <ExternalLink className="size-4" />
                                Lihat Publik
                            </a>
                        )}
                        <Link href="/articles/create" className={buttonVariants()}>
                            <Plus className="size-4" />
                            Tambah Artikel
                        </Link>
                    </div>
                </div>

                {/* Status Filter Tabs */}
                <div
                    role="tablist"
                    aria-label="Filter status artikel"
                    className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-1.5 shadow-xs"
                >
                    {[
                        { value: 'all', label: 'Semua' },
                        ...statusOptions.map((opt) => ({ value: opt.value, label: opt.label })),
                    ].map((tab) => {
                        const isActive = status === tab.value;
                        const isWaiting = tab.value === 'waiting_acceptance';
                        return (
                            <button
                                key={tab.value}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => {
                                    setStatus(tab.value);
                                    applyFilters({ status: tab.value });
                                }}
                                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                                    isActive
                                        ? 'bg-primary text-primary-foreground shadow-xs'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                            >
                                <span>{tab.label}</span>
                                {isWaiting && (
                                    <span
                                        className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                            isActive
                                                ? 'bg-primary-foreground/20 text-primary-foreground'
                                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                        }`}
                                    >
                                        {waitingAcceptanceCount}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center">
                    <form onSubmit={handleSearch} className="flex flex-1 gap-2">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                placeholder="Cari judul, penulis, atau ringkasan..."
                                className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            Cari
                        </Button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Filter kategori artikel"
                            value={categoryId}
                            onChange={(e) => {
                                setCategoryId(e.target.value);
                                applyFilters({ category_id: e.target.value });
                            }}
                            className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        >
                            <option value="all">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={String(cat.id)}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilters && (
                            <Button type="button" variant="ghost" onClick={handleReset}>
                                <RotateCcw className="size-4" />
                                Reset
                            </Button>
                        )}
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                    {articles.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
                            <FileText className="size-8 text-muted-foreground/60" />
                            <p className="text-sm font-medium">Belum ada data Artikel</p>
                            <p className="text-xs text-muted-foreground">
                                {hasActiveFilters
                                    ? 'Coba ubah kata kunci atau filter kategori.'
                                    : 'Tambahkan artikel pertama dari member untuk ditampilkan.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Artikel</th>
                                        <th className="px-4 py-3">Penulis</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Sumber</th>
                                        <th className="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {articles.data.map((item) => (
                                        <tr key={item.id} className="transition-colors hover:bg-muted/35">
                                            <td className="max-w-md px-4 py-3">
                                                <div className="font-medium">{item.title}</div>
                                                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                                    {item.summary}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-sm font-medium">{item.author_name}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                                    {item.category_name}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ARTICLE_STATUS_BADGES[item.status]}`}
                                                >
                                                    {ARTICLE_STATUS_LABELS[item.status]}
                                                </span>
                                            </td>
                                            <td className="max-w-[200px] truncate px-4 py-3 text-xs">
                                                <a
                                                    href={item.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                                >
                                                    Buka Link
                                                    <ExternalLink className="size-3" />
                                                </a>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={`/articles/${item.id}`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="Lihat detail"
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>
                                                    <Link
                                                        href={`/articles/${item.id}/edit`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="Edit artikel"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => setArticleToDelete(item)}
                                                        title="Hapus artikel"
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {articles.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                            <span>
                                Menampilkan {articles.from}–{articles.to} dari {articles.total} artikel
                            </span>
                            <div className="flex items-center gap-1.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={articles.current_page <= 1}
                                    onClick={() =>
                                        router.get(
                                            '/articles',
                                            {
                                                ...filters,
                                                page: articles.current_page - 1,
                                            },
                                            { preserveState: true },
                                        )
                                    }
                                >
                                    Sebelumnya
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={articles.current_page >= articles.last_page}
                                    onClick={() =>
                                        router.get(
                                            '/articles',
                                            {
                                                ...filters,
                                                page: articles.current_page + 1,
                                            },
                                            { preserveState: true },
                                        )
                                    }
                                >
                                    Berikutnya
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {articleToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h3 className="text-base font-semibold">Hapus Artikel</h3>
                                <p className="mt-1.5 text-sm text-muted-foreground">
                                    Apakah Anda yakin ingin menghapus artikel{' '}
                                    <span className="font-medium text-foreground">{articleToDelete.title}</span>?
                                    Tindakan ini tidak dapat dibatalkan.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setArticleToDelete(null)}
                                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                                aria-label="Tutup"
                            >
                                <X className="size-4" />
                            </button>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setArticleToDelete(null)}
                                disabled={deleting}
                            >
                                Batal
                            </Button>
                            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
                                {deleting ? 'Menghapus...' : 'Hapus'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
