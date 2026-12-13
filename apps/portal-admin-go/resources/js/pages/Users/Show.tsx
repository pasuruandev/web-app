import { Link, router } from '@inertiajs/react';
import { ArrowLeft, KeyRound, Mail, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import { getRoleAccessBadgeClass, getRoleAccessLabel } from '../../lib/role-access';
import type { RoleAccessOption, User } from '../../types/user';

interface Props {
    user: User;
    roleAccessOptions: RoleAccessOption[];
    defaultPassword: string;
}

function formatDateTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export default function UsersShow({ user, roleAccessOptions, defaultPassword }: Props) {
    const [confirmingResetPassword, setConfirmingResetPassword] = useState(false);
    const [resettingPassword, setResettingPassword] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    function handleResetPassword() {
        setResettingPassword(true);
        router.post(
            `/users/${user.id}/reset-password`,
            {},
            {
                onFinish: () => {
                    setResettingPassword(false);
                    setConfirmingResetPassword(false);
                },
            },
        );
    }

    function handleDelete() {
        setDeleting(true);
        router.delete(`/users/${user.id}`, {
            onFinish: () => {
                setDeleting(false);
                setConfirmingDelete(false);
            },
        });
    }

    return (
        <AppLayout title="User Details">
            <div className="mx-auto max-w-2xl">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <Link
                        href="/users"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Users
                    </Link>

                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" onClick={() => setConfirmingResetPassword(true)}>
                            <KeyRound className="size-4" />
                            Reset Password
                        </Button>
                        <Link href={`/users/${user.id}/edit`} className={buttonVariants({ variant: 'outline' })}>
                            <Pencil className="size-4" />
                            Edit
                        </Link>
                        <Button type="button" variant="destructive" onClick={() => setConfirmingDelete(true)}>
                            <Trash2 className="size-4" />
                            Delete
                        </Button>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight">{user.name}</h2>
                            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Mail className="size-4" />
                                {user.email}
                            </p>
                        </div>
                        {user.email_verified_at ? (
                            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                Verified
                            </span>
                        ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                                Pending
                            </span>
                        )}
                    </div>

                    <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                User ID
                            </dt>
                            <dd className="mt-1 text-sm font-medium">#{user.id}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Role Access
                            </dt>
                            <dd className="mt-1">
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getRoleAccessBadgeClass(user.role_access)}`}
                                >
                                    {getRoleAccessLabel(user.role_access, roleAccessOptions)}
                                </span>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Email Verified At
                            </dt>
                            <dd className="mt-1 text-sm">
                                {user.email_verified_at ? formatDateTime(user.email_verified_at) : 'Not verified'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Created At
                            </dt>
                            <dd className="mt-1 text-sm">{formatDateTime(user.created_at)}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Last Updated
                            </dt>
                            <dd className="mt-1 text-sm">{formatDateTime(user.updated_at)}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            {confirmingResetPassword && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="reset-password-title"
                >
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                        <h3 id="reset-password-title" className="text-lg font-semibold">
                            Reset Password
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Reset password for <span className="font-medium text-foreground">{user.name}</span> to the
                            default password <code className="font-mono text-foreground">{defaultPassword}</code>?
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConfirmingResetPassword(false)}
                                disabled={resettingPassword}
                            >
                                Cancel
                            </Button>
                            <Button type="button" onClick={handleResetPassword} disabled={resettingPassword}>
                                {resettingPassword ? 'Resetting...' : 'Reset Password'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {confirmingDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-user-title"
                >
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                        <h3 id="delete-user-title" className="text-lg font-semibold">
                            Delete User
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Are you sure you want to delete{' '}
                            <span className="font-medium text-foreground">{user.name}</span>? This action cannot be
                            undone.
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConfirmingDelete(false)}
                                disabled={deleting}
                            >
                                Cancel
                            </Button>
                            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
                                {deleting ? 'Deleting...' : 'Delete User'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
