import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UserPlus, Briefcase, User, AlertCircle } from 'lucide-react';

interface RegisterProps {
    errors?: Record<string, string>;
}

export default function Register({ errors = {} }: RegisterProps) {
    const initialRole = (new URLSearchParams(window.location.search).get('role') ?? 'JOB_SEEKER') as 'JOB_SEEKER' | 'EMPLOYER';
    const { data, setData, post, processing } = useForm({
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: initialRole,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            <div className="w-full max-w-md mt-6">
                <Card className="shadow-lg border-0 ring-1 ring-border">
                    <CardHeader className="text-center pb-4">
                        <CardTitle className="text-2xl font-bold">Create an Account</CardTitle>
                        <CardDescription>Join KUBICV today</CardDescription>
                    </CardHeader>

                    <CardContent>
                        {errors.general && (
                            <Alert variant="destructive" className="mb-4">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{errors.general}</AlertDescription>
                            </Alert>
                        )}

                        {/* Role selector */}
                        <div className="mb-6 grid grid-cols-2 gap-3">
                            {(
                                [
                                    { value: 'JOB_SEEKER', label: 'Job Seeker', desc: 'Upload CV, find jobs', Icon: User },
                                    { value: 'EMPLOYER', label: 'Employer', desc: 'Post jobs, find candidates', Icon: Briefcase },
                                ] as const
                            ).map(({ value, label, desc, Icon }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setData('role', value)}
                                    className={`flex flex-col items-center gap-1 rounded-xl border-2 p-4 text-center transition-all ${data.role === value
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                                        : 'border-border hover:border-border/80 text-muted-foreground'
                                        }`}
                                >
                                    <Icon className="h-6 w-6" />
                                    <span className="font-semibold text-sm">{label}</span>
                                    <span className="text-xs opacity-75">{desc}</span>
                                </button>
                            ))}
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <FormField
                                label="Username"
                                id="username"
                                type="text"
                                placeholder="Enter your name"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                error={errors.username}
                                autoFocus
                            />

                            <FormField
                                label="Email"
                                id="email"
                                type="email"
                                placeholder="example@mail.com"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                error={errors.email}
                                autoComplete="email"
                            />

                            <FormField
                                label="Password"
                                id="password"
                                type="password"
                                placeholder="At least 8 characters"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                                autoComplete="new-password"
                            />

                            <FormField
                                label="Confirm Password"
                                id="password_confirmation"
                                type="password"
                                placeholder="Repeat your password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                error={errors.password_confirmation}
                                autoComplete="new-password"
                            />

                            <Button type="submit" className="w-full" disabled={processing}>
                                <UserPlus className="h-4 w-4" />
                                {processing ? 'Creating account…' : 'Create Account'}
                            </Button>
                        </form>
                    </CardContent>

                    <CardFooter className="justify-center text-sm text-muted-foreground">
                        Already have an account?&nbsp;
                        <Link href="/login" className="font-medium text-blue-600 hover:underline">
                            Sign in
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </GuestLayout>
    );
}
