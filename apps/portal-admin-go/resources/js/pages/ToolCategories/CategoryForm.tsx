import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import { type ToolCategoryItem, slugify } from '../../types/tool';

interface Props {
    mode: 'create' | 'edit';
    category?: ToolCategoryItem;
}

export default function CategoryForm({ mode, category }: Props) {
    const [slugEdited, setSlugEdited] = useState(mode === 'edit');

    const { data, setData, post, put, processing, errors } = useForm({
        name: category?.name ?? '',
        slug: category?.slug ?? '',
        sort_order: category?.sort_order ?? 10,
        is_active: category?.is_active ?? true,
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

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (mode === 'create') {
            post('/tool-categories');
        } else if (category) {
            put(`/tool-categories/${category.id}`);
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
                        Nama Kategori <span className="text-destructive">*</span>
                    </label>
                    <input
                        id="name"
                        type="text"
                        value={data.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="contoh: Data & AI"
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
                        placeholder="contoh: data-ai"
                        aria-invalid={Boolean(errors.slug)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                    />
                    {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="sort_order" className="text-sm font-medium">
                        Urutan Tampil
                    </label>
                    <input
                        id="sort_order"
                        type="number"
                        min={0}
                        value={data.sort_order}
                        onChange={(e) => setData('sort_order', Number(e.target.value) || 0)}
                        aria-invalid={Boolean(errors.sort_order)}
                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                    />
                    {errors.sort_order && <p className="text-xs text-destructive">{errors.sort_order}</p>}
                </div>

                <div className="flex items-end pb-1.5">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="size-4 rounded border-input accent-primary"
                        />
                        <span className="font-medium">Aktif</span>
                        <span className="text-muted-foreground">(tampil di pilihan kategori)</span>
                    </label>
                </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border pt-5">
                <Link href="/tool-categories" className={buttonVariants({ variant: 'outline' })}>
                    Batal
                </Link>
                <Button type="submit" disabled={processing}>
                    {processing
                        ? mode === 'create'
                            ? 'Menyimpan...'
                            : 'Memperbarui...'
                        : mode === 'create'
                          ? 'Simpan Kategori'
                          : 'Perbarui Kategori'}
                </Button>
            </div>
        </form>
    );
}
