import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Award, Briefcase, Building2, ExternalLink, Mail, MapPin, Pencil, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import type { JobLevelOption, Member } from '../../types/member';

interface Props {
    member: Member;
    jobLevels: JobLevelOption[];
    webUrl: string;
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

function formatDateTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export default function MembersShow({ member, jobLevels, webUrl }: Props) {
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [togglingMentor, setTogglingMentor] = useState(false);

    const jobLevelMap = useMemo(() => {
        return Object.fromEntries(jobLevels.map((item) => [item.value, item.label]));
    }, [jobLevels]);

    const skills = useMemo(() => parseSkills(member.skills), [member.skills]);

    function handleToggleMentor() {
        setTogglingMentor(true);
        router.post(
            `/members/${member.id}/toggle-mentor`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingMentor(false),
            },
        );
    }

    function handleDelete() {
        setDeleting(true);
        router.delete(`/members/${member.id}`, {
            onFinish: () => {
                setDeleting(false);
                setConfirmingDelete(false);
            },
        });
    }

    const jobLevelLabel = member.job_level ? (jobLevelMap[member.job_level] ?? member.job_level) : '-';

    return (
        <AppLayout title="Detail Member">
            <div className="mx-auto max-w-5xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/members"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Data Member
                    </Link>

                    <div className="flex flex-wrap items-center gap-2">
                        {member.username && (
                            <a
                                href={`${webUrl}/profile/${member.username}`}
                                target="_blank"
                                rel="noreferrer"
                                className={buttonVariants({ variant: 'outline' })}
                            >
                                <ExternalLink className="size-4" />
                                Public Profile
                            </a>
                        )}
                        <Button
                            type="button"
                            variant={member.is_mentor ? 'outline' : 'secondary'}
                            onClick={handleToggleMentor}
                            disabled={togglingMentor}
                        >
                            <Award className="size-4" />
                            {member.is_mentor ? 'Hapus Status Mentor' : 'Tandai Sebagai Mentor'}
                        </Button>
                        <Link href={`/members/${member.id}/edit`} className={buttonVariants({ variant: 'outline' })}>
                            <Pencil className="size-4" />
                            Edit
                        </Link>
                        <Button type="button" variant="destructive" onClick={() => setConfirmingDelete(true)}>
                            <Trash2 className="size-4" />
                            Hapus
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Main Profile Card */}
                    <div className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-2">
                        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
                            {member.image ? (
                                <img
                                    src={member.image}
                                    alt={member.name}
                                    className="size-20 shrink-0 rounded-full border border-border object-cover"
                                />
                            ) : (
                                <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                                    {getInitials(member.name)}
                                </span>
                            )}
                            <div className="min-w-0">
                                <h2 className="text-2xl font-bold tracking-tight">{member.name}</h2>
                                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                                    <Mail className="size-4" />
                                    <span>{member.email}</span>
                                    {member.username && (
                                        <>
                                            <span>·</span>
                                            <span className="font-medium text-primary">@{member.username}</span>
                                        </>
                                    )}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {member.is_onboard ? (
                                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                            Aktif
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                                            Belum Aktif
                                        </span>
                                    )}

                                    {member.email_verified ? (
                                        <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">
                                            Email Terverifikasi
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                            Email Belum Terverifikasi
                                        </span>
                                    )}

                                    {member.is_mentor && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                                            <Award className="size-3.5" />
                                            Mentor
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {member.profile_user_id ? (
                            <div className="mt-6 space-y-6">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                                        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            <Briefcase className="size-3.5" />
                                            Pekerjaan
                                        </p>
                                        <p className="mt-1.5 text-sm font-medium">{member.occupation_name ?? '-'}</p>
                                    </div>

                                    <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                                        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            Level &amp; Pengalaman
                                        </p>
                                        <p className="mt-1.5 text-sm font-medium">
                                            {jobLevelLabel}
                                            {member.work_experience_years !== null
                                                ? ` · ${member.work_experience_years} tahun`
                                                : ''}
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                                        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            <Building2 className="size-3.5" />
                                            Instansi / Perusahaan
                                        </p>
                                        <p className="mt-1.5 text-sm font-medium">{member.institution || '-'}</p>
                                    </div>

                                    <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                                        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            <MapPin className="size-3.5" />
                                            Lokasi
                                        </p>
                                        <p className="mt-1.5 text-sm font-medium">
                                            {[member.regency, member.province].filter(Boolean).join(', ') || '-'}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Bio
                                    </h3>
                                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
                                        {member.bio || 'Belum ada bio.'}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Keahlian (Skills)
                                    </h3>
                                    {skills.length > 0 ? (
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="mt-2 text-sm text-muted-foreground">Belum ada skill.</p>
                                    )}
                                </div>

                                {(member.instagram || member.github || member.linkedin) && (
                                    <div>
                                        <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                            Sosial Media
                                        </h3>
                                        <div className="mt-2 flex flex-wrap gap-3 text-sm">
                                            {member.instagram && (
                                                <a
                                                    href={`https://instagram.com/${member.instagram}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-primary hover:underline"
                                                >
                                                    Instagram: @{member.instagram}
                                                </a>
                                            )}
                                            {member.github && (
                                                <a
                                                    href={`https://github.com/${member.github}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-primary hover:underline"
                                                >
                                                    GitHub: @{member.github}
                                                </a>
                                            )}
                                            {member.linkedin && (
                                                <a
                                                    href={`https://linkedin.com/in/${member.linkedin}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-primary hover:underline"
                                                >
                                                    LinkedIn: {member.linkedin}
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="mt-6 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                Member ini belum menyelesaikan onboarding sehingga data profil belum tersedia.
                            </div>
                        )}
                    </div>

                    {/* Metadata Card */}
                    <div className="h-fit rounded-xl border border-border bg-card p-6 shadow-xs">
                        <h3 className="text-sm font-semibold tracking-tight">Informasi Akun</h3>
                        <dl className="mt-4 space-y-4">
                            <div>
                                <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    Member ID
                                </dt>
                                <dd className="mt-1 break-all font-mono text-xs text-foreground">{member.id}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    Tahun Masuk
                                </dt>
                                <dd className="mt-1 text-sm">{member.joined_year ?? '-'}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    Terdaftar Pada
                                </dt>
                                <dd className="mt-1 text-sm">{formatDateTime(member.created_at)}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    Terakhir Diperbarui
                                </dt>
                                <dd className="mt-1 text-sm">{formatDateTime(member.updated_at)}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>

            {confirmingDelete && (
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
                            <span className="font-medium text-foreground">{member.name}</span>? Semua data akun dan
                            profil member ini akan dihapus permanen.
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConfirmingDelete(false)}
                                disabled={deleting}
                            >
                                Batal
                            </Button>
                            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
                                {deleting ? 'Menghapus...' : 'Hapus Member'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
