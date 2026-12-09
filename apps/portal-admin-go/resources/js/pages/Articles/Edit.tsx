import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import AppLayout from '../../layouts/AppLayout';
import type {
    ArticleCategoryOption,
    ArticleItem,
    ArticleMemberOption,
    ArticleStatusOption,
} from '../../types/article';
import ArticleForm from './ArticleForm';

interface Props {
    article: ArticleItem;
    categories: ArticleCategoryOption[];
    members: ArticleMemberOption[];
    statusOptions: ArticleStatusOption[];
}

export default function ArticlesEdit({ article, categories, members, statusOptions }: Props) {
    return (
        <AppLayout title={`Edit ${article.title}`}>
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
                    <h2 className="text-xl font-semibold tracking-tight">Edit Artikel</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Perbarui detail untuk <span className="font-medium text-foreground">{article.title}</span>.
                    </p>
                </div>

                <ArticleForm
                    mode="edit"
                    article={article}
                    categories={categories}
                    members={members}
                    statusOptions={statusOptions}
                />
            </div>
        </AppLayout>
    );
}
