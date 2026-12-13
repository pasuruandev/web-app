import { Link, useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import { type ToolCategoryOption, type ToolItem, parseUseCases, slugify } from '../../types/tool';

interface Props {
    mode: 'create' | 'edit';
    tool?: ToolItem;
    categories: ToolCategoryOption[];
}

export default function ToolForm({ mode, tool, categories }: Props) {
    const [slugEdited, setSlugEdited] = useState(mode === 'edit');
    const initialUseCases = tool ? parseUseCases(tool.use_cases) : [];

    const { data, setData, post, put, processing, errors } = useForm({
        name: tool?.name ?? '',
        slug: tool?.slug ?? '',
        category_id: tool?.category_id ?? categories[0]?.id ?? 0,
        description: tool?.description ?? '',
        url: tool?.url ?? '',
        repo_url: tool?.repo_url ?? '',
        license: tool?.license ?? '',
        use_cases: initialUseCases.length > 0 ? initialUseCases : [''],
        featured: tool?.featured ?? false,
    });

    function handleNameChange(value: string) {
        if (!slugEdited) {
            setData((prev) => ({
                ...prev,
                name: value,
                slug: slugify(value),
            }));
            return;
        }
        setData('name', value);
    }

    function updateUseCase(index: number, value: string) {
        const next = [...data.use_cases];
        next[index] = value;
        setData('use_cases', next);
    }

    function addUseCase() {
        setData('use_cases', [...data.use_cases, '']);
    }

    function removeUseCase(index: number) {
        if (data.use_cases.length <= 1) return;
        setData(
            'use_cases',
            data.use_cases.filter((_, i) => i !== index),
        );
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (mode === 'create') {
            post('/tools');
        } else if (tool) {
            put(`/tools/${tool.id}`);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 shadow-xs"
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="name" className="text-sm font-medium">
                        Nama Tool <span className="text-destructive">*</span>
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="contoh: VSCodium"
                        aria-invalid={Boolean(errors.name)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="slug" className="text-sm font-medium">
                        Slug <span className="text-destructive">*</span>
                    </label>
                    <input
                        id="slug"
                        type="text"
                        value={data.slug}
                        onChange={(e) => {
                            setSlugEdited(true);
                            setData('slug', e.target.value);
                        }}
                        placeholder="contoh: vscodium"
                        aria-invalid={Boolean(errors.slug)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="category_id" className="text-sm font-medium">
                        Kategori <span className="text-destructive">*</span>
                    </label>
                    <select
                        id="category_id"
                        value={data.category_id}
                        onChange={(e) => setData('category_id', Number(e.target.value))}
                        aria-invalid={Boolean(errors.category_id)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    >
                        <option value={0} disabled>
                            Pilih kategori...
                        </option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                                {!cat.is_active ? ' (Nonaktif)' : ''}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && <p className="text-xs text-destructive">{errors.category_id}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="license" className="text-sm font-medium">
                        Lisensi (SPDX) <span className="font-normal text-muted-foreground">(opsional)</span>
                    </label>
                    <input
                        id="license"
                        type="text"
                        value={data.license}
                        onChange={(e) => setData('license', e.target.value)}
                        placeholder="contoh: MIT, Apache-2.0, GPL-2.0"
                        aria-invalid={Boolean(errors.license)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.license && <p className="text-xs text-destructive">{errors.license}</p>}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="description" className="text-sm font-medium">
                    Deskripsi Singkat <span className="text-destructive">*</span>
                </label>
                <textarea
                    id="description"
                    rows={3}
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    placeholder="Jelaskan fungsi utama tool ini dalam 1–2 kalimat..."
                    aria-invalid={Boolean(errors.description)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                />
                {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="url" className="text-sm font-medium">
                        Website Resmi <span className="text-destructive">*</span>
                    </label>
                    <input
                        id="url"
                        type="url"
                        value={data.url}
                        onChange={(e) => setData('url', e.target.value)}
                        placeholder="https://vscodium.com"
                        aria-invalid={Boolean(errors.url)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.url && <p className="text-xs text-destructive">{errors.url}</p>}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="repo_url" className="text-sm font-medium">
                        Repository Source Code <span className="text-destructive">*</span>
                    </label>
                    <input
                        id="repo_url"
                        type="url"
                        value={data.repo_url}
                        onChange={(e) => setData('repo_url', e.target.value)}
                        placeholder="https://github.com/VSCodium/vscodium"
                        aria-invalid={Boolean(errors.repo_url)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.repo_url && <p className="text-xs text-destructive">{errors.repo_url}</p>}
                </div>
            </div>

            {/* Use Cases */}
            <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-sm font-medium">
                            Cocok Untuk (Use Cases) <span className="text-destructive">*</span>
                        </span>
                        <p className="text-xs text-muted-foreground">
                            Poin kegunaan yang tampil di popup detail tool (disarankan 2–4 poin).
                        </p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={addUseCase}>
                        <Plus className="size-3.5" />
                        Tambah Poin
                    </Button>
                </div>

                <div className="flex flex-col gap-2">
                    {data.use_cases.map((useCase, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <input
                                type="text"
                                value={useCase}
                                onChange={(e) => updateUseCase(index, e.target.value)}
                                placeholder={`Use case #${index + 1}`}
                                className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                disabled={data.use_cases.length <= 1}
                                onClick={() => removeUseCase(index)}
                                title="Hapus poin"
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                    ))}
                </div>
                {errors.use_cases && <p className="text-xs text-destructive">{errors.use_cases}</p>}
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                    type="checkbox"
                    checked={data.featured}
                    onChange={(e) => setData('featured', e.target.checked)}
                    className="size-4 rounded border-input accent-primary"
                />
                <span className="font-medium">Featured di Landing Page</span>
                <span className="text-muted-foreground">(tampilkan di bagian unggulan halaman utama)</span>
            </label>

            <div className="flex items-center justify-end gap-2.5 border-t border-border pt-5">
                <Link href="/tools" className={buttonVariants({ variant: 'outline' })}>
                    Batal
                </Link>
                <Button type="submit" disabled={processing}>
                    {processing
                        ? mode === 'create'
                            ? 'Menyimpan...'
                            : 'Memperbarui...'
                        : mode === 'create'
                          ? 'Simpan Tool'
                          : 'Perbarui Tool'}
                </Button>
            </div>
        </form>
    );
}
