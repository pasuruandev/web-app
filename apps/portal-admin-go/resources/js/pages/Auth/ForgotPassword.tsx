import { Form, Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

export default function ForgotPassword() {
    return (
        <AuthLayout
            title="Forgot password"
            heading="Reset your password"
            description="Enter your email address and we will send you a reset link"
            footer={
                <>
                    Remember your password?{' '}
                    <Link href="/login" className="font-medium text-primary hover:underline">
                        Back to sign in
                    </Link>
                </>
            }
        >
            <Form action="/forgot-password" method="post" className="flex flex-col gap-5">
                {({ errors, processing }) => (
                    <>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email" className="text-sm font-medium">
                                Email Address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="username"
                                placeholder="you@example.com"
                                aria-invalid={Boolean(errors.email)}
                                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
                            />
                            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                        </div>

                        <Button type="submit" className="w-full" disabled={processing}>
                            {processing ? 'Sending link...' : 'Email password reset link'}
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
