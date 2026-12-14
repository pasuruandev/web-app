import { Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, ExternalLink, Globe, MapPin, Pencil } from 'lucide-react';

import { buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import {
    type EventAgendaItem,
    type EventItem,
    type EventPartnerGroup,
    type EventStatus,
    formatEventDate,
    formatEventTime,
    parseJsonValue,
} from '../../types/event';

interface Props {
    event: EventItem;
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

export default function EventsShow({ event, webUrl }: Props) {
    const longDescription = parseJsonValue<string[]>(event.long_description, []);
    const benefits = parseJsonValue<string[]>(event.benefits, []);
    const notes = parseJsonValue<string[]>(event.notes, []);
    const speakers = event.speakers ?? [];
    const agenda = parseJsonValue<EventAgendaItem[]>(event.agenda, []);
    const partners = parseJsonValue<EventPartnerGroup[]>(event.partners, []);

    return (
        <AppLayout title={event.title}>
            <div className="mx-auto max-w-4xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/events"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Event
                    </Link>

                    <div className="flex items-center gap-2">
                        <a
                            href={`${webUrl}/events/${event.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className={buttonVariants({ variant: 'outline' })}
                        >
                            <ExternalLink className="size-4" />
                            Lihat Halaman Publik
                        </a>
                        <Link href={`/events/${event.id}/edit`} className={buttonVariants()}>
                            <Pencil className="size-4" />
                            Edit Event
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                            <div className="flex items-start gap-3.5">
                                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <Calendar className="size-6" />
                                </span>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
                                            {event.category}
                                        </span>
                                        <span className="font-mono text-xs text-muted-foreground">
                                            /events/{event.slug}
                                        </span>
                                    </div>
                                    <h2 className="mt-1.5 text-xl font-bold tracking-tight">{event.title}</h2>
                                    <p className="mt-1 text-sm text-muted-foreground">{event.description}</p>
                                </div>
                            </div>
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusClassMap[event.status] ?? 'bg-muted text-muted-foreground'}`}
                            >
                                {event.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                            </span>
                        </div>

                        <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {event.banner_url && (
                                <div className="sm:col-span-2 lg:col-span-3">
                                    <dt className="text-xs font-medium text-muted-foreground uppercase">
                                        Banner / Poster
                                    </dt>
                                    <dd className="mt-2">
                                        <img
                                            src={event.banner_url}
                                            alt={event.title}
                                            className="max-h-64 rounded-lg border border-border object-cover"
                                        />
                                    </dd>
                                </div>
                            )}
                            <div>
                                <dt className="text-xs font-medium text-muted-foreground uppercase">
                                    Tanggal &amp; Waktu
                                </dt>
                                <dd className="mt-1 text-sm font-medium">
                                    {formatEventDate(event.date, event.end_date)}
                                </dd>
                                {formatEventTime(event.start_time, event.end_time) && (
                                    <dd className="text-xs text-muted-foreground">
                                        {formatEventTime(event.start_time, event.end_time)}
                                    </dd>
                                )}
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-muted-foreground uppercase">
                                    {event.is_online ? 'Platform' : 'Lokasi'}
                                </dt>
                                <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                                    {event.is_online ? (
                                        <Globe className="size-4 text-muted-foreground" />
                                    ) : (
                                        <MapPin className="size-4 text-muted-foreground" />
                                    )}
                                    {event.location}
                                </dd>
                                {event.address && <dd className="text-xs text-muted-foreground">{event.address}</dd>}
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-muted-foreground uppercase">Biaya</dt>
                                <dd className="mt-1 text-sm font-semibold">{formatRupiah(event.fee)}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-muted-foreground uppercase">Penyelenggara</dt>
                                <dd className="mt-1 text-sm">{event.organizer ?? 'PasuruanDev'}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-muted-foreground uppercase">Pendaftaran</dt>
                                <dd className="mt-1 text-sm">
                                    {event.registration_url ? (
                                        <a
                                            href={event.registration_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-primary underline-offset-4 hover:underline"
                                        >
                                            {event.registration_label || event.registration_url}
                                        </a>
                                    ) : (
                                        <span className="text-muted-foreground">-</span>
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium text-muted-foreground uppercase">
                                    Verifikasi Pendaftar
                                </dt>
                                <dd className="mt-1 text-sm">
                                    {event.requires_verification
                                        ? 'Perlu Verifikasi Admin'
                                        : 'Otomatis (Tanpa Verifikasi)'}
                                </dd>
                            </div>
                            {event.hashtag && (
                                <div>
                                    <dt className="text-xs font-medium text-muted-foreground uppercase">Hashtag</dt>
                                    <dd className="mt-1 text-sm">{event.hashtag}</dd>
                                </div>
                            )}
                        </dl>
                    </div>

                    {(longDescription.length > 0 || benefits.length > 0 || notes.length > 0) && (
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <h3 className="text-base font-semibold">Detail Konten</h3>
                            {longDescription.length > 0 && (
                                <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                                    {longDescription.map((paragraph, idx) => (
                                        <p key={idx}>{paragraph}</p>
                                    ))}
                                </div>
                            )}
                            {benefits.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase">Benefit</h4>
                                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                                        {benefits.map((item, idx) => (
                                            <li key={idx}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {notes.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="text-xs font-semibold text-muted-foreground uppercase">Catatan</h4>
                                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                                        {notes.map((item, idx) => (
                                            <li key={idx}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {speakers.length > 0 && (
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <h3 className="text-base font-semibold">Pemateri</h3>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {speakers.map((speaker) => (
                                    <div key={speaker.id} className="rounded-lg border border-border p-3">
                                        <div className="font-medium">{speaker.name}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {speaker.role || speaker.email}
                                        </div>
                                        {speaker.topic && <div className="mt-1 text-xs">{speaker.topic}</div>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {agenda.length > 0 && (
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <h3 className="text-base font-semibold">Agenda</h3>
                            <div className="mt-3 divide-y divide-border">
                                {agenda.map((item, idx) => (
                                    <div key={idx} className="flex gap-4 py-2.5 text-sm">
                                        <span className="w-16 shrink-0 font-mono text-xs font-semibold text-muted-foreground">
                                            {item.time}
                                        </span>
                                        <div>
                                            <div className="font-medium">{item.title}</div>
                                            {item.description && (
                                                <div className="text-xs text-muted-foreground">{item.description}</div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {partners.length > 0 && (
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <h3 className="text-base font-semibold">Partner &amp; Sponsor</h3>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {partners.map((group, idx) => (
                                    <div key={idx} className="rounded-lg border border-border p-3">
                                        <div className="text-xs font-semibold text-muted-foreground uppercase">
                                            {group.label}
                                        </div>
                                        <div className="mt-1 text-sm">{group.names.join(', ')}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
