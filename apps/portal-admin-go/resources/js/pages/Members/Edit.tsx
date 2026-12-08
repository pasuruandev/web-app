import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { type FormEvent, useMemo } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import type { JobLevelOption, Member, OccupationOption } from '../../types/member';

interface Props {
    member: Member;
    occupations: OccupationOption[];
    jobLevels: JobLevelOption[];
    provinces: string[];
    regenciesByProvince: Record<string, string[]>;
}

export default function MembersEdit({ member, occupations, jobLevels, provinces, regenciesByProvince }: Props) {
    const hasProfile = Boolean(member.profile_user_id);

    const { data, setData, put, transform, processing, errors } = useForm({
        name: member.name ?? '',
        email: member.email ?? '',
        email_verified: Boolean(member.email_verified),
        is_onboard: Boolean(member.is_onboard),
        is_mentor: Boolean(member.is_mentor),
        username: member.username ?? '',
        occupation_id: member.occupation_id ? String(member.occupation_id) : '',
        job_level: member.job_level ?? '',
        institution: member.institution ?? '',
        work_experience_years: member.work_experience_years !== null ? String(member.work_experience_years) : '',
        province: member.province ?? '',
        regency: member.regency ?? '',
        bio: member.bio ?? '',
        instagram: member.instagram ?? '',
        github: member.github ?? '',
        linkedin: member.linkedin ?? '',
        joined_year: member.joined_year !== null ? String(member.joined_year) : '',
    });

    const regencyOptions = useMemo(() => {
        if (data.province && regenciesByProvince[data.province]) {
            return regenciesByProvince[data.province];
        }
        return [];
    }, [data.province, regenciesByProvince]);

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        transform((formData) => ({
            ...formData,
            occupation_id: formData.occupation_id ? Number(formData.occupation_id) : null,
            work_experience_years:
                formData.work_experience_years !== '' ? Number(formData.work_experience_years) : null,
            joined_year: formData.joined_year !== '' ? Number(formData.joined_year) : null,
        }));
        put(`/members/${member.id}`);
    }

    return (
        <AppLayout title="Edit Member">
            <div className="mx-auto max-w-3xl">
                <div className="mb-6">
                    <Link
                        href="/members"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Data Member
                    </Link>
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">Edit Data Member</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Perbarui informasi akun dan profil untuk {member.name}.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="name" className="text-sm font-medium">
                                Nama Lengkap
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                aria-invalid={Boolean(errors.name)}
                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                            />
                            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email" className="text-sm font-medium">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                aria-invalid={Boolean(errors.email)}
                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                            />
                            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-background px-3 py-2.5 text-sm">
                                <input
                                    type="checkbox"
                                    checked={data.email_verified}
                                    onChange={(e) => setData('email_verified', e.target.checked)}
                                    className="size-4 rounded border-input accent-primary"
                                />
                                <span>Email Terverifikasi</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-background px-3 py-2.5 text-sm">
                                <input
                                    type="checkbox"
                                    checked={data.is_onboard}
                                    onChange={(e) => setData('is_onboard', e.target.checked)}
                                    className="size-4 rounded border-input accent-primary"
                                />
                                <span>Aktif</span>
                            </label>

                            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-background px-3 py-2.5 text-sm">
                                <input
                                    type="checkbox"
                                    checked={data.is_mentor}
                                    onChange={(e) => setData('is_mentor', e.target.checked)}
                                    className="size-4 rounded border-input accent-primary"
                                />
                                <span>Mentor</span>
                            </label>
                        </div>

                        {hasProfile && (
                            <div className="flex flex-col gap-5 border-t border-border pt-5">
                                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Profil Member
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="username" className="text-sm font-medium">
                                            Username
                                        </label>
                                        <input
                                            id="username"
                                            name="username"
                                            type="text"
                                            value={data.username}
                                            onChange={(e) => setData('username', e.target.value)}
                                            placeholder="username_tanpa_at"
                                            aria-invalid={Boolean(errors.username)}
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                        />
                                        {errors.username && (
                                            <p className="text-xs text-destructive">{errors.username}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="joined_year" className="text-sm font-medium">
                                            Tahun Masuk
                                        </label>
                                        <input
                                            id="joined_year"
                                            name="joined_year"
                                            type="number"
                                            min={1900}
                                            max={2100}
                                            value={data.joined_year}
                                            onChange={(e) => setData('joined_year', e.target.value)}
                                            placeholder="2024"
                                            aria-invalid={Boolean(errors.joined_year)}
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                        />
                                        {errors.joined_year && (
                                            <p className="text-xs text-destructive">{errors.joined_year}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="occupation_id" className="text-sm font-medium">
                                            Pekerjaan
                                        </label>
                                        <select
                                            id="occupation_id"
                                            name="occupation_id"
                                            required
                                            value={data.occupation_id}
                                            onChange={(e) => setData('occupation_id', e.target.value)}
                                            aria-invalid={Boolean(errors.occupation_id)}
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                        >
                                            <option value="">-- Pilih Pekerjaan --</option>
                                            {occupations.map((occ) => (
                                                <option key={occ.id} value={String(occ.id)}>
                                                    {occ.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.occupation_id && (
                                            <p className="text-xs text-destructive">{errors.occupation_id}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="job_level" className="text-sm font-medium">
                                            Level Pekerjaan
                                        </label>
                                        <select
                                            id="job_level"
                                            name="job_level"
                                            value={data.job_level}
                                            onChange={(e) => setData('job_level', e.target.value)}
                                            aria-invalid={Boolean(errors.job_level)}
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                        >
                                            <option value="">-- Pilih Level --</option>
                                            {jobLevels.map((lvl) => (
                                                <option key={lvl.value} value={lvl.value}>
                                                    {lvl.label}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.job_level && (
                                            <p className="text-xs text-destructive">{errors.job_level}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="institution" className="text-sm font-medium">
                                            Instansi / Perusahaan / Kampus
                                        </label>
                                        <input
                                            id="institution"
                                            name="institution"
                                            type="text"
                                            value={data.institution}
                                            onChange={(e) => setData('institution', e.target.value)}
                                            aria-invalid={Boolean(errors.institution)}
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                        />
                                        {errors.institution && (
                                            <p className="text-xs text-destructive">{errors.institution}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="work_experience_years" className="text-sm font-medium">
                                            Pengalaman Kerja (Tahun)
                                        </label>
                                        <input
                                            id="work_experience_years"
                                            name="work_experience_years"
                                            type="number"
                                            min={0}
                                            max={255}
                                            value={data.work_experience_years}
                                            onChange={(e) => setData('work_experience_years', e.target.value)}
                                            aria-invalid={Boolean(errors.work_experience_years)}
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                        />
                                        {errors.work_experience_years && (
                                            <p className="text-xs text-destructive">{errors.work_experience_years}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="province" className="text-sm font-medium">
                                            Provinsi
                                        </label>
                                        {provinces.length > 0 ? (
                                            <select
                                                id="province"
                                                name="province"
                                                required
                                                value={data.province}
                                                onChange={(e) => {
                                                    setData('province', e.target.value);
                                                    setData('regency', '');
                                                }}
                                                aria-invalid={Boolean(errors.province)}
                                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                            >
                                                <option value="">-- Pilih Provinsi --</option>
                                                {provinces.map((prov) => (
                                                    <option key={prov} value={prov}>
                                                        {prov}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                id="province"
                                                name="province"
                                                type="text"
                                                required
                                                value={data.province}
                                                onChange={(e) => setData('province', e.target.value)}
                                                aria-invalid={Boolean(errors.province)}
                                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                            />
                                        )}
                                        {errors.province && (
                                            <p className="text-xs text-destructive">{errors.province}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="regency" className="text-sm font-medium">
                                            Kota / Kabupaten
                                        </label>
                                        {regencyOptions.length > 0 ? (
                                            <select
                                                id="regency"
                                                name="regency"
                                                required
                                                value={data.regency}
                                                onChange={(e) => setData('regency', e.target.value)}
                                                aria-invalid={Boolean(errors.regency)}
                                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                            >
                                                <option value="">-- Pilih Kota/Kabupaten --</option>
                                                {regencyOptions.map((reg) => (
                                                    <option key={reg} value={reg}>
                                                        {reg}
                                                    </option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                id="regency"
                                                name="regency"
                                                type="text"
                                                required
                                                value={data.regency}
                                                onChange={(e) => setData('regency', e.target.value)}
                                                aria-invalid={Boolean(errors.regency)}
                                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                            />
                                        )}
                                        {errors.regency && <p className="text-xs text-destructive">{errors.regency}</p>}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="bio" className="text-sm font-medium">
                                        Bio
                                    </label>
                                    <textarea
                                        id="bio"
                                        name="bio"
                                        rows={3}
                                        maxLength={480}
                                        value={data.bio}
                                        onChange={(e) => setData('bio', e.target.value)}
                                        aria-invalid={Boolean(errors.bio)}
                                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                    />
                                    {errors.bio && <p className="text-xs text-destructive">{errors.bio}</p>}
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="instagram" className="text-sm font-medium">
                                            Instagram
                                        </label>
                                        <input
                                            id="instagram"
                                            name="instagram"
                                            type="text"
                                            value={data.instagram}
                                            onChange={(e) => setData('instagram', e.target.value)}
                                            placeholder="username"
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                        />
                                        {errors.instagram && (
                                            <p className="text-xs text-destructive">{errors.instagram}</p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="github" className="text-sm font-medium">
                                            GitHub
                                        </label>
                                        <input
                                            id="github"
                                            name="github"
                                            type="text"
                                            value={data.github}
                                            onChange={(e) => setData('github', e.target.value)}
                                            placeholder="username"
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                        />
                                        {errors.github && <p className="text-xs text-destructive">{errors.github}</p>}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="linkedin" className="text-sm font-medium">
                                            LinkedIn
                                        </label>
                                        <input
                                            id="linkedin"
                                            name="linkedin"
                                            type="text"
                                            value={data.linkedin}
                                            onChange={(e) => setData('linkedin', e.target.value)}
                                            placeholder="username"
                                            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                                        />
                                        {errors.linkedin && (
                                            <p className="text-xs text-destructive">{errors.linkedin}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-2.5 border-t border-border pt-5">
                            <Link href="/members" className={buttonVariants({ variant: 'outline' })}>
                                Batal
                            </Link>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
