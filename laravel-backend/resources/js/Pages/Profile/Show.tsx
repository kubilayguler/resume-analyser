import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatDate } from '@/lib/utils';
import type { PageProps, User } from '@/types';
import {
    User as UserIcon, Mail, Phone, MapPin, Linkedin, Briefcase,
    Save, CheckCircle2, Calendar, Shield,
} from 'lucide-react';

interface ProfileProps extends PageProps {
    errors?: Record<string, string>;
}

export default function Profile({ auth, errors = {}, flash }: ProfileProps) {
    const user = auth.user!;
    const isEmployer = user.role === 'EMPLOYER';

    const { data, setData, put, processing } = useForm({
        username: user.username ?? '',
        title: user.title ?? '',
        bio: user.bio ?? '',
        location: user.location ?? '',
        phone: user.phone ?? '',
        linkedin_url: user.linkedin_url ?? '',
        is_open_to_work: user.is_open_to_work ?? false,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put('/users/profile');
    };

    return (
        <AppLayout>
            <Head title="Profilim" />

            <div className="max-w-2xl space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Profil Ayarları</h1>
                    <p className="text-muted-foreground mt-1">Kişisel bilgilerinizi güncelleyin</p>
                </div>

                {/* Profile Summary Card */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-2xl font-bold uppercase">
                                {user.username?.[0] ?? '?'}
                            </div>
                            <div>
                                <p className="text-lg font-semibold">{user.username}</p>
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Mail className="h-3.5 w-3.5" /> {user.email}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                    <Badge variant={isEmployer ? 'info' : 'success'}>
                                        <Briefcase className="h-3 w-3 mr-1" />
                                        {isEmployer ? 'İşveren' : 'İş Arayan'}
                                    </Badge>
                                    {!isEmployer && user.is_open_to_work && (
                                        <Badge variant="success">
                                            <CheckCircle2 className="h-3 w-3 mr-1" /> İş Arıyor
                                        </Badge>
                                    )}
                                    {user.created_at && (
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {formatDate(user.created_at)} tarihinden beri üye
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Edit Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <UserIcon className="h-5 w-5" /> Bilgileri Düzenle
                        </CardTitle>
                        <CardDescription>Ad, unvan, biyografi ve iletişim bilgilerinizi güncelleyin</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <FormField
                                label="Kullanıcı Adı *"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                error={errors.username}
                            />

                            <FormField
                                label="Unvan / Pozisyon"
                                placeholder={isEmployer ? 'örn: İK Uzmanı' : 'örn: Frontend Developer'}
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                error={errors.title}
                            />

                            <div className="space-y-1.5">
                                <Label htmlFor="bio">Biyografi</Label>
                                <Textarea
                                    id="bio"
                                    placeholder={isEmployer
                                        ? 'Şirketiniz hakkında kısa bir açıklama yazın…'
                                        : 'Kendinizi tanıtın, deneyimlerinizi ve hedeflerinizi paylaşın…'}
                                    rows={4}
                                    value={data.bio}
                                    onChange={(e) => setData('bio', e.target.value)}
                                />
                                {errors.bio && <p className="text-xs text-destructive">{errors.bio}</p>}
                            </div>

                            <Separator />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Şehir / Konum"
                                    placeholder="örn: İstanbul"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    error={errors.location}
                                />
                                <FormField
                                    label="Telefon"
                                    type="tel"
                                    placeholder="+90 555 000 00 00"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    error={errors.phone}
                                />
                            </div>

                            <FormField
                                label="LinkedIn URL"
                                type="url"
                                placeholder="https://linkedin.com/in/kullaniciadi"
                                value={data.linkedin_url}
                                onChange={(e) => setData('linkedin_url', e.target.value)}
                                error={errors.linkedin_url}
                            />

                            {!isEmployer && (
                                <>
                                    <Separator />
                                    <div className="flex items-center justify-between rounded-lg border p-4">
                                        <div>
                                            <p className="font-medium text-sm">İş Arıyorum</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                İşverenler profilinizi görüntüleyebilir
                                            </p>
                                        </div>
                                        <label className="relative inline-flex cursor-pointer items-center">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={data.is_open_to_work}
                                                onChange={(e) => setData('is_open_to_work', e.target.checked)}
                                            />
                                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
                                        </label>
                                    </div>
                                </>
                            )}

                            <Button type="submit" disabled={processing} className="w-full">
                                <Save className="h-4 w-4" />
                                {processing ? 'Kaydediliyor…' : 'Değişiklikleri Kaydet'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Account Security */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Shield className="h-4 w-4" /> Hesap Güvenliği
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium">E-posta Adresi</p>
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                            <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> Doğrulandı</Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
