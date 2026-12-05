import { Head, Link, usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

import { Toaster, useFlashToast } from '@/components/ui/toast';

interface AuthLayoutProps {
    title: string;
    heading: string;
    description: string;
    children: ReactNode;
    footer?: ReactNode;
}

interface SharedPageProps {
    name?: string;
    status?: string | null;
    [key: string]: unknown;
}

export default function AuthLayout({ title, heading, description, children, footer }: AuthLayoutProps) {
    const page = usePage<SharedPageProps>();
    const appName = typeof page.props.name === 'string' && page.props.name ? page.props.name : 'Admin Panel';
    const flashStatus =
        typeof page.flash?.status === 'string'
            ? page.flash.status
            : typeof page.props.status === 'string'
              ? page.props.status
              : null;

    useFlashToast();

    return (
        <>
            <Head title={title} />

            <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-10 text-foreground">
                <div className="w-full max-w-md">
                    <div className="mb-8 flex flex-col items-center text-center">
                        <Link href="/" className="mb-4 inline-flex items-center gap-3 font-semibold tracking-tight">
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-primary-foreground/15">
                                <ShieldCheck className="size-5.5" />
                            </span>
                        </Link>
                        <h1 className="text-2xl font-bold tracking-tight">{heading}</h1>
                        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
                        <p className="mt-1 text-xs font-medium text-muted-foreground/80">{appName}</p>
                    </div>

                    {flashStatus && (
                        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                            {flashStatus}
                        </div>
                    )}

                    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">{children}</div>

                    {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
                </div>
            </div>

            <Toaster />
        </>
    );
}
