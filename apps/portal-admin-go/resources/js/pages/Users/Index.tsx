import { Link, router } from '@inertiajs/react';
import { Eye, Pencil, Search, Trash2, UserPlus, Users as UsersIcon, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import { getRoleAccessBadgeClass, getRoleAccessLabel } from '../../lib/role-access';
import type { PaginatedUsers, RoleAccessOption, User } from '../../types/user';

interface Props {
    users: PaginatedUsers;
    filters: {
        search: string;
    };
    roleAccessOptions: RoleAccessOption[];
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function formatDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(date);
}

export default function UsersIndex({ users, filters, roleAccessOptions }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [deleting, setDeleting] = useState(false);

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        router.get('/users', search.trim() ? { search: search.trim() } : {}, { preserveState: true, replace: true });
    }

    function handleClearSearch() {
        setSearch('');
        router.get('/users', {}, { preserveState: true, replace: true });
    }

    function confirmDelete() {
        if (!userToDelete) return;
        setDeleting(true);
        router.delete(`/users/${userToDelete.id}`, {
            onFinish: () => {
                setDeleting(false);
                setUserToDelete(null);
            },
        });
    }

    return (
        <AppLayout title="Users">
            <div className="flex flex-col gap-6">
                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">User Management</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Create, view, edit, and remove user accounts.
                        </p>
                    </div>
                    <Link href="/users/create" className={buttonVariants()}>
                        <UserPlus className="size-4" />
                        Add User
                    </Link>
                </div>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-64 flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name or email..."
                            className="h-9 w-full rounded-lg border border-input bg-background pr-8 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                aria-label="Clear search"
                            >
                                <X className="size-4" />
                            </button>
                        )}
                    </div>
                    <Button type="submit" variant="outline">
                        Search
                    </Button>
                </form>

                {/* Users Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                    {users.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <UsersIcon className="size-6" />
                            </span>
                            <h3 className="mt-4 text-base font-semibold">No users found</h3>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                {filters.search
                                    ? `No users matched "${filters.search}". Try a different search term.`
                                    : 'Get started by creating your first user account.'}
                            </p>
                            <div className="mt-5 flex items-center gap-2.5">
                                {filters.search && (
                                    <Button variant="outline" onClick={handleClearSearch}>
                                        Clear Search
                                    </Button>
                                )}
                                <Link href="/users/create" className={buttonVariants()}>
                                    <UserPlus className="size-4" />
                                    Add User
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-border bg-muted/50 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    <tr>
                                        <th className="px-5 py-3.5">User</th>
                                        <th className="px-5 py-3.5">Email</th>
                                        <th className="px-5 py-3.5">Role Access</th>
                                        <th className="px-5 py-3.5">Status</th>
                                        <th className="px-5 py-3.5">Created</th>
                                        <th className="px-5 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {users.data.map((user) => (
                                        <tr key={user.id} className="transition-colors hover:bg-muted/30">
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                                        {getInitials(user.name)}
                                                    </span>
                                                    <Link
                                                        href={`/users/${user.id}`}
                                                        className="font-medium hover:underline"
                                                    >
                                                        {user.name}
                                                    </Link>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-muted-foreground">{user.email}</td>
                                            <td className="px-5 py-3.5">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getRoleAccessBadgeClass(user.role_access)}`}
                                                >
                                                    {getRoleAccessLabel(user.role_access, roleAccessOptions)}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {user.email_verified_at ? (
                                                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                                        Verified
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                                                        Pending
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-muted-foreground">
                                                {formatDate(user.created_at)}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={`/users/${user.id}`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="View user"
                                                        aria-label={`View ${user.name}`}
                                                    >
                                                        <Eye className="size-4" />
                                                    </Link>
                                                    <Link
                                                        href={`/users/${user.id}/edit`}
                                                        className={buttonVariants({
                                                            variant: 'ghost',
                                                            size: 'icon-sm',
                                                        })}
                                                        title="Edit user"
                                                        aria-label={`Edit ${user.name}`}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() => setUserToDelete(user)}
                                                        title="Delete user"
                                                        aria-label={`Delete ${user.name}`}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {users.last_page > 1 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3.5 sm:flex-row">
                            <p className="text-xs text-muted-foreground">
                                Showing {users.from ?? 0} to {users.to ?? 0} of {users.total} users
                            </p>
                            <nav className="flex flex-wrap items-center gap-1" aria-label="Pagination">
                                {users.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            preserveState
                                            className={buttonVariants({
                                                variant: link.active ? 'default' : 'outline',
                                                size: 'sm',
                                            })}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : (
                                        <span
                                            key={index}
                                            className="inline-flex h-7 items-center px-2.5 text-xs text-muted-foreground opacity-50"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ),
                                )}
                            </nav>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {userToDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-modal-title"
                >
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
                        <h3 id="delete-modal-title" className="text-lg font-semibold">
                            Delete User
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Are you sure you want to delete{' '}
                            <span className="font-medium text-foreground">{userToDelete.name}</span>? This action cannot
                            be undone.
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setUserToDelete(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </Button>
                            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
                                {deleting ? 'Deleting...' : 'Delete User'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
