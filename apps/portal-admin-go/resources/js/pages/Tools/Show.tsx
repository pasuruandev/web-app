import { Link } from '@inertiajs/react';
import { ArrowLeft, Check, ExternalLink, Pencil, Star } from 'lucide-react';

import { buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import { type ToolItem, parseUseCases } from '../../types/tool';

interface Props {
    tool: ToolItem;
    webUrl: string;
}

export default function ToolsShow({ tool, webUrl }: Props) {
    const useCases = parseUseCases(tool.use_cases);

    return (
        <AppLayout title={tool.name}>
            <div className="mx-auto flex max-w-4xl flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/tools"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali ke Daftar Free Tools
                    </Link>

                    <div className="flex items-center gap-2">
                        {webUrl && (
                            <a
                                href={`${webUrl}/tools`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonVariants({ variant: 'outline' })}
                            >
                                <ExternalLink className="size-4" />
                                Lihat di Web
                            </a>
                        )}
                        <Link href={`/tools/${tool.id}/edit`} className={buttonVariants()}>
                            <Pencil className="size-4" />
                            Edit Tool
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                                    {tool.category_name}
                                </span>
                                {tool.featured && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                                        <Star className="size-3 fill-current" />
                                        Featured
                                    </span>
                                )}
                            </div>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight">{tool.name}</h1>
                            <p className="mt-1 font-mono text-xs text-muted-foreground">/{tool.slug}</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Deskripsi
                        </h2>
                        <p className="text-sm leading-relaxed text-foreground/90">{tool.description}</p>
                    </div>

                    <div className="flex flex-col gap-2.5">
                        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Cocok Untuk
                        </h2>
                        {useCases.length > 0 ? (
                            <ul className="flex flex-col gap-2">
                                {useCases.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5 text-sm">
                                        <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">Belum ada use case.</p>
                        )}
                    </div>

                    <dl className="grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
                        <div>
                            <dt className="text-xs font-medium text-muted-foreground">Lisensi</dt>
                            <dd className="mt-1 font-medium">{tool.license || '—'}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-muted-foreground">Website</dt>
                            <dd className="mt-1 truncate">
                                <a
                                    href={tool.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                >
                                    {tool.url}
                                    <ExternalLink className="size-3.5 shrink-0" />
                                </a>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-muted-foreground">Repository</dt>
                            <dd className="mt-1 truncate">
                                <a
                                    href={tool.repo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-primary hover:underline"
                                >
                                    {tool.repo_url}
                                    <ExternalLink className="size-3.5 shrink-0" />
                                </a>
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </AppLayout>
    );
}
