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
    const { data, setData, post, processing } = useForm({
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'JOB_SEEKER' as 'JOB_SEEKER' | 'EMPLOYER',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <GuestLayout>
            <Head title="Kayıt Ol" />

            <div className="w-full max-w-md mt-6">
                <Card className="shadow-lg border-0 ring-1 ring-gray-200">
                    <CardHeader className="text-center pb-4">
                        <CardTitle className="text-2xl font-bold">Hesap Oluşturun</CardTitle>
                        <CardDescription>TalentBridge'e katılmak için kayıt olun</CardDescription>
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
                                    { value: 'JOB_SEEKER', label: 'İş Arayan', desc: 'CV yükle, iş bul', Icon: User },
                                    { value: 'EMPLOYER', label: 'İşveren', desc: 'İlan yayınla, aday bul', Icon: Briefcase },
                                ] as const
                            ).map(({ value, label, desc, Icon }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setData('role', value)}
                                    className={`flex flex-col items-center gap-1 rounded-xl border-2 p-4 text-center transition-all ${data.role === value
                                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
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
                                label="Kullanıcı Adı"
                                id="username"
                                type="text"
                                placeholder="adınızı girin"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                error={errors.username}
                                autoFocus
                            />

                            <FormField
                                label="E-posta"
                                id="email"
                                type="email"
                                placeholder="ornek@mail.com"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                error={errors.email}
                                autoComplete="email"
                            />

                            <FormField
                                label="Şifre"
                                id="password"
                                type="password"
                                placeholder="En az 8 karakter"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                                autoComplete="new-password"
                            />

                            <FormField
                                label="Şifre Tekrarı"
                                id="password_confirmation"
                                type="password"
                                placeholder="Şifrenizi tekrar girin"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                error={errors.password_confirmation}
                                autoComplete="new-password"
                            />

                            <Button type="submit" className="w-full" disabled={processing}>
                                <UserPlus className="h-4 w-4" />
                                {processing ? 'Kayıt yapılıyor…' : 'Hesap Oluştur'}
                            </Button>
                        </form>
                    </CardContent>

                    <CardFooter className="justify-center text-sm text-gray-600">
                        Zaten hesabınız var mı?&nbsp;
                        <Link href="/login" className="font-medium text-blue-600 hover:underline">
                            Giriş yapın
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </GuestLayout>
    );
}
