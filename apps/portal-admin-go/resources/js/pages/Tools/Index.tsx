import { Link, router } from '@inertiajs/react';
import { ExternalLink, Eye, Pencil, Plus, RotateCcw, Search, Star, Trash2, Wrench, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import type { PaginatedTools, ToolCategoryOption, ToolFilters, ToolItem } from '../../types/tool';

interface Props {
    tools: PaginatedTools;
    filters: ToolFilters;
    categories: ToolCategoryOption[];
    webUrl: string;
}

export default function ToolsIndex({ tools, filters, categories, webUrl }: Props) {
    const [keywords, setKeywords] = useState(filters.keywords ?? '');
    const [categoryId, setCategoryId] = useState(filters.category_id ? String(filters.category_id) : 'all');
    const [featured, setFeatured] = useState(filters.featured || 'all');
    const [toolToDelete, setToolToDelete] = useState<ToolItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const hasActiveFilters = Boolean(
        filters.keywords || filters.category_id > 0 || (filters.featured && filters.featured !== 'all'),
    );

    function applyFilters(next: { keywords?: string; category_id?: string; featured?: string }) {
        const merged = {
            keywords: next.keywords ?? keywords,
            category_id: next.category_id ?? categoryId,
            featured: next.featured ?? featured,
        };

        const params: Record<string, string> = {};
        if (merged.keywords.trim()) params.keywords = merged.keywords.trim();
        if (merged.category_id && merged.category_id !== 'all') {
            params.category_id = merged.category_id;
        }
        if (merged.featured && merged.featured !== 'all') params.featured = merged.featured;

        router.get('/tools', params, { preserveState: true, replace: true });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        applyFilters({});
    }

    function handleReset() {
        setKeywords('');
        setCategoryId('all');
        setFeatured('all');
        router.get('/tools', {}, { preserveState: true, replace: true });
    }

    function confirmDelete() {
        if (!toolToDelete) return;
        setDeleting(true);
        router.delete(`/tools/${toolToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setToolToDelete(null);
            },
        });
    }

    return (
        <AppLayout title="Free Tools">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Free Tools</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola rekomendasi tools open source yang tampil di halaman{' '}
                            <span className="font-mono text-xs">/tools</span>.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {webUrl && (
                            <a
                                href={`${webUrl}/tools`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonVariants({ variant: 'outline' })}
                            >
                                <ExternalLink className="size-4" />
                                Lihat Publik
                            </a>
                        )}
                        <Link href="/tools/create" className={buttonVariants()}>
                            <Plus className="size-4" />
                            Tambah Tool
                        </Link>
                    </div>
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
                                placeholder="Cari nama, deskripsi, atau lisensi..."
                                className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            Cari
                        </Button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Filter kategori tool"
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

                        <select
                            aria-label="Filter status featured"
                            value={featured}
                            onChange={(e) => {
                                setFeatured(e.target.value);
                                applyFilters({ featured: e.target.value });
                            }}
                            className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        >
                            <option value="all">Semua Status</option>
                            <option value="featured">Featured</option>
                            <option value="regular">Reguler</option>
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
                    {tools.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
                            <Wrench className="size-8 text-muted-foreground/60" />
                            <p className="text-sm font-medium">Belum ada data Free Tools</p>
                            <p className="text-xs text-muted-foreground">
                                {hasActiveFilters
                                    ? 'Coba ubah kata kunci atau filter yang dipilih.'
                                    : 'Tambahkan tool open source pertama untuk ditampilkan.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Tool</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Lisensi</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {tools.data.map((item) => (
                                        <tr key={item.id} className="transition-colors hover:bg-muted/35">
                                            <td className="max-w-md px-4 py-3">
                                                <div className="font-medium">{item.name}</div>
                                                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                                    {item.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                                    {item.category_name}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                                {item.license || '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {item.featured ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                                                        <Star className="size-3 fill-current" />
                                                        Featured
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                                        Reguler
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={`/tools/${item.id}`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="Lihat detail"
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>
                                                    <Link
                                                        href={`/tools/${item.id}/edit`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="Edit tool"
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => setToolToDelete(item)}
                                                        title="Hapus tool"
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
                    {tools.last_page > 1 && (
                        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                            <span>
                                Menampilkan {tools.from}–{tools.to} dari {tools.total} tools
                            </span>
                            <div className="flex items-center gap-1.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={tools.current_page <= 1}
                                    onClick={() =>
                                        router.get(
                                            '/tools',
                                            {
                                                ...filters,
                                                page: tools.current_page - 1,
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
                                    disabled={tools.current_page >= tools.last_page}
                                    onClick={() =>
                                        router.get(
                                            '/tools',
                                            {
                                                ...filters,
                                                page: tools.current_page + 1,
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
            {toolToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h3 className="text-base font-semibold">Hapus Free Tool</h3>
                                <p className="mt-1.5 text-sm text-muted-foreground">
                                    Apakah Anda yakin ingin menghapus tool{' '}
                                    <span className="font-medium text-foreground">{toolToDelete.name}</span>? Tindakan
                                    ini tidak dapat dibatalkan.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setToolToDelete(null)}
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
                                onClick={() => setToolToDelete(null)}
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
