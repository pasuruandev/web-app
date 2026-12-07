import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import { Toaster, useFlashToast } from '@/components/ui/toast';
import logoDark from '../../images/logo/logo-dark.svg';
import logoLight from '../../images/logo/logo-light.svg';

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
                        <Link href="/" className="mb-5 inline-flex items-center justify-center">
                            <img
                                src={logoLight}
                                alt={appName}
                                className="h-14 w-auto max-w-[400px] object-contain dark:hidden"
                            />
                            <img
                                src={logoDark}
                                alt={appName}
                                className="hidden h-14 w-auto max-w-[400px] object-contain dark:block"
                            />
                        </Link>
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
