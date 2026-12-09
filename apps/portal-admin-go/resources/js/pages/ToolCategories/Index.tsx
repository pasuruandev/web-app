import { Link, router } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, Tag, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import type { PaginatedToolCategories, ToolCategoryFilters, ToolCategoryItem } from '../../types/tool';

interface Props {
    categories: PaginatedToolCategories;
    filters: ToolCategoryFilters;
}

export default function ToolCategoriesIndex({ categories, filters }: Props) {
    const [keywords, setKeywords] = useState(filters.keywords ?? '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [categoryToDelete, setCategoryToDelete] = useState<ToolCategoryItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const hasActiveFilters = Boolean(filters.keywords || (filters.status && filters.status !== 'all'));

    function applyFilters(next: Partial<ToolCategoryFilters>) {
        const merged = {
            keywords: next.keywords ?? keywords,
            status: next.status ?? status,
        };

        const params: Record<string, string> = {};
        if (merged.keywords.trim()) params.keywords = merged.keywords.trim();
        if (merged.status && merged.status !== 'all') params.status = merged.status;

        router.get('/tool-categories', params, { preserveState: true, replace: true });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        applyFilters({});
    }

    function handleReset() {
        setKeywords('');
        setStatus('all');
        router.get('/tool-categories', {}, { preserveState: true, replace: true });
    }

    function confirmDelete() {
        if (!categoryToDelete) return;
        setDeleting(true);
        router.delete(`/tool-categories/${categoryToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setCategoryToDelete(null);
            },
        });
    }

    return (
        <AppLayout title="Kategori Free Tools">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Kategori Free Tools</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola daftar kategori untuk pengelompokan Free Tools.
                        </p>
                    </div>
                    <Link href="/tool-categories/create" className={buttonVariants()}>
                        <Plus className="size-4" />
                        Tambah Kategori
                    </Link>
                </div>

                {/* Filters */}
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
                    <form onSubmit={handleSearch} className="flex flex-1 gap-2">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                type="search"
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                placeholder="Cari nama atau slug kategori..."
                                className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            Cari
                        </Button>
                    </form>

                    <div className="flex items-center gap-2">
                        <select
                            aria-label="Filter status kategori"
                            value={status}
                            onChange={(e) => {
                                setStatus(e.target.value);
                                applyFilters({ status: e.target.value });
                            }}
                            className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        >
                            <option value="all">Semua Status</option>
                            <option value="active">Aktif</option>
                            <option value="inactive">Nonaktif</option>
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
                    {categories.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
                            <Tag className="size-8 text-muted-foreground/60" />
                            <p className="text-sm font-medium">Belum ada kategori tool</p>
                            <p className="text-xs text-muted-foreground">
                                {hasActiveFilters
                                    ? 'Coba ubah kata kunci atau filter status.'
                                    : 'Tambahkan kategori pertama untuk mulai mengelola Free Tools.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Urutan</th>
                                        <th className="px-4 py-3">Nama Kategori</th>
                                        <th className="px-4 py-3">Slug</th>
                                        <th className="px-4 py-3">Jumlah Tools</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {categories.data.map((item) => (
                                        <tr key={item.id} className="transition-colors hover:bg-muted/35">
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {item.sort_order}
                                            </td>
                                            <td className="px-4 py-3 font-medium">{item.name}</td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {item.slug}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {item.tools_count} tools
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        item.is_active
                                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                                            : 'bg-muted text-muted-foreground'
                                                    }`}
                                                >
                                                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={`/tool-categories/${item.id}/edit`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="Edit kategori"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => setCategoryToDelete(item)}
                                                        title="Hapus kategori"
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
                    {categories.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                            <span>
                                Menampilkan {categories.from}–{categories.to} dari {categories.total} kategori
                            </span>
                            <div className="flex items-center gap-1.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={categories.current_page <= 1}
                                    onClick={() =>
                                        router.get(
                                            '/tool-categories',
                                            {
                                                ...filters,
                                                page: categories.current_page - 1,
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
                                    disabled={categories.current_page >= categories.last_page}
                                    onClick={() =>
                                        router.get(
                                            '/tool-categories',
                                            {
                                                ...filters,
                                                page: categories.current_page + 1,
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
            {categoryToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h3 className="text-base font-semibold">Hapus Kategori Tool</h3>
                                <p className="mt-1.5 text-sm text-muted-foreground">
                                    Apakah Anda yakin ingin menghapus kategori{' '}
                                    <span className="font-medium text-foreground">{categoryToDelete.name}</span>?
                                    {categoryToDelete.tools_count > 0 && (
                                        <span className="mt-1 block text-destructive">
                                            Kategori ini masih digunakan oleh {categoryToDelete.tools_count} tool dan
                                            tidak dapat dihapus sebelum tool-nya dipindahkan.
                                        </span>
                                    )}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCategoryToDelete(null)}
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
                                onClick={() => setCategoryToDelete(null)}
                                disabled={deleting}
                            >
                                Batal
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={confirmDelete}
                                disabled={deleting || categoryToDelete.tools_count > 0}
                            >
                                {deleting ? 'Menghapus...' : 'Hapus'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
