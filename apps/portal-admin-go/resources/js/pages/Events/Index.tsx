import { Link, router } from '@inertiajs/react';
import { Calendar, Eye, ExternalLink, Globe, MapPin, Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import {
    type EventFilters,
    type EventItem,
    type EventOption,
    type EventStatus,
    type PaginatedEvents,
    formatEventDate,
    formatEventTime,
} from '../../types/event';

interface Props {
    events: PaginatedEvents;
    filters: EventFilters;
    categories: EventOption[];
    statuses: EventOption[];
    webUrl: string;
}

function formatRupiah(fee: number | null): string {
    if (fee === null || fee === undefined) return 'Belum ditentukan';
    if (fee === 0) return 'Gratis';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(fee);
}

const statusClassMap: Record<EventStatus, string> = {
    upcoming: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    completed: 'bg-muted text-muted-foreground',
};

const statusLabelMap: Record<EventStatus, string> = {
    upcoming: 'Upcoming',
    completed: 'Completed',
};

export default function EventsIndex({ events, filters, categories, statuses, webUrl }: Props) {
    const [keywords, setKeywords] = useState(filters.keywords ?? '');
    const [category, setCategory] = useState(filters.category || 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const hasActiveFilters = Boolean(
        filters.keywords ||
        (filters.category && filters.category !== 'all') ||
        (filters.status && filters.status !== 'all'),
    );

    function applyFilters(next: Partial<EventFilters>) {
        const merged = {
            keywords: next.keywords ?? keywords,
            category: next.category ?? category,
            status: next.status ?? status,
        };

        const params: Record<string, string> = {};
        if (merged.keywords.trim()) params.keywords = merged.keywords.trim();
        if (merged.category && merged.category !== 'all') params.category = merged.category;
        if (merged.status && merged.status !== 'all') params.status = merged.status;

        router.get('/events', params, { preserveState: true, replace: true });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        applyFilters({});
    }

    function handleReset() {
        setKeywords('');
        setCategory('all');
        setStatus('all');
        router.get('/events', {}, { preserveState: true, replace: true });
    }

    function confirmDelete() {
        if (!eventToDelete) return;
        setDeleting(true);
        router.delete(`/events/${eventToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setEventToDelete(null);
            },
        });
    }

    return (
        <AppLayout title="Kelola Event">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Manajemen Event</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola daftar event komunitas, jadwal, lokasi, pemateri, dan agenda.
                        </p>
                    </div>
                    <Link href="/events/create" className={buttonVariants()}>
                        <Plus className="size-4" />
                        Tambah Event
                    </Link>
                </div>

                {/* Filters */}
                <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-64 flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                            placeholder="Cari judul, slug, atau lokasi..."
                            className="h-9 w-full rounded-lg border border-input bg-background pr-8 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        />
                        {keywords && (
                            <button
                                type="button"
                                onClick={() => {
                                    setKeywords('');
                                    applyFilters({ keywords: '' });
                                }}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label="Hapus pencarian"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </div>

                    <select
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                            applyFilters({ category: e.target.value });
                        }}
                        aria-label="Filter kategori event"
                        className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                    >
                        <option value="all">Semua Kategori</option>
                        {categories.map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilters({ status: e.target.value });
                        }}
                        aria-label="Filter status event"
                        className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                    >
                        <option value="all">Semua Status</option>
                        {statuses.map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </select>

                    <Button type="submit" variant="outline">
                        Cari
                    </Button>

                    {hasActiveFilters && (
                        <Button type="button" variant="ghost" onClick={handleReset}>
                            <RotateCcw className="size-4" />
                            Reset
                        </Button>
                    )}
                </form>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                    {events.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <Calendar className="size-6" />
                            </div>
                            <h3 className="mt-4 text-sm font-semibold">Belum ada event</h3>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                {hasActiveFilters
                                    ? 'Tidak ada event yang sesuai dengan filter pencarian.'
                                    : 'Buat event pertama untuk mulai mengelola jadwal komunitas.'}
                            </p>
                            {!hasActiveFilters && (
                                <Link href="/events/create" className={buttonVariants({ className: 'mt-4' })}>
                                    <Plus className="size-4" />
                                    Tambah Event
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Event</th>
                                        <th className="px-4 py-3">Kategori</th>
                                        <th className="px-4 py-3">Jadwal</th>
                                        <th className="px-4 py-3">Lokasi</th>
                                        <th className="px-4 py-3">Biaya</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {events.data.map((event) => (
                                        <tr key={event.id} className="transition-colors hover:bg-muted/30">
                                            <td className="max-w-xs px-4 py-3.5">
                                                <div className="truncate font-medium">{event.title}</div>
                                                <div className="truncate font-mono text-xs text-muted-foreground">
                                                    /events/{event.slug}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                                                    {event.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-medium whitespace-nowrap">
                                                    {formatEventDate(event.date, event.end_date)}
                                                </div>
                                                {formatEventTime(event.start_time, event.end_time) && (
                                                    <div className="text-xs whitespace-nowrap text-muted-foreground">
                                                        {formatEventTime(event.start_time, event.end_time)}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="max-w-52 px-4 py-3.5">
                                                <div className="flex items-center gap-1.5 truncate text-sm">
                                                    {event.is_online ? (
                                                        <Globe className="size-3.5 shrink-0 text-muted-foreground" />
                                                    ) : (
                                                        <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                                                    )}
                                                    <span className="truncate">{event.location}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                                                {formatRupiah(event.fee)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClassMap[event.status] ?? 'bg-muted text-muted-foreground'}`}
                                                >
                                                    {statusLabelMap[event.status] ?? event.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <a
                                                        href={`${webUrl}/events/${event.slug}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        aria-label={`Buka halaman publik ${event.title}`}
                                                    >
                                                        <ExternalLink className="size-4" />
                                                    </a>
                                                    <Link
                                                        href={`/events/${event.id}`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        aria-label={`Lihat ${event.title}`}
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>
                                                    <Link
                                                        href={`/events/${event.id}/edit`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        aria-label={`Edit ${event.title}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => setEventToDelete(event)}
                                                        aria-label={`Hapus ${event.title}`}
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
                    {events.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
                            <p className="text-muted-foreground">
                                Menampilkan <span className="font-medium text-foreground">{events.from ?? 0}</span>–
                                <span className="font-medium text-foreground">{events.to ?? 0}</span> dari{' '}
                                <span className="font-medium text-foreground">{events.total}</span> event
                            </p>
                            <div className="flex items-center gap-1">
                                {events.links.map((link, idx) =>
                                    link.url ? (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            preserveState
                                            className={buttonVariants({
                                                variant: link.active ? 'default' : 'outline',
                                                size: 'sm',
                                            })}
                                        >
                                            {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                                        </Link>
                                    ) : (
                                        <span
                                            key={idx}
                                            className="inline-flex h-8 items-center px-2.5 text-xs text-muted-foreground opacity-50"
                                        >
                                            {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {eventToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                        <h3 className="text-base font-semibold">Hapus Event?</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Event <span className="font-semibold text-foreground">{eventToDelete.title}</span> (
                            <span className="font-mono text-xs">{eventToDelete.slug}</span>) akan dihapus permanen.
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={deleting}
                                onClick={() => setEventToDelete(null)}
                            >
                                Batal
                            </Button>
                            <Button type="button" variant="destructive" disabled={deleting} onClick={confirmDelete}>
                                {deleting ? 'Menghapus...' : 'Hapus Event'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
