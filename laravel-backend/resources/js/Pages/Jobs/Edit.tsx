import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Briefcase, Save, Trash2 } from 'lucide-react';
import type { PageProps, Job } from '@/types';
import { router } from '@inertiajs/react';

const JOB_CATEGORIES = [
    'INFORMATION-TECHNOLOGY', 'FINANCE', 'HEALTHCARE', 'EDUCATION',
    'ENGINEERING', 'MARKETING', 'DESIGN', 'SALES', 'LEGAL', 'OTHER',
];

interface JobEditProps extends PageProps {
    job: Job;
    errors?: Record<string, string>;
}

export default function JobEdit({ job, errors = {} }: JobEditProps) {
    const { data, setData, put, processing } = useForm({
        title: job.title,
        company: job.company,
        location: job.location,
        job_description: job.job_description,
        requirements: job.requirements ?? '',
        salary_min: job.salary_min ? String(job.salary_min) : '',
        salary_max: job.salary_max ? String(job.salary_max) : '',
        category: job.category ?? '',
        is_active: job.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/jobs/${job.id}`);
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
            router.delete(`/jobs/${job.id}`);
        }
    };

    return (
        <AppLayout>
            <Head title={`Düzenle: ${job.title}`} />

            <div className="max-w-2xl space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={`/jobs/${job.id}`}><ArrowLeft className="h-4 w-4" /></Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">İlanı Düzenle</h1>
                            <p className="text-muted-foreground text-sm">{job.title}</p>
                        </div>
                    </div>
                    <Button variant="destructive" size="sm" onClick={handleDelete}>
                        <Trash2 className="h-4 w-4" /> İlanı Sil
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5" /> İlan Detayları
                        </CardTitle>
                        <CardDescription>Bilgileri güncelleyin ve kaydedin</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <FormField
                                label="İlan Başlığı *"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                error={errors.title}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Şirket Adı *"
                                    value={data.company}
                                    onChange={(e) => setData('company', e.target.value)}
                                    error={errors.company}
                                />
                                <FormField
                                    label="Konum *"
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
                                    <option value="">Kategori seçin</option>
                                    {JOB_CATEGORIES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Min. Maaş (TL)"
                                    type="number"
                                    value={data.salary_min}
                                    onChange={(e) => setData('salary_min', e.target.value)}
                                    error={errors.salary_min}
                                />
                                <FormField
                                    label="Max. Maaş (TL)"
                                    type="number"
                                    value={data.salary_max}
                                    onChange={(e) => setData('salary_max', e.target.value)}
                                    error={errors.salary_max}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description">İş Tanımı *</Label>
                                <Textarea
                                    id="description"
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
                                    rows={4}
                                    value={data.requirements}
                                    onChange={(e) => setData('requirements', e.target.value)}
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="h-4 w-4 rounded border-border"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium">İlan aktif</label>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button type="submit" disabled={processing} className="flex-1">
                                    <Save className="h-4 w-4" />
                                    {processing ? 'Kaydediliyor…' : 'Değişiklikleri Kaydet'}
                                </Button>
                                <Button type="button" variant="outline" asChild>
                                    <Link href={`/jobs/${job.id}`}>İptal</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
