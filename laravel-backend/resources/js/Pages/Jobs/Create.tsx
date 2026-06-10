import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page/PageHeader';
import { PageShell } from '@/components/page/PageShell';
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
            <Head title="Post a New Job" />

            <PageShell width="narrow">
                <PageHeader
                    title="New Job Listing"
                    description="Create a detailed job listing"
                    actions={
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/jobs"><ArrowLeft className="h-4 w-4" /> Back</Link>
                        </Button>
                    }
                />

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Briefcase className="h-5 w-5" /> Listing Details
                        </CardTitle>
                        <CardDescription>Fill in the information candidates will see</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <FormField
                                label="Job Title *"
                                placeholder="e.g. Senior Frontend Developer"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                error={errors.title}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Company Name *"
                                    placeholder="e.g. TechCorp Inc."
                                    value={data.company}
                                    onChange={(e) => setData('company', e.target.value)}
                                    error={errors.company}
                                />
                                <FormField
                                    label="Location *"
                                    placeholder="e.g. Istanbul / Remote"
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    error={errors.location}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="category">Category</Label>
                                <select
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="">Select category (optional)</option>
                                    {JOB_CATEGORIES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                                {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Min. Salary"
                                    type="number"
                                    placeholder="30000"
                                    value={data.salary_min}
                                    onChange={(e) => setData('salary_min', e.target.value)}
                                    error={errors.salary_min}
                                />
                                <FormField
                                    label="Max. Salary"
                                    type="number"
                                    placeholder="50000"
                                    value={data.salary_max}
                                    onChange={(e) => setData('salary_max', e.target.value)}
                                    error={errors.salary_max}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description">Job Description *</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Provide detailed information about the role…"
                                    rows={5}
                                    value={data.job_description}
                                    onChange={(e) => setData('job_description', e.target.value)}
                                    className={errors.description ? 'border-destructive' : ''}
                                />
                                {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="requirements">Requirements</Label>
                                <Textarea
                                    id="requirements"
                                    placeholder="Technical and personal requirements for candidates…"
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
                                    className="h-4 w-4 rounded border-border"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium">
                                    Publish listing immediately
                                </label>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <Button type="submit" disabled={processing} className="flex-1">
                                    <Save className="h-4 w-4" />
                                    {processing ? 'Saving…' : 'Create Listing'}
                                </Button>
                                <Button type="button" variant="outline" asChild>
                                    <Link href="/jobs">Cancel</Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </PageShell>
        </AppLayout>
    );
}
