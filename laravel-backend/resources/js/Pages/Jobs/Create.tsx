import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Briefcase, Save } from 'lucide-react';
import type { PageProps } from '@/types';

const JOB_CATEGORIES = [
    'INFORMATION-TECHNOLOGY', 'FINANCE', 'HEALTHCARE', 'EDUCATION',
    'ENGINEERING', 'MARKETING', 'DESIGN', 'SALES', 'LEGAL', 'OTHER',
];

interface JobFormErrors {
    title?: string;
    company?: string;
    location?: string;
    description?: string;
    requirements?: string;
    salary_min?: string;
    salary_max?: string;
    category?: string;
}

interface JobCreateProps extends PageProps {
    errors?: JobFormErrors;
}

export default function JobCreate({ errors = {} }: JobCreateProps) {
    const { data, setData, post, processing } = useForm({
        title: '',
        company: '',
        location: '',
        job_description: '',
        requirements: '',
        salary_min: '',
        salary_max: '',
        category: '',
        is_active: true,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/jobs');
    };

    return (
        <AppLayout>
            <Head title="Yeni İlan Oluştur" />

            <div className="max-w-2xl space-y-6">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/jobs"><ArrowLeft className="h-4 w-4" /></Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Yeni İş İlanı</h1>
                        <p className="text-muted-foreground text-sm">Detaylı bir ilan oluşturun</p>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5" /> İlan Detayları
                        </CardTitle>
                        <CardDescription>Adayların görüntüleyeceği bilgileri doldurun</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <FormField
                                label="İlan Başlığı *"
                                placeholder="örn: Senior Frontend Developer"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                error={errors.title}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Şirket Adı *"
                                    placeholder="örn: TechCorp A.Ş."
                                    value={data.company}
                                    onChange={(e) => setData('company', e.target.value)}
                                    error={errors.company}
                                />
                                <FormField
                                    label="Konum *"
                                    placeholder="örn: İstanbul / Uzaktan"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    error={errors.location}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="category">Kategori</Label>
                                <select
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="">Kategori seçin (isteğe bağlı)</option>
                                    {JOB_CATEGORIES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                                {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Min. Maaş (TL)"
                                    type="number"
                                    placeholder="30000"
                                    value={data.salary_min}
                                    onChange={(e) => setData('salary_min', e.target.value)}
                                    error={errors.salary_min}
                                />
                                <FormField
                                    label="Max. Maaş (TL)"
                                    type="number"
                                    placeholder="50000"
                                    value={data.salary_max}
                                    onChange={(e) => setData('salary_max', e.target.value)}
                                    error={errors.salary_max}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description">İş Tanımı *</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Pozisyon hakkında detaylı bilgi verin…"
                                    rows={5}
                                    value={data.job_description}
                                    onChange={(e) => setData('job_description', e.target.value)}
                                    className={errors.description ? 'border-destructive' : ''}
                                />
                                {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="requirements">Gereksinimler</Label>
                                <Textarea
                                    id="requirements"
                                    placeholder="Aday için aranan teknik ve kişisel gereksinimler…"
                                    rows={4}
                                    value={data.requirements}
                                    onChange={(e) => setData('requirements', e.target.value)}
                                />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium">
                                    İlanı hemen yayınla
                                </label>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button type="submit" disabled={processing} className="flex-1">
                                    <Save className="h-4 w-4" />
                                    {processing ? 'Kaydediliyor…' : 'İlan Oluştur'}
                                </Button>
                                <Button type="button" variant="outline" asChild>
                                    <Link href="/jobs">İptal</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
