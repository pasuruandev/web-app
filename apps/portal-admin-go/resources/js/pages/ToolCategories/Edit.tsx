import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type { ToolCategoryItem } from '../../types/tool';
import CategoryForm from './CategoryForm';

interface Props {
    category: ToolCategoryItem;
}

export default function ToolCategoriesEdit({ category }: Props) {
    return (
        <AppLayout title={`Edit ${category.name}`}>
            <div className="mx-auto max-w-3xl">
                <div className="mb-6">
                    <Link
                        href="/tool-categories"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Kategori
                    </Link>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Edit Kategori Tool</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Perbarui detail kategori <span className="font-medium text-foreground">{category.name}</span>.
                    </p>
                </div>

                <CategoryForm mode="edit" category={category} />
            </div>
        </AppLayout>
    );
}
