import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatDate, formatSalary } from '@/lib/utils';
import type { PageProps, Job, Paginated } from '@/types';
import {
    Briefcase, Search, MapPin, Building2, Clock,
    PlusCircle, Filter, DollarSign, Loader2,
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

    // Infinite scroll state
    const [allJobs, setAllJobs] = useState<Job[]>(jobs.data);
    const [nextPage, setNextPage] = useState<number | null>(
        jobs.current_page < jobs.last_page ? jobs.current_page + 1 : null,
    );
    const sentinelRef = useRef<HTMLDivElement>(null);
    const isLoadingRef = useRef(false);

    // Reset list when server-provided filters change (new search applied)
    useEffect(() => {
        setAllJobs(jobs.data);
        setNextPage(jobs.current_page < jobs.last_page ? jobs.current_page + 1 : null);
    }, [filters.search, filters.category]);

    // IntersectionObserver for infinite scroll
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && nextPage && !isLoadingRef.current) {
                    isLoadingRef.current = true;
                    router.reload({
                        only: ['jobs'],
                        data: { page: nextPage, search: filters.search, category: filters.category },
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const newJobs = page.props.jobs as Paginated<Job>;
                            // Only append jobs that aren't already in the list
                            setAllJobs((prev) => {
                                const prevIds = new Set(prev.map(j => j.id));
                                const appends = newJobs.data.filter(j => !prevIds.has(j.id));
                                return [...prev, ...appends];
                            });
                            setNextPage(
                                newJobs.current_page < newJobs.last_page
                                    ? newJobs.current_page + 1
                                    : null,
                            );
                            isLoadingRef.current = false;
                        },
                        onError: () => { isLoadingRef.current = false; },
                    });
                }
            },
            { threshold: 0.1 },
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [nextPage, filters.search, filters.category]);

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
            <Head title="Job Listings" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">
                            {isEmployer ? 'My Job Listings' : 'Job Listings'}
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            {isEmployer
                                ? 'Manage your job listings.'
                                : `${jobs.total} listing(s) found`}
                        </p>
                    </div>
                    {isEmployer && (
                        <Button asChild>
                            <Link href="/jobs/create"><PlusCircle className="h-4 w-4" /> New Listing</Link>
                        </Button>
                    )}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3 items-end">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by title, company or location…"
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
                        <option value="">All Categories</option>
                        {JOB_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                    <Button onClick={applyFilters}><Filter className="h-4 w-4" /> Filter</Button>
                    {(filters.search || filters.category) && (
                        <Button variant="outline" onClick={clearFilters}>Clear</Button>
                    )}
                </div>

                {/* Job List */}
                {allJobs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                        <Briefcase className="h-12 w-12 mb-4 opacity-20" />
                        <p className="text-lg font-medium">No listings found</p>
                        <p className="text-sm mt-1">Try adjusting your search filters.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {allJobs.map((job) => (
                            <Link key={job.id} href={`/jobs/${job.id}`}>
                                <Card className="hover:shadow-md transition-all hover:border-blue-200 cursor-pointer">
                                    <CardContent className="p-5">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-base font-semibold text-foreground">{job.title}</h3>
                                                    {job.category && (
                                                        <Badge variant="info" className="text-xs">{job.category}</Badge>
                                                    )}
                                                    {isEmployer && (
                                                        <Badge variant={job.is_active ? 'success' : 'outline'}>
                                                            {job.is_active ? 'Active' : 'Inactive'}
                                                        </Badge>
                                                    )}                                                    {job.has_applied && !isEmployer && (
                                                        <Badge variant="success" className="text-xs">Applied</Badge>
                                                    )}                                                </div>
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
                                                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{job.job_description}</p>
                                                )}
                                            </div>

                                            {isEmployer && (
                                                <div className="flex gap-2 flex-shrink-0">
                                                    <Button
                                                        variant="outline" size="sm"
                                                        onClick={(e) => { e.preventDefault(); router.visit(`/jobs/${job.id}/edit`); }}
                                                    >
                                                        Edit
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

                {/* Infinite scroll sentinel */}
                <div ref={sentinelRef} className="flex justify-center py-4">
                    {nextPage && (
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
