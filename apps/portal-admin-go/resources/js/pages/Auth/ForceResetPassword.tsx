import { Form, router } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

export default function ForceResetPassword() {
    return (
        <AuthLayout
            title="Reset Default Password"
            heading="Set a new password"
            description="You are currently using the default password. Please set a new password to continue."
            footer={
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="font-medium text-foreground hover:underline"
                >
                    Sign out
                </button>
            }
        >
            <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
                <p className="font-semibold">Password reset required</p>
                <p className="mt-0.5 text-xs opacity-90">
                    For your account security, you must replace the default password before accessing the admin portal.
                </p>
            </div>

            <Form action="/force-reset-password" method="put" className="flex flex-col gap-5">
                {({ errors, processing }) => (
                    <>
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
                            {processing ? 'Saving password...' : 'Save New Password'}
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
