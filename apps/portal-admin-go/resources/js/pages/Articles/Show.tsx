import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Pencil } from 'lucide-react';

import { buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import { ARTICLE_STATUS_BADGES, ARTICLE_STATUS_LABELS, type ArticleItem } from '../../types/article';

interface Props {
    article: ArticleItem;
    webUrl: string;
}

export default function ArticlesShow({ article, webUrl }: Props) {
    return (
        <AppLayout title={article.title}>
            <div className="mx-auto max-w-4xl">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <Link
                        href="/articles"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Artikel
                    </Link>

                    <div className="flex items-center gap-2">
                        {webUrl && (
                            <a
                                href={`${webUrl}/artikel`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonVariants({ variant: 'outline' })}
                            >
                                <ExternalLink className="size-4" />
                                Lihat Publik
                            </a>
                        )}
                        <Link href={`/articles/${article.id}/edit`} className={buttonVariants()}>
                            <Pencil className="size-4" />
                            Edit Artikel
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div className="flex flex-col gap-2 border-b border-border pb-5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                {article.category_name}
                            </span>
                            <span
                                className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ARTICLE_STATUS_BADGES[article.status]}`}
                            >
                                {ARTICLE_STATUS_LABELS[article.status]}
                            </span>
                        </div>
                        <h2 className="text-xl font-semibold tracking-tight">{article.title}</h2>
                        <p className="text-sm text-muted-foreground">
                            Ditulis oleh <span className="font-medium text-foreground">{article.author_name}</span>
                        </p>
                    </div>

                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            Penjelasan Singkat
                        </h3>
                        <p className="text-sm leading-relaxed text-foreground/90">{article.summary}</p>
                    </div>

                    <div className="flex flex-col gap-1.5 border-t border-border pt-5">
                        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            Link Artikel
                        </h3>
                        <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                            {article.url}
                            <ExternalLink className="size-4" />
                        </a>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
