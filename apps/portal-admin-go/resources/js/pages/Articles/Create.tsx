import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type { ArticleCategoryOption, ArticleMemberOption, ArticleStatusOption } from '../../types/article';
import ArticleForm from './ArticleForm';

interface Props {
    categories: ArticleCategoryOption[];
    members: ArticleMemberOption[];
    statusOptions: ArticleStatusOption[];
}

export default function ArticlesCreate({ categories, members, statusOptions }: Props) {
    return (
        <AppLayout title="Tambah Artikel">
            <div className="mx-auto max-w-4xl">
                <div className="mb-6">
                    <Link
                        href="/articles"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Artikel
                    </Link>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold tracking-tight">Tambah Artikel</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Tambahkan artikel atau catatan tulisan dari member untuk ditampilkan di halaman publik.
                    </p>
                </div>

                <ArticleForm mode="create" categories={categories} members={members} statusOptions={statusOptions} />
            </div>
        </AppLayout>
    );
}
