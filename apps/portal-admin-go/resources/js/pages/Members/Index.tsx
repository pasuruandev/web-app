import { Link, router } from '@inertiajs/react';
import { Award, Briefcase, Eye, MapPin, Pencil, RotateCcw, Search, Trash2, Users as UsersIcon, X } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import type { JobLevelOption, Member, MemberFilters, PaginatedMembers } from '../../types/member';

interface Props {
    members: PaginatedMembers;
    filters: MemberFilters;
    provinces: string[];
    regenciesByProvince: Record<string, string[]>;
    jobLevels: JobLevelOption[];
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function parseSkills(raw: string | null): string[] {
    if (!raw) return [];
    try {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
        }
    } catch {
        // Ignore malformed JSON from legacy rows
    }
    return [];
}

function formatDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(date);
}

function MemberAvatar({ name, image }: { name: string; image: string | null }) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const trimmed = image?.trim() ?? '';

    if (!trimmed || failedSrc === trimmed) {
        return (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {getInitials(name)}
            </span>
        );
    }

    return (
        <img
            src={trimmed}
            alt={name}
            onError={() => setFailedSrc(trimmed)}
            className="size-11 shrink-0 rounded-full border border-border object-cover"
        />
    );
}

export default function MembersIndex({ members, filters, provinces, regenciesByProvince, jobLevels }: Props) {
    const [keywords, setKeywords] = useState(filters.keywords ?? '');
    const [isOnboard, setIsOnboard] = useState(filters.is_onboard || 'all');
    const [province, setProvince] = useState(filters.province || 'all');
    const [regency, setRegency] = useState(filters.regency || 'all');
    const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
    const [deleting, setDeleting] = useState(false);

    const jobLevelMap = useMemo(() => {
        return Object.fromEntries(jobLevels.map((item) => [item.value, item.label]));
    }, [jobLevels]);

    const regencyOptions = useMemo(() => {
        if (province !== '' && province !== 'all' && regenciesByProvince[province]) {
            return regenciesByProvince[province];
        }
        const all = new Set<string>();
        Object.values(regenciesByProvince).forEach((list) => {
            list.forEach((item) => all.add(item));
        });
        return Array.from(all).sort();
    }, [province, regenciesByProvince]);

    const hasActiveFilters = Boolean(
        filters.keywords ||
        (filters.is_onboard && filters.is_onboard !== 'all') ||
        (filters.province && filters.province !== 'all') ||
        (filters.regency && filters.regency !== 'all'),
    );

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        const params: Record<string, string> = {};
        if (keywords.trim()) params.keywords = keywords.trim();
        if (isOnboard && isOnboard !== 'all') params.is_onboard = isOnboard;
        if (province && province !== 'all') params.province = province;
        if (regency && regency !== 'all') params.regency = regency;

        router.get('/members', params, { preserveState: true, replace: true });
    }

    function handleReset() {
        setKeywords('');
        setIsOnboard('all');
        setProvince('all');
        setRegency('all');
        router.get('/members', {}, { preserveState: true, replace: true });
    }

    function handleProvinceChange(nextProvince: string) {
        setProvince(nextProvince);
        setRegency('all');
    }

    function confirmDelete() {
        if (!memberToDelete) return;
        setDeleting(true);
        router.delete(`/members/${memberToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setMemberToDelete(null);
            },
        });
    }

    return (
        <AppLayout title="Member">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Data Member</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Kelola member yang sudah terdaftar.</p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                        Total: <span className="font-semibold text-foreground">{members.total}</span> member
                    </div>
                </div>

                {/* Filter Bar */}
                <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-60 flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                            placeholder="Nama, email, atau username..."
                            className="h-9 w-full rounded-lg border border-input bg-background pr-8 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        />
                        {keywords && (
                            <button
                                type="button"
                                onClick={() => setKeywords('')}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label="Hapus kata kunci"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </div>

                    <select
                        value={isOnboard}
                        onChange={(e) => setIsOnboard(e.target.value)}
                        aria-label="Filter status onboarding"
                        className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                    >
                        <option value="all">Semua Status</option>
                        <option value="1">Aktif</option>
                        <option value="0">Belum Aktif</option>
                    </select>

                    <select
                        value={province}
                        onChange={(e) => handleProvinceChange(e.target.value)}
                        aria-label="Filter provinsi"
                        className="h-9 max-w-52 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                    >
                        <option value="all">Semua Provinsi</option>
                        {provinces.map((prov) => (
                            <option key={prov} value={prov}>
                                {prov}
                            </option>
                        ))}
                    </select>

                    <select
                        value={regency}
                        onChange={(e) => setRegency(e.target.value)}
                        aria-label="Filter kota atau kabupaten"
                        className="h-9 max-w-56 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                    >
                        <option value="all">Semua Kota/Kabupaten</option>
                        {regencyOptions.map((reg) => (
                            <option key={reg} value={reg}>
                                {reg}
                            </option>
                        ))}
                    </select>

                    <Button type="submit" variant="outline">
                        <Search className="size-4" />
                        Cari
                    </Button>

                    {hasActiveFilters && (
                        <Button type="button" variant="ghost" onClick={handleReset}>
                            <RotateCcw className="size-4" />
                            Reset
                        </Button>
                    )}
                </form>

                {/* Members Grid */}
                {members.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-14 text-center shadow-xs">
                        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <UsersIcon className="size-6" />
                        </span>
                        <h3 className="mt-4 text-base font-semibold">Tidak ada data member</h3>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                            {hasActiveFilters
                                ? 'Tidak ada member yang sesuai dengan filter pencarian.'
                                : 'Belum ada member yang terdaftar.'}
                        </p>
                        {hasActiveFilters && (
                            <Button variant="outline" className="mt-5" onClick={handleReset}>
                                Reset Filter
                            </Button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {members.data.map((member) => {
                                const skills = parseSkills(member.skills);
                                const jobLevelLabel = member.job_level
                                    ? (jobLevelMap[member.job_level] ?? member.job_level)
                                    : null;

                                return (
                                    <div
                                        key={member.id}
                                        className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-md"
                                    >
                                        <div className="space-y-4">
                                            {/* Card Header */}
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <MemberAvatar name={member.name} image={member.image} />
                                                    <div className="min-w-0">
                                                        <Link
                                                            href={`/members/${member.id}`}
                                                            className="block truncate text-sm font-semibold hover:text-primary"
                                                        >
                                                            {member.name}
                                                        </Link>
                                                        <p className="truncate text-xs text-muted-foreground">
                                                            {member.email}
                                                        </p>
                                                        {member.username && (
                                                            <p className="truncate text-xs font-medium text-primary">
                                                                @{member.username}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 flex-col items-end gap-1">
                                                    {member.is_onboard ? (
                                                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                                                            Belum Aktif
                                                        </span>
                                                    )}
                                                    {member.is_mentor && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                                            <Award className="size-3" />
                                                            Mentor
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Profile Summary */}
                                            {member.profile_user_id ? (
                                                <div className="space-y-2 text-xs text-muted-foreground">
                                                    {(member.occupation_name || member.institution) && (
                                                        <div className="flex items-start gap-2">
                                                            <Briefcase className="mt-0.5 size-3.5 shrink-0" />
                                                            <span className="text-foreground">
                                                                {[member.occupation_name, member.institution]
                                                                    .filter(Boolean)
                                                                    .join(' · ')}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {(jobLevelLabel || member.work_experience_years !== null) && (
                                                        <p className="pl-5.5">
                                                            {[
                                                                jobLevelLabel,
                                                                member.work_experience_years !== null
                                                                    ? `${member.work_experience_years} tahun pengalaman`
                                                                    : null,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(' · ')}
                                                        </p>
                                                    )}

                                                    {(member.regency || member.province) && (
                                                        <div className="flex items-start gap-2">
                                                            <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                                            <span>
                                                                {[member.regency, member.province]
                                                                    .filter(Boolean)
                                                                    .join(', ')}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {skills.length > 0 && (
                                                        <div className="flex flex-wrap gap-1 pt-1">
                                                            {skills.slice(0, 4).map((skill) => (
                                                                <span
                                                                    key={skill}
                                                                    className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                                                                >
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                            {skills.length > 4 && (
                                                                <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                                                                    +{skills.length - 4}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-xs italic text-muted-foreground">
                                                    Belum melengkapi profil onboarding.
                                                </p>
                                            )}
                                        </div>

                                        {/* Card Footer */}
                                        <div className="flex items-center justify-between border-t border-border pt-3">
                                            <span className="text-xs text-muted-foreground">
                                                Bergabung {formatDate(member.created_at)}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <Link
                                                    href={`/members/${member.id}`}
                                                    className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                                                    title="Lihat Detail"
                                                    aria-label={`Lihat detail ${member.name}`}
                                                >
                                                    <Eye className="size-4" />
                                                </Link>
                                                <Link
                                                    href={`/members/${member.id}/edit`}
                                                    className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                                                    title="Edit Member"
                                                    aria-label={`Edit ${member.name}`}
                                                >
                                                    <Pencil className="size-4" />
                                                </Link>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    onClick={() => setMemberToDelete(member)}
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    title="Hapus Member"
                                                    aria-label={`Hapus ${member.name}`}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        {members.last_page > 1 && (
                            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-3.5 text-sm sm:flex-row">
                                <p className="text-muted-foreground">
                                    Menampilkan <span className="font-medium text-foreground">{members.from ?? 0}</span>{' '}
                                    - <span className="font-medium text-foreground">{members.to ?? 0}</span> dari{' '}
                                    <span className="font-medium text-foreground">{members.total}</span> member
                                </p>
                                <div className="flex flex-wrap items-center gap-1">
                                    {members.links.map((link, idx) =>
                                        link.url ? (
                                            <Link
                                                key={`${link.label}-${idx}`}
                                                href={link.url}
                                                preserveState
                                                className={buttonVariants({
                                                    variant: link.active ? 'default' : 'outline',
                                                    size: 'sm',
                                                })}
                                            >
                                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                            </Link>
                                        ) : (
                                            <span
                                                key={`${link.label}-${idx}`}
                                                className="inline-flex h-8 items-center rounded-md px-2.5 text-xs text-muted-foreground opacity-50"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {memberToDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-member-title"
                >
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                        <h3 id="delete-member-title" className="text-lg font-semibold">
                            Hapus Member
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Apakah Anda yakin ingin menghapus member{' '}
                            <span className="font-medium text-foreground">{memberToDelete.name}</span>? Semua data akun
                            dan profil member ini akan dihapus permanen.
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setMemberToDelete(null)}
                                disabled={deleting}
                            >
                                Batal
                            </Button>
                            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
                                {deleting ? 'Menghapus...' : 'Hapus Member'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
