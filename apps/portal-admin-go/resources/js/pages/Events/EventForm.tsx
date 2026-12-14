import { Link, useForm } from '@inertiajs/react';
import { Award, Check, Plus, Search, Trash2, X } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import {
    type EventAgendaItem,
    type EventItem,
    type EventOption,
    type EventPartnerGroup,
    type SpeakerMemberOption,
    parseJsonValue,
} from '../../types/event';

interface SelectedSpeaker {
    user_id: string;
    name: string;
    email: string;
    image: string | null;
    username: string | null;
    role: string;
    topic: string;
}

interface EventFormProps {
    mode: 'create' | 'edit';
    event?: EventItem;
    categories: EventOption[];
    bannerFits: EventOption[];
    speakerMembers: SpeakerMemberOption[];
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function defaultMemberRole(member: SpeakerMemberOption): string {
    if (member.occupation_name && member.institution) {
        return `${member.occupation_name} · ${member.institution}`;
    }
    return member.occupation_name ?? member.institution ?? '';
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function linesToJson(text: string): string | null {
    const items = text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    return items.length > 0 ? JSON.stringify(items) : null;
}

function jsonToLines(raw: unknown): string {
    const list = parseJsonValue<string[]>(raw, []);
    return Array.isArray(list) ? list.join('\n') : '';
}

export default function EventForm({ mode, event, categories, bannerFits, speakerMembers }: EventFormProps) {
    const [slugEdited, setSlugEdited] = useState(mode === 'edit');
    const [longDescText, setLongDescText] = useState(() => jsonToLines(event?.long_description));
    const [benefits, setBenefits] = useState<string[]>(() => parseJsonValue<string[]>(event?.benefits, []));
    const [notes, setNotes] = useState<string[]>(() => parseJsonValue<string[]>(event?.notes, []));
    const [speakers, setSpeakers] = useState<SelectedSpeaker[]>(() =>
        (event?.speakers ?? []).map((item) => ({
            user_id: item.user_id,
            name: item.name,
            email: item.email,
            image: item.image,
            username: item.username,
            role: item.role ?? '',
            topic: item.topic ?? '',
        })),
    );
    const [speakerModalOpen, setSpeakerModalOpen] = useState(false);
    const [speakerSearch, setSpeakerSearch] = useState('');
    const [pendingMemberIds, setPendingMemberIds] = useState<string[]>([]);
    const [agenda, setAgenda] = useState<EventAgendaItem[]>(() => parseJsonValue<EventAgendaItem[]>(event?.agenda, []));
    const [partners, setPartners] = useState<EventPartnerGroup[]>(() =>
        parseJsonValue<EventPartnerGroup[]>(event?.partners, []),
    );

    const selectedSpeakerIds = useMemo(() => new Set(speakers.map((s) => s.user_id)), [speakers]);

    const filteredSpeakerMembers = useMemo(() => {
        const query = speakerSearch.trim().toLowerCase();
        if (!query) return speakerMembers;
        return speakerMembers.filter((member) => {
            return (
                member.name.toLowerCase().includes(query) ||
                member.email.toLowerCase().includes(query) ||
                (member.username?.toLowerCase().includes(query) ?? false)
            );
        });
    }, [speakerMembers, speakerSearch]);

    function openSpeakerModal() {
        setSpeakerSearch('');
        setPendingMemberIds([]);
        setSpeakerModalOpen(true);
    }

    function togglePendingMember(memberId: string) {
        if (selectedSpeakerIds.has(memberId)) return;
        setPendingMemberIds((prev) =>
            prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId],
        );
    }

    function confirmAddSpeakers() {
        if (pendingMemberIds.length === 0) {
            setSpeakerModalOpen(false);
            return;
        }
        const toAdd = speakerMembers
            .filter((member) => pendingMemberIds.includes(member.id) && !selectedSpeakerIds.has(member.id))
            .map((member) => ({
                user_id: member.id,
                name: member.name,
                email: member.email,
                image: member.image,
                username: member.username,
                role: defaultMemberRole(member),
                topic: '',
            }));
        setSpeakers((prev) => [...prev, ...toAdd]);
        setSpeakerModalOpen(false);
        setPendingMemberIds([]);
    }

    const [bannerPreview, setBannerPreview] = useState<string | null>(event?.banner_url ?? null);

    const { data, setData, post, put, processing, errors, transform } = useForm<{
        slug: string;
        title: string;
        category: string;
        date: string;
        end_date: string;
        start_time: string;
        end_time: string;
        location: string;
        address: string;
        is_online: boolean;
        description: string;
        banner: File | null;
        remove_banner: boolean;
        banner_fit: string;
        hashtag: string;
        organizer: string;
        fee: string;
        requires_verification: boolean;
        registration_label: string;
        registration_url: string;
    }>({
        slug: event?.slug ?? '',
        title: event?.title ?? '',
        category: event?.category ?? categories[0]?.value ?? 'Tech Meetup',
        date: event?.date ?? '',
        end_date: event?.end_date ?? '',
        start_time: event?.start_time ?? '',
        end_time: event?.end_time ?? '',
        location: event?.location ?? '',
        address: event?.address ?? '',
        is_online: event?.is_online ?? false,
        description: event?.description ?? '',
        banner: null,
        remove_banner: false,
        banner_fit: event?.banner_fit ?? 'cover',
        hashtag: event?.hashtag ?? '',
        organizer: event?.organizer ?? 'PasuruanDev',
        fee: event?.fee !== null && event?.fee !== undefined ? String(event.fee) : '0',
        requires_verification: event?.requires_verification ?? false,
        registration_label: event?.registration_label ?? '',
        registration_url: event?.registration_url ?? '',
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();

        const cleanedSpeakers = speakers
            .filter((item) => item.user_id.trim() !== '')
            .map((item) => ({
                user_id: item.user_id,
                role: item.role.trim() || null,
                topic: item.topic.trim() || null,
            }));
        const cleanedAgenda = agenda.filter((item) => item.time.trim() && item.title.trim());
        const cleanedPartners = partners
            .map((group) => ({
                label: group.label.trim(),
                names: group.names.map((n) => n.trim()).filter(Boolean),
            }))
            .filter((group) => group.label && group.names.length > 0);

        const cleanedBenefits = benefits.map((item) => item.trim()).filter(Boolean);
        const cleanedNotes = notes.map((item) => item.trim()).filter(Boolean);

        transform((current) => ({
            ...current,
            end_date: current.end_date.trim() || null,
            start_time: current.start_time.trim() || null,
            end_time: current.end_time.trim() || null,
            address: current.address.trim() || null,
            banner_fit: current.banner_fit || 'cover',
            hashtag: current.hashtag.trim() || null,
            organizer: current.organizer.trim() || null,
            fee: current.fee.trim() === '' ? null : Number(current.fee),
            registration_label: current.registration_label.trim() || null,
            registration_url: current.registration_url.trim() || null,
            long_description: linesToJson(longDescText),
            benefits: cleanedBenefits.length > 0 ? JSON.stringify(cleanedBenefits) : null,
            notes: cleanedNotes.length > 0 ? JSON.stringify(cleanedNotes) : null,
            speakers_json: JSON.stringify(cleanedSpeakers),
            agenda: cleanedAgenda.length > 0 ? JSON.stringify(cleanedAgenda) : null,
            partners: cleanedPartners.length > 0 ? JSON.stringify(cleanedPartners) : null,
        }));

        if (mode === 'create') {
            post('/events', { forceFormData: Boolean(data.banner) });
        } else if (event) {
            put(`/events/${event.id}`, { forceFormData: Boolean(data.banner) });
        }
    }

    const inputClass =
        'h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20';

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Informasi Utama */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <h3 className="text-base font-semibold">Informasi Utama</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Judul, slug URL, kategori, status, dan ringkasan event.
                </p>

                <div className="mt-5 grid gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="title" className="text-sm font-medium">
                            Judul Event
                        </label>
                        <input
                            id="title"
                            type="text"
                            required
                            value={data.title}
                            onChange={(e) => {
                                const nextTitle = e.target.value;
                                setData('title', nextTitle);
                                if (!slugEdited) {
                                    setData('slug', slugify(nextTitle));
                                }
                            }}
                            placeholder="Meetup: Membangun Web Modern dengan Next.js"
                            aria-invalid={Boolean(errors.title)}
                            className={inputClass}
                        />
                        {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="slug" className="text-sm font-medium">
                                Slug URL
                            </label>
                            <input
                                id="slug"
                                type="text"
                                required
                                value={data.slug}
                                onChange={(e) => {
                                    setSlugEdited(true);
                                    setData('slug', e.target.value.toLowerCase());
                                }}
                                placeholder="meetup-web-modern-nextjs"
                                aria-invalid={Boolean(errors.slug)}
                                className={`${inputClass} font-mono`}
                            />
                            {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="category" className="text-sm font-medium">
                                Kategori
                            </label>
                            <select
                                id="category"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className={inputClass}
                            >
                                {categories.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                            {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="description" className="text-sm font-medium">
                            Deskripsi Singkat
                        </label>
                        <textarea
                            id="description"
                            rows={2}
                            required
                            maxLength={500}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Ngobrol santai seputar arsitektur web modern, dari routing sampai deployment..."
                            aria-invalid={Boolean(errors.description)}
                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                        />
                        {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
                    </div>
                </div>
            </div>

            {/* Jadwal & Lokasi */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <h3 className="text-base font-semibold">Jadwal &amp; Lokasi</h3>
                <p className="mt-1 text-sm text-muted-foreground">Tanggal, jam pelaksanaan, dan tempat acara.</p>

                <div className="mt-5 grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="date" className="text-sm font-medium">
                                Tanggal Mulai
                            </label>
                            <input
                                id="date"
                                type="date"
                                required
                                value={data.date}
                                onChange={(e) => setData('date', e.target.value)}
                                className={inputClass}
                            />
                            {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="end_date" className="text-sm font-medium">
                                Tanggal Selesai <span className="font-normal text-muted-foreground">(opsional)</span>
                            </label>
                            <input
                                id="end_date"
                                type="date"
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="start_time" className="text-sm font-medium">
                                Jam Mulai
                            </label>
                            <input
                                id="start_time"
                                type="text"
                                value={data.start_time}
                                onChange={(e) => setData('start_time', e.target.value)}
                                placeholder="09:00"
                                className={inputClass}
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="end_time" className="text-sm font-medium">
                                Jam Selesai
                            </label>
                            <input
                                id="end_time"
                                type="text"
                                value={data.end_time}
                                onChange={(e) => setData('end_time', e.target.value)}
                                placeholder="12:00"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <input
                            id="is_online"
                            type="checkbox"
                            checked={data.is_online}
                            onChange={(e) => setData('is_online', e.target.checked)}
                            className="size-4 rounded border-input"
                        />
                        <label htmlFor="is_online" className="text-sm font-medium">
                            Event dilaksanakan secara Online
                        </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="location" className="text-sm font-medium">
                                {data.is_online ? 'Platform' : 'Lokasi'}
                            </label>
                            <input
                                id="location"
                                type="text"
                                required
                                value={data.location}
                                onChange={(e) => setData('location', e.target.value)}
                                placeholder="Pasuruan (lokasi diumumkan di Telegram)"
                                className={inputClass}
                            />
                            {errors.location && <p className="text-xs text-destructive">{errors.location}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="address" className="text-sm font-medium">
                                Alamat Lengkap <span className="font-normal text-muted-foreground">(opsional)</span>
                            </label>
                            <input
                                id="address"
                                type="text"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                placeholder="Jl. ..."
                                className={inputClass}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Biaya, Pendaftaran & Metadata */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <h3 className="text-base font-semibold">Biaya, Pendaftaran &amp; Banner</h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="fee" className="text-sm font-medium">
                            Biaya (IDR) <span className="font-normal text-muted-foreground">(0 = Gratis)</span>
                        </label>
                        <input
                            id="fee"
                            type="number"
                            min={0}
                            value={data.fee}
                            onChange={(e) => setData('fee', e.target.value)}
                            placeholder="0"
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="organizer" className="text-sm font-medium">
                            Penyelenggara
                        </label>
                        <input
                            id="organizer"
                            type="text"
                            value={data.organizer}
                            onChange={(e) => setData('organizer', e.target.value)}
                            placeholder="PasuruanDev"
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="hashtag" className="text-sm font-medium">
                            Hashtag <span className="font-normal text-muted-foreground">(opsional)</span>
                        </label>
                        <input
                            id="hashtag"
                            type="text"
                            value={data.hashtag}
                            onChange={(e) => setData('hashtag', e.target.value)}
                            placeholder="#PasuruanDev"
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="registration_label" className="text-sm font-medium">
                            Label Tombol Daftar
                        </label>
                        <input
                            id="registration_label"
                            type="text"
                            value={data.registration_label}
                            onChange={(e) => setData('registration_label', e.target.value)}
                            placeholder="Daftar via Telegram"
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label htmlFor="registration_url" className="text-sm font-medium">
                            URL Pendaftaran
                        </label>
                        <input
                            id="registration_url"
                            type="text"
                            value={data.registration_url}
                            onChange={(e) => setData('registration_url', e.target.value)}
                            placeholder="https://t.me/pasuruandev"
                            className={inputClass}
                        />
                    </div>

                    <div className="flex items-start gap-2.5 sm:col-span-3">
                        <input
                            id="requires_verification"
                            type="checkbox"
                            checked={data.requires_verification}
                            onChange={(e) => setData('requires_verification', e.target.checked)}
                            className="mt-0.5 size-4 rounded border-input"
                        />
                        <div className="flex flex-col gap-0.5">
                            <label htmlFor="requires_verification" className="text-sm font-medium">
                                Pendaftar perlu verifikasi admin
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Jika aktif, pendaftaran member akan berstatus menunggu verifikasi sebelum dikonfirmasi.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:col-span-2">
                        <label htmlFor="banner" className="text-sm font-medium">
                            Banner / Poster{' '}
                            <span className="font-normal text-muted-foreground">(opsional, maks. 5 MB)</span>
                        </label>
                        <input
                            id="banner"
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                setData('banner', file);
                                if (file) {
                                    setData('remove_banner', false);
                                    setBannerPreview(URL.createObjectURL(file));
                                }
                            }}
                            aria-invalid={Boolean(errors.banner)}
                            className="block w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary hover:file:bg-primary/20"
                        />
                        {errors.banner && <p className="text-xs text-destructive">{errors.banner}</p>}
                        {bannerPreview && (
                            <div className="mt-1 flex items-start gap-3">
                                <img
                                    src={bannerPreview}
                                    alt="Preview banner event"
                                    className="h-24 w-40 rounded-lg border border-border object-cover"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setData('banner', null);
                                        setData('remove_banner', true);
                                        setBannerPreview(null);
                                    }}
                                >
                                    <Trash2 className="size-3.5" />
                                    Hapus Banner
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="banner_fit" className="text-sm font-medium">
                            Tampilan Banner
                        </label>
                        <select
                            id="banner_fit"
                            value={data.banner_fit}
                            onChange={(e) => setData('banner_fit', e.target.value as 'cover' | 'poster')}
                            className={inputClass}
                        >
                            {bannerFits.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Konten Detail */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <h3 className="text-base font-semibold">Konten Detail Halaman Event</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Deskripsi panjang, poin benefit, dan catatan peserta.
                </p>

                <div className="mt-5 grid gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="long_description" className="text-sm font-medium">
                            Tentang Event (Paragraf Panjang)
                        </label>
                        <textarea
                            id="long_description"
                            rows={4}
                            value={longDescText}
                            onChange={(e) => setLongDescText(e.target.value)}
                            placeholder="Satu paragraf per baris..."
                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {/* Benefit */}
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium">Yang Akan Dipelajari / Benefit</span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setBenefits([...benefits, ''])}
                                >
                                    <Plus className="size-4" />
                                    Tambah Benefit
                                </Button>
                            </div>
                            {benefits.length === 0 ? (
                                <p className="text-xs text-muted-foreground">Belum ada poin benefit.</p>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {benefits.map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={item}
                                                onChange={(e) =>
                                                    setBenefits(
                                                        benefits.map((row, i) => (i === idx ? e.target.value : row)),
                                                    )
                                                }
                                                placeholder={`Poin benefit #${idx + 1}`}
                                                className={inputClass}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                onClick={() => setBenefits(benefits.filter((_, i) => i !== idx))}
                                                aria-label="Hapus benefit"
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Catatan Peserta */}
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium">Catatan Peserta</span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setNotes([...notes, ''])}
                                >
                                    <Plus className="size-4" />
                                    Tambah Catatan
                                </Button>
                            </div>
                            {notes.length === 0 ? (
                                <p className="text-xs text-muted-foreground">Belum ada catatan peserta.</p>
                            ) : (
                                <div className="flex flex-col gap-2">
                                    {notes.map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={item}
                                                onChange={(e) =>
                                                    setNotes(notes.map((row, i) => (i === idx ? e.target.value : row)))
                                                }
                                                placeholder={`Catatan #${idx + 1}`}
                                                className={inputClass}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                onClick={() => setNotes(notes.filter((_, i) => i !== idx))}
                                                aria-label="Hapus catatan"
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Pemateri */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h3 className="text-base font-semibold">Pemateri</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Pilih satu atau lebih member sebagai pemateri. Kosongkan jika belum diumumkan.
                        </p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={openSpeakerModal}>
                        <Plus className="size-4" />
                        Tambah Pemateri
                    </Button>
                </div>

                {speakers.length > 0 && (
                    <div className="mt-4 flex flex-col gap-3">
                        {speakers.map((speaker, idx) => (
                            <div
                                key={speaker.user_id}
                                className="grid items-center gap-3 rounded-lg border border-border p-3 sm:grid-cols-[14rem_1fr_1fr_auto]"
                            >
                                <div className="flex min-w-0 items-center gap-2.5">
                                    {speaker.image ? (
                                        <img
                                            src={speaker.image}
                                            alt={speaker.name}
                                            className="size-9 shrink-0 rounded-full border border-border object-cover"
                                        />
                                    ) : (
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                            {getInitials(speaker.name)}
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-medium">{speaker.name}</div>
                                        <div className="truncate text-xs text-muted-foreground">
                                            {speaker.username ? `@${speaker.username}` : speaker.email}
                                        </div>
                                    </div>
                                </div>
                                <input
                                    type="text"
                                    value={speaker.role}
                                    onChange={(e) =>
                                        setSpeakers(
                                            speakers.map((item, i) =>
                                                i === idx ? { ...item, role: e.target.value } : item,
                                            ),
                                        )
                                    }
                                    placeholder="Role / Perusahaan"
                                    className={inputClass}
                                />
                                <input
                                    type="text"
                                    value={speaker.topic}
                                    onChange={(e) =>
                                        setSpeakers(
                                            speakers.map((item, i) =>
                                                i === idx ? { ...item, topic: e.target.value } : item,
                                            ),
                                        )
                                    }
                                    placeholder="Topik sesi (opsional)"
                                    className={inputClass}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => setSpeakers(speakers.filter((_, i) => i !== idx))}
                                    aria-label={`Hapus ${speaker.name}`}
                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Agenda */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h3 className="text-base font-semibold">Rundown / Agenda</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Susunan waktu dan sesi acara.</p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setAgenda([...agenda, { time: '', title: '', description: '' }])}
                    >
                        <Plus className="size-4" />
                        Tambah Sesi
                    </Button>
                </div>

                {agenda.length > 0 && (
                    <div className="mt-4 flex flex-col gap-3">
                        {agenda.map((item, idx) => (
                            <div key={idx} className="grid items-center gap-2 sm:grid-cols-[7rem_1fr_1fr_auto]">
                                <input
                                    type="text"
                                    value={item.time}
                                    onChange={(e) =>
                                        setAgenda(
                                            agenda.map((row, i) =>
                                                i === idx ? { ...row, time: e.target.value } : row,
                                            ),
                                        )
                                    }
                                    placeholder="09.00"
                                    className={inputClass}
                                />
                                <input
                                    type="text"
                                    value={item.title}
                                    onChange={(e) =>
                                        setAgenda(
                                            agenda.map((row, i) =>
                                                i === idx ? { ...row, title: e.target.value } : row,
                                            ),
                                        )
                                    }
                                    placeholder="Judul sesi"
                                    className={inputClass}
                                />
                                <input
                                    type="text"
                                    value={item.description ?? ''}
                                    onChange={(e) =>
                                        setAgenda(
                                            agenda.map((row, i) =>
                                                i === idx ? { ...row, description: e.target.value } : row,
                                            ),
                                        )
                                    }
                                    placeholder="Deskripsi singkat (opsional)"
                                    className={inputClass}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => setAgenda(agenda.filter((_, i) => i !== idx))}
                                    aria-label="Hapus sesi"
                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Partner */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h3 className="text-base font-semibold">Partner &amp; Sponsor</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelompok partner beserta daftar namanya (pisahkan dengan koma).
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPartners([...partners, { label: '', names: [] }])}
                    >
                        <Plus className="size-4" />
                        Tambah Grup
                    </Button>
                </div>

                {partners.length > 0 && (
                    <div className="mt-4 flex flex-col gap-3">
                        {partners.map((group, idx) => (
                            <div key={idx} className="grid items-center gap-2 sm:grid-cols-[12rem_1fr_auto]">
                                <input
                                    type="text"
                                    value={group.label}
                                    onChange={(e) =>
                                        setPartners(
                                            partners.map((row, i) =>
                                                i === idx ? { ...row, label: e.target.value } : row,
                                            ),
                                        )
                                    }
                                    placeholder="Mis. Media Partner"
                                    className={inputClass}
                                />
                                <input
                                    type="text"
                                    value={group.names.join(', ')}
                                    onChange={(e) =>
                                        setPartners(
                                            partners.map((row, i) =>
                                                i === idx
                                                    ? {
                                                          ...row,
                                                          names: e.target.value.split(',').map((s) => s.trimStart()),
                                                      }
                                                    : row,
                                            ),
                                        )
                                    }
                                    placeholder="Nama partner dipisah koma"
                                    className={inputClass}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => setPartners(partners.filter((_, i) => i !== idx))}
                                    aria-label="Hapus grup partner"
                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5">
                <Link href="/events" className={buttonVariants({ variant: 'outline' })}>
                    Batal
                </Link>
                <Button type="submit" disabled={processing}>
                    {processing ? 'Menyimpan...' : mode === 'create' ? 'Simpan Event' : 'Simpan Perubahan'}
                </Button>
            </div>

            {/* Speaker Member Picker Modal */}
            {speakerModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-xl border border-border bg-card shadow-lg">
                        <div className="flex items-center justify-between border-b border-border px-6 py-4">
                            <div>
                                <h3 className="text-base font-semibold">Pilih Pemateri dari Member</h3>
                                <p className="text-xs text-muted-foreground">
                                    Cari berdasarkan nama dan pilih satu atau lebih member.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setSpeakerModalOpen(false)}
                                aria-label="Tutup modal"
                            >
                                <X className="size-4" />
                            </Button>
                        </div>

                        <div className="border-b border-border px-6 py-3">
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    type="text"
                                    autoFocus
                                    value={speakerSearch}
                                    onChange={(e) => setSpeakerSearch(e.target.value)}
                                    placeholder="Cari nama, username, atau email member..."
                                    className="h-9 w-full rounded-lg border border-input bg-background pr-8 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                />
                                {speakerSearch && (
                                    <button
                                        type="button"
                                        onClick={() => setSpeakerSearch('')}
                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        aria-label="Hapus pencarian"
                                    >
                                        <X className="size-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-3">
                            {filteredSpeakerMembers.length === 0 ? (
                                <p className="py-8 text-center text-sm text-muted-foreground">
                                    Tidak ada member yang cocok dengan pencarian.
                                </p>
                            ) : (
                                <ul className="divide-y divide-border">
                                    {filteredSpeakerMembers.map((member) => {
                                        const alreadyAdded = selectedSpeakerIds.has(member.id);
                                        const checked = alreadyAdded || pendingMemberIds.includes(member.id);
                                        const subtitle = defaultMemberRole(member) || member.email;

                                        return (
                                            <li key={member.id}>
                                                <button
                                                    type="button"
                                                    disabled={alreadyAdded}
                                                    onClick={() => togglePendingMember(member.id)}
                                                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        {member.image ? (
                                                            <img
                                                                src={member.image}
                                                                alt={member.name}
                                                                className="size-9 shrink-0 rounded-full border border-border object-cover"
                                                            />
                                                        ) : (
                                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                                                {getInitials(member.name)}
                                                            </span>
                                                        )}
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="truncate text-sm font-medium">
                                                                    {member.name}
                                                                </span>
                                                                {member.is_mentor && (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                                                                        <Award className="size-3" />
                                                                        Mentor
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="truncate text-xs text-muted-foreground">
                                                                {subtitle}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <span
                                                        className={`flex size-5 shrink-0 items-center justify-center rounded border ${
                                                            checked
                                                                ? 'border-primary bg-primary text-primary-foreground'
                                                                : 'border-input bg-background'
                                                        }`}
                                                    >
                                                        {checked && <Check className="size-3.5" />}
                                                    </span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        <div className="flex items-center justify-between border-t border-border px-6 py-4">
                            <span className="text-xs text-muted-foreground">
                                {pendingMemberIds.length > 0
                                    ? `${pendingMemberIds.length} member dipilih`
                                    : 'Pilih minimal 1 member'}
                            </span>
                            <div className="flex items-center gap-2">
                                <Button type="button" variant="outline" onClick={() => setSpeakerModalOpen(false)}>
                                    Batal
                                </Button>
                                <Button
                                    type="button"
                                    disabled={pendingMemberIds.length === 0}
                                    onClick={confirmAddSpeakers}
                                >
                                    Tambahkan ({pendingMemberIds.length})
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </form>
    );
}
