import { Form, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

import { Button, buttonVariants } from '../../components/ui/button';
import AppLayout from '../../layouts/AppLayout';
import { DEFAULT_ROLE_ACCESS } from '../../lib/role-access';
import type { RoleAccessOption } from '../../types/user';

interface Props {
    roleAccessOptions: RoleAccessOption[];
    defaultPassword: string;
}

export default function UsersCreate({ roleAccessOptions, defaultPassword }: Props) {
    return (
        <AppLayout title="Create User">
            <div className="mx-auto max-w-2xl">
                <div className="mb-6">
                    <Link
                        href="/users"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Users
                    </Link>
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                    <div>
                        <h2 className="text-lg font-semibold tracking-tight">New User Account</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Fill in the details below to create a new user.
                        </p>
                    </div>

                    <Form action="/users" method="post" className="mt-6 flex flex-col gap-5">
                        {({ errors, processing }) => (
                            <>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="name" className="text-sm font-medium">
                                        Full Name
                                    </label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        required
                                        autoFocus
                                        placeholder="e.g. Jane Doe"
                                        aria-invalid={Boolean(errors.name)}
                                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                    />
                                    {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="email" className="text-sm font-medium">
                                        Email Address
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        placeholder="jane@example.com"
                                        aria-invalid={Boolean(errors.email)}
                                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                    />
                                    {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="role_access" className="text-sm font-medium">
                                        Role Access
                                    </label>
                                    <select
                                        id="role_access"
                                        name="role_access"
                                        required
                                        defaultValue={DEFAULT_ROLE_ACCESS}
                                        aria-invalid={Boolean(errors.role_access)}
                                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                    >
                                        {roleAccessOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.role_access && (
                                        <p className="text-xs text-destructive">{errors.role_access}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="password" className="text-sm font-medium">
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        required
                                        minLength={8}
                                        defaultValue={defaultPassword}
                                        placeholder="Minimum 8 characters"
                                        aria-invalid={Boolean(errors.password)}
                                        className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Default password: <code className="font-mono">{defaultPassword}</code>
                                    </p>
                                    {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                                </div>

                                <div className="flex items-center justify-end gap-2.5 border-t border-border pt-5">
                                    <Link href="/users" className={buttonVariants({ variant: 'outline' })}>
                                        Cancel
                                    </Link>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? 'Creating...' : 'Create User'}
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </AppLayout>
    );
}
