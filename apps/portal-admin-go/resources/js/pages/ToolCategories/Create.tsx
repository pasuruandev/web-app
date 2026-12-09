import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import CategoryForm from './CategoryForm';

export default function ToolCategoriesCreate() {
    return (
        <AppLayout title="Tambah Kategori Tool">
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
                    <h2 className="text-xl font-semibold tracking-tight">Buat Kategori Tool</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Tambahkan kategori baru untuk mengelompokkan data Free Tools.
                    </p>
                </div>

                <CategoryForm mode="create" />
            </div>
        </AppLayout>
    );
}
