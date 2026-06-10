import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LogIn, AlertCircle } from 'lucide-react';

interface LoginProps {
    errors?: { email?: string; password?: string; general?: string };
}

export default function Login({ errors = {} }: LoginProps) {
    const { data, setData, post, processing } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) return;
        post('/login');
    };

    return (
        <GuestLayout>
            <Head title="Login" />

            <div className="w-full max-w-md mt-6">
                <Card className="shadow-lg border-0 ring-1 ring-border">
                    <CardHeader className="text-center pb-4">
                        <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
                        <CardDescription>Sign in to your account</CardDescription>
                    </CardHeader>

                    <CardContent>
                        {errors.general && (
                            <Alert variant="destructive" className="mb-4">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{errors.general}</AlertDescription>
                            </Alert>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <FormField
                                label="Email"
                                id="email"
                                type="email"
                                placeholder="example@mail.com"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                error={errors.email}
                                autoComplete="email"
                                autoFocus
                            />

                            <FormField
                                label="Password"
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                                autoComplete="current-password"
                            />

                            <div className="flex items-center gap-2">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-border text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="remember" className="text-sm text-muted-foreground">
                                    Remember me
                                </label>
                            </div>

                            <Button type="submit" className="w-full" disabled={processing}>
                                <LogIn className="h-4 w-4" />
                                {processing ? 'Signing in…' : 'Sign In'}
                            </Button>
                        </form>
                    </CardContent>

                    <CardFooter className="justify-center text-sm text-muted-foreground">
                        Don't have an account?&nbsp;
                        <Link href="/register" className="font-medium text-blue-600 hover:underline">
                            Sign up
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </GuestLayout>
    );
}
