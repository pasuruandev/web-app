import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import ArticleCategoryForm from './CategoryForm';

export default function ArticleCategoriesCreate() {
    return (
        <AppLayout title="Tambah Kategori Artikel">
            <div className="mx-auto max-w-3xl">
                <div className="mb-6">
                    <Link
                        href="/article-categories"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Kategori Artikel
                    </Link>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Tambah Kategori Artikel</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Buat kategori baru untuk pengelompokan artikel member.
                    </p>
                </div>

                <ArticleCategoryForm mode="create" />
            </div>
        </AppLayout>
    );
}
