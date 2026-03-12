import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatDate, formatSalary } from '@/lib/utils';
import type { PageProps, Job, Paginated } from '@/types';
import {
    Briefcase, Search, MapPin, Building2, Clock, ChevronLeft,
    ChevronRight, PlusCircle, Filter, DollarSign,
} from 'lucide-react';

const JOB_CATEGORIES = [
    'INFORMATION-TECHNOLOGY', 'FINANCE', 'HEALTHCARE', 'EDUCATION',
    'ENGINEERING', 'MARKETING', 'DESIGN', 'SALES', 'LEGAL', 'OTHER',
];

interface JobsIndexProps extends PageProps {
    jobs: Paginated<Job>;
    filters: { search?: string; category?: string };
}

export default function JobsIndex({ auth, jobs, filters }: JobsIndexProps) {
    const isEmployer = auth.user?.role === 'EMPLOYER';
    const [search, setSearch] = useState(filters.search ?? '');
    const [category, setCategory] = useState(filters.category ?? '');

    const applyFilters = () => {
        router.get('/jobs', { search, category }, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        router.get('/jobs', {}, { preserveState: true, replace: true });
    };

    return (
        <AppLayout>
            <Head title="İş İlanları" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {isEmployer ? 'İş İlanlarım' : 'İş İlanları'}
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            {isEmployer
                                ? 'Oluşturduğunuz ilanları yönetin.'
                                : `${jobs.total} ilan listeleniyor`}
                        </p>
                    </div>
                    {isEmployer && (
                        <Button asChild>
                            <Link href="/jobs/create"><PlusCircle className="h-4 w-4" /> Yeni İlan</Link>
                        </Button>
                    )}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3 items-end">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="İlan, şirket veya şehir ara…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                            className="pl-9"
                        />
                    </div>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                        <option value="">Tüm Kategoriler</option>
                        {JOB_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                    <Button onClick={applyFilters}><Filter className="h-4 w-4" /> Filtrele</Button>
                    {(filters.search || filters.category) && (
                        <Button variant="outline" onClick={clearFilters}>Temizle</Button>
                    )}
                </div>

                {/* Job List */}
                {jobs.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                        <Briefcase className="h-12 w-12 mb-4 opacity-20" />
                        <p className="text-lg font-medium">İlan bulunamadı</p>
                        <p className="text-sm mt-1">Arama kriterlerinizi değiştirmeyi deneyin.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {jobs.data.map((job) => (
                            <Link key={job.id} href={`/jobs/${job.id}`}>
                                <Card className="hover:shadow-md transition-all hover:border-blue-200 cursor-pointer">
                                    <CardContent className="p-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-base font-semibold text-gray-900">{job.title}</h3>
                                                    {job.category && (
                                                        <Badge variant="info" className="text-xs">{job.category}</Badge>
                                                    )}
                                                    {isEmployer && (
                                                        <Badge variant={job.is_active ? 'success' : 'outline'}>
                                                            {job.is_active ? 'Aktif' : 'Pasif'}
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                                                    <span className="flex items-center gap-1.5">
                                                        <Building2 className="h-3.5 w-3.5" />{job.company}
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <MapPin className="h-3.5 w-3.5" />{job.location}
                                                    </span>
                                                    {(job.salary_min || job.salary_max) && (
                                                        <span className="flex items-center gap-1.5">
                                                            <DollarSign className="h-3.5 w-3.5" />
                                                            {formatSalary(job.salary_min, job.salary_max)}
                                                        </span>
                                                    )}
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock className="h-3.5 w-3.5" />{formatDate(job.created_at)}
                                                    </span>
                                                </div>
                                                {job.job_description && (
                                                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{job.job_description}</p>
                                                )}
                                            </div>

                                            {isEmployer && (
                                                <div className="flex gap-2 flex-shrink-0">
                                                    <Button
                                                        variant="outline" size="sm"
                                                        onClick={(e) => { e.preventDefault(); router.visit(`/jobs/${job.id}/edit`); }}
                                                    >
                                                        Düzenle
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {jobs.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2">
                        <Button
                            variant="outline" size="sm"
                            disabled={jobs.current_page === 1}
                            onClick={() => router.get('/jobs', { ...filters, page: jobs.current_page - 1 })}
                        >
                            <ChevronLeft className="h-4 w-4" /> Önceki
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            {jobs.current_page} / {jobs.last_page}
                        </span>
                        <Button
                            variant="outline" size="sm"
                            disabled={jobs.current_page === jobs.last_page}
                            onClick={() => router.get('/jobs', { ...filters, page: jobs.current_page + 1 })}
                        >
                            Sonraki <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
