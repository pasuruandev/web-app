import { Form, Link } from '@inertiajs/react';

import { Button, buttonVariants } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

interface ResetPasswordProps {
    token: string;
    email: string;
    valid: boolean;
}

export default function ResetPassword({ token, email, valid }: ResetPasswordProps) {
    if (!valid) {
        return (
            <AuthLayout
                title="Reset link expired"
                heading="Reset link invalid or expired"
                description="This password reset link is no longer valid"
            >
                <div className="flex flex-col gap-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        Please request a new password reset link to continue.
                    </p>
                    <Link href="/forgot-password" className={buttonVariants({ className: 'w-full' })}>
                        Request new reset link
                    </Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Reset password"
            heading="Set a new password"
            description="Choose a strong password for your account"
        >
            <Form action="/reset-password" method="post" className="flex flex-col gap-5">
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="token" value={token} />

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email" className="text-sm font-medium">
                                Email Address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                readOnly
                                defaultValue={email}
                                autoComplete="username"
                                aria-invalid={Boolean(errors.email)}
                                className="h-9 w-full rounded-lg border border-input bg-muted/50 px-3 text-sm text-muted-foreground outline-none"
                            />
                            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="password" className="text-sm font-medium">
                                New Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                autoFocus
                                minLength={8}
                                autoComplete="new-password"
                                placeholder="Minimum 8 characters"
                                aria-invalid={Boolean(errors.password)}
                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                            />
                            {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="password_confirmation" className="text-sm font-medium">
                                Confirm New Password
                            </label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                required
                                minLength={8}
                                autoComplete="new-password"
                                placeholder="Re-enter your new password"
                                aria-invalid={Boolean(errors.password_confirmation)}
                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                            />
                            {errors.password_confirmation && (
                                <p className="text-xs text-destructive">{errors.password_confirmation}</p>
                            )}
                        </div>

                        <Button type="submit" className="w-full" disabled={processing}>
                            {processing ? 'Resetting password...' : 'Reset password'}
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
