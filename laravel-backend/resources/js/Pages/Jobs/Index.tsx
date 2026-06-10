import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/page/EmptyState';

import { PageShell } from '@/components/page/PageShell';
import { formatDate, formatSalary } from '@/lib/utils';
import type { PageProps, Job, Paginated } from '@/types';
import {
    Briefcase, Search, MapPin, Building2, Clock,
    PlusCircle, Filter, DollarSign, Loader2, Bookmark,
    ChevronDown, MoreVertical, Trash2, Edit2, Users,
    Sparkles, CalendarDays, ChevronLeft, ChevronRight,
    FileEdit, Eye, TrendingUp,
} from 'lucide-react';

type QueryParams = Record<string, string | string[] | number | boolean | undefined>;

const JOB_CATEGORIES = [
    'INFORMATION-TECHNOLOGY', 'FINANCE', 'HEALTHCARE', 'EDUCATION',
    'ENGINEERING', 'MARKETING', 'DESIGN', 'SALES', 'LEGAL', 'OTHER',
];

const DEPARTMENTS = [
    'All Departments', 'Engineering', 'Design', 'Marketing',
    'Sales', 'Finance', 'HR', 'Legal', 'Operations',
];

const EXPERIENCE_LEVELS = ['Entry', 'Mid-Level', 'Senior', 'Lead'];

interface JobsIndexProps extends PageProps {
    jobs: Paginated<Job>;
    filters: {
        search?: string;
        category?: string;
        location?: string;
        jobType?: string[];
        experience?: string;
        remoteOnly?: string;
        sort?: string;
        status?: string[];
        date?: string;
        workPreference?: string[];
        sector?: string;
        department?: string;
        education?: string;
        language?: string;
    };
}

// ─── Employer: Dropdown Menu ───────────────────────────────────────────────
function JobActionMenu({ job }: { job: Job }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={(e) => { e.preventDefault(); setOpen(v => !v); }}
                className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
                <MoreVertical className="h-4 w-4" />
            </button>
            {open && (
                <div className="absolute right-0 top-8 z-50 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 text-sm">
                    <button
                        className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-gray-50 text-gray-700 transition-colors"
                        onClick={(e) => { e.preventDefault(); router.visit(`/jobs/${job.id}`); setOpen(false); }}
                    >
                        <Eye className="h-3.5 w-3.5 text-gray-400" /> View Listing
                    </button>
                    <button
                        className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-gray-50 text-gray-700 transition-colors"
                        onClick={(e) => { e.preventDefault(); router.visit(`/jobs/${job.id}/edit`); setOpen(false); }}
                    >
                        <Edit2 className="h-3.5 w-3.5 text-gray-400" /> Edit
                    </button>
                    <div className="border-t border-gray-100 my-1" />
                    <button
                        className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-red-50 text-red-600 transition-colors"
                        onClick={(e) => {
                            e.preventDefault();
                            if (confirm('Delete this listing?')) {
                                router.delete(`/jobs/${job.id}`);
                            }
                            setOpen(false);
                        }}
                    >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                </div>
            )}
        </div>
    );
}

// ─── Employer: Stat Column ─────────────────────────────────────────────────
function StatCol({ label, value, highlight }: { label: string; value: number | string; highlight?: boolean }) {
    return (
        <div className={`flex flex-col items-center min-w-[72px] px-4 ${highlight ? 'text-blue-600' : 'text-gray-700'}`}>
            <span className="text-[10px] font-semibold tracking-widest uppercase text-gray-400 mb-1">{label}</span>
            <span className={`text-xl font-bold ${highlight ? 'text-blue-600' : 'text-gray-800'}`}>{value}</span>
        </div>
    );
}

// ─── Employer: Job Card ────────────────────────────────────────────────────
function EmployerJobCard({ job }: { job: Job }) {
    const isDraft = !job.is_active && job.status === 'DRAFT';
    const isClosed = !job.is_active && job.status !== 'DRAFT';

    return (
        <div className={`bg-white rounded-2xl border transition-all duration-200 ${isDraft
            ? 'border-dashed border-gray-200 opacity-70'
            : 'border-gray-100 hover:border-blue-200 hover:shadow-md'
            }`}>
            <div className="flex items-center gap-4 p-5">
                {/* Logo */}
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border ${isDraft ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-100'
                    }`}>
                    <Building2 className={`h-5 w-5 ${isDraft ? 'text-gray-300' : 'text-blue-400'}`} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        {isDraft ? (
                            <span className="text-base font-semibold text-gray-400">{job.title}</span>
                        ) : (
                            <Link
                                href={`/jobs/${job.id}`}
                                className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                            >
                                {job.title}
                            </Link>
                        )}

                        {isDraft ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-amber-50 text-amber-600 border border-amber-100 uppercase">
                                Draft
                            </span>
                        ) : job.is_active ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-green-50 text-green-600 border border-green-100 uppercase">
                                Active
                            </span>
                        ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-gray-100 text-gray-500 uppercase">
                                Closed
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-400 flex-wrap">
                        {job.location && (
                            <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />{job.location}
                            </span>
                        )}
                        {isDraft ? (
                            <span className="flex items-center gap-1 italic">
                                <Edit2 className="h-3 w-3" />Last edited {formatDate(job.updated_at ?? job.created_at)}
                            </span>
                        ) : (
                            <span className="flex items-center gap-1">
                                <CalendarDays className="h-3 w-3" />Posted {formatDate(job.created_at)}
                            </span>
                        )}
                        {(job.salary_min || job.salary_max) && (
                            <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />{formatSalary(job.salary_min, job.salary_max)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Stats — only for active/closed */}
                {!isDraft ? (
                    <div className="hidden sm:flex items-center divide-x divide-gray-100 border-l border-gray-100 ml-2">
                        <StatCol label="Applied" value={job.applications_count ?? 0} />
                        <StatCol label="Shortlisted" value={job.shortlisted_count ?? 0} highlight />
                        <StatCol label="Interviews" value={job.interviews_count ?? 0} />
                        <StatCol label="Assessments" value={job.assessments_count ?? 0} />
                        <StatCol label="Rejected" value={job.rejected_count ?? 0} />
                    </div>
                ) : (
                    <div className="hidden sm:flex items-center gap-2 ml-2">
                        <Button
                            size="sm"
                            className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 h-8 shadow-none border-none"
                            onClick={(e) => { e.preventDefault(); router.visit(`/jobs/${job.id}/edit`); }}
                        >
                            Finish Draft
                        </Button>
                        <button
                            className="p-1.5 rounded-md hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors"
                            onClick={(e) => {
                                e.preventDefault();
                                if (confirm('Delete this draft?')) router.delete(`/jobs/${job.id}`);
                            }}
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Action menu — only for non-drafts */}
                {!isDraft && <JobActionMenu job={job} />}
            </div>
        </div>
    );
}

// ─── Employer: Pagination ──────────────────────────────────────────────────
function Pagination({
    currentPage, lastPage, onPage,
}: { currentPage: number; lastPage: number; onPage: (p: number) => void }) {
    if (lastPage <= 1) return null;

    const pages: (number | '…')[] = [];
    if (lastPage <= 7) {
        for (let i = 1; i <= lastPage; i++) pages.push(i);
    } else {
        pages.push(1);
        if (currentPage > 3) pages.push('…');
        for (let i = Math.max(2, currentPage - 1); i <= Math.min(lastPage - 1, currentPage + 1); i++) {
            pages.push(i);
        }
        if (currentPage < lastPage - 2) pages.push('…');
        pages.push(lastPage);
    }

    return (
        <div className="flex items-center justify-center gap-1 mt-8">
            <button
                disabled={currentPage === 1}
                onClick={() => onPage(currentPage - 1)}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500 transition-colors"
            >
                <ChevronLeft className="h-4 w-4" />
            </button>
            {pages.map((p, i) =>
                p === '…' ? (
                    <span key={`ellipsis-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                ) : (
                    <button
                        key={p}
                        onClick={() => onPage(p as number)}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${p === currentPage
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'hover:bg-gray-100 text-gray-600'
                            }`}
                    >
                        {p}
                    </button>
                )
            )}
            <button
                disabled={currentPage === lastPage}
                onClick={() => onPage(currentPage + 1)}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed text-gray-500 transition-colors"
            >
                <ChevronRight className="h-4 w-4" />
            </button>
        </div>
    );
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function JobsIndex({ auth, jobs, filters }: JobsIndexProps) {
    const isEmployer = auth.user?.role === 'EMPLOYER';
    const safeFilters = Array.isArray(filters) ? {} : (filters || {});

    // ── Shared state ─────────────────────────────────────────────────────
    const [search, setSearch] = useState(safeFilters.search ?? '');
    const [category, setCategory] = useState(safeFilters.category ?? '');
    const [sort, setSort] = useState(safeFilters.sort ?? 'newest'); // BUG FIX: was typeof/comma syntax
    const [location, setLocation] = useState(safeFilters.location ?? '');

    // ── Employer-specific filter state ────────────────────────────────────
    const [empStatus, setEmpStatus] = useState<string[]>(safeFilters.status ?? []);
    const [empDepartment, setEmpDepartment] = useState(safeFilters.department ?? '');
    const [empExperience, setEmpExperience] = useState<string[]>(
        safeFilters.experience ? [safeFilters.experience] : [],
    );

    // ── Candidate-specific filter state ──────────────────────────────────
    const [jobTypes, setJobTypes] = useState<string[]>(safeFilters.jobType ?? []);
    const [experience, setExperience] = useState(safeFilters.experience ?? 'All Levels');
    const [date, setDate] = useState(safeFilters.date ?? 'Any Time');
    const [workPreferences, setWorkPreferences] = useState<string[]>(safeFilters.workPreference ?? []);
    const [sector, setSector] = useState(safeFilters.sector ?? '');
    const [department, setDepartment] = useState(safeFilters.department ?? '');
    const [education, setEducation] = useState(safeFilters.education ?? 'All Levels');
    const [language, setLanguage] = useState(safeFilters.language ?? '');
    const [remoteOnly, setRemoteOnly] = useState(safeFilters.remoteOnly === 'true');

    // ── Candidate infinite scroll state ──────────────────────────────────
    const [allJobs, setAllJobs] = useState<Job[]>(jobs.data);
    const [nextPage, setNextPage] = useState<number | null>(
        jobs.current_page < jobs.last_page ? jobs.current_page + 1 : null,
    );
    const sentinelRef = useRef<HTMLDivElement>(null);
    const isLoadingRef = useRef(false);

    const filterDeps = [
        safeFilters.search, safeFilters.category, safeFilters.location,
        safeFilters.jobType, safeFilters.experience, safeFilters.remoteOnly,
        safeFilters.status, safeFilters.sort, safeFilters.date,
        safeFilters.workPreference, safeFilters.sector, safeFilters.department,
        safeFilters.education, safeFilters.language,
    ];

    // Reset list when server-provided filters change (new search applied)
    useEffect(() => {
        setAllJobs(jobs.data);
        setNextPage(jobs.current_page < jobs.last_page ? jobs.current_page + 1 : null);
    }, filterDeps); // eslint-disable-line

    // IntersectionObserver for candidate infinite scroll
    useEffect(() => {
        if (isEmployer) return;
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && nextPage && !isLoadingRef.current) {
                    isLoadingRef.current = true;
                    router.get(
                        '/jobs',
                        {
                            page: nextPage,
                            search: safeFilters.search,
                            category: safeFilters.category,
                            location: safeFilters.location,
                            jobType: safeFilters.jobType,
                            experience: safeFilters.experience,
                            remoteOnly: safeFilters.remoteOnly,
                            sort: safeFilters.sort, // BUG FIX: was "safeFilters.status, safeFilters.sort"
                            date: safeFilters.date,
                            workPreference: safeFilters.workPreference,
                            sector: safeFilters.sector,
                            department: safeFilters.department,
                            education: safeFilters.education,
                            language: safeFilters.language,
                        },
                        {
                            only: ['jobs'],
                            preserveState: true,
                            preserveScroll: true,
                            onSuccess: (page) => {
                                const newJobs = page.props.jobs as Paginated<Job>;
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
                        },
                    );
                }
            },
            { threshold: 0.1 },
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [isEmployer, nextPage, ...filterDeps]); // eslint-disable-line

    // ── Apply filters ─────────────────────────────────────────────────────
    const applyFilters = () => {
        const query: QueryParams = { search, category, location, sort };

        if (isEmployer) {
            if (empStatus.length > 0) query.status = empStatus;
            if (empDepartment) query.department = empDepartment;
            if (empExperience.length > 0) query.experience = empExperience[0];
        } else {
            if (empStatus.length > 0) query.status = empStatus;
            if (jobTypes.length > 0) query.jobType = jobTypes;
            if (workPreferences.length > 0) query.workPreference = workPreferences;
            if (experience !== 'All Levels') query.experience = experience;
            if (education !== 'All Levels') query.education = education;
            if (remoteOnly) query.remoteOnly = 'true';
            if (date !== 'Any Time') query.date = date;
            if (sector) query.sector = sector;
            if (department) query.department = department;
            if (language) query.language = language;
        }

        // Remove empty values from URL
        Object.keys(query).forEach(key => {
            const v = query[key];
            if (v === '' || v === 'Any Time' || v === 'All Levels' || (Array.isArray(v) && v.length === 0)) {
                delete query[key];
            }
        });

        router.get('/jobs', query, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setSearch(''); setCategory(''); setLocation(''); setSort('newest');
        setEmpStatus([]); setEmpDepartment(''); setEmpExperience([]);
        setJobTypes([]); setExperience('All Levels'); setRemoteOnly(false);
        setDate('Any Time'); setWorkPreferences([]); setSector('');
        setDepartment(''); setEducation('All Levels'); setLanguage('');
        router.get('/jobs', {}, { preserveState: true, replace: true });
    };

    const goToPage = (page: number) => {
        const query: QueryParams = {
            page, search: safeFilters.search, category: safeFilters.category,
            location: safeFilters.location, sort: safeFilters.sort,
        };
        if (safeFilters.status?.length) query.status = safeFilters.status;
        if (safeFilters.department) query.department = safeFilters.department;
        if (safeFilters.experience) query.experience = safeFilters.experience;
        router.get('/jobs', query, { preserveState: true, replace: true });
    };

    // ── Toggle helpers ────────────────────────────────────────────────────
    const toggleEmpStatus = (s: string) =>
        setEmpStatus(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

    const toggleEmpExperience = (l: string) =>
        setEmpExperience(prev => prev.includes(l) ? prev.filter(x => x !== l) : [...prev, l]);

    // ─────────────────────────────────────────────────────────────────────
    // EMPLOYER RENDER
    // ─────────────────────────────────────────────────────────────────────
    if (isEmployer) {
        return (
            <AppLayout>
                <Head title="My Job Listings" />
                <PageShell>
                    <div className="w-full max-w-7xl mx-auto">

                        {/* Header */}
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
                                <p className="text-sm text-gray-500 mt-1">
                                    Manage and monitor your active job openings across all departments.
                                </p>
                            </div>
                            <Button
                                asChild
                                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 h-10 shadow-none border-none gap-2"
                            >
                                <Link href="/jobs/create">
                                    <PlusCircle className="h-4 w-4" /> New Listing
                                </Link>
                            </Button>
                        </div>

                        <div className="flex gap-8">
                            {/* ── Left Sidebar ── */}
                            <div className="w-52 shrink-0">
                                <div className="space-y-6">
                                    {/* Search title */}
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search job titles..."
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white placeholder:text-gray-400 transition-all"
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && applyFilters()}
                                        />
                                    </div>

                                    {/* Search city */}
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search city..."
                                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white placeholder:text-gray-400 transition-all"
                                            value={location}
                                            onChange={e => setLocation(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && applyFilters()}
                                        />
                                    </div>

                                    <div className="h-px bg-gray-100" />

                                    {/* Filter heading */}
                                    <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400">
                                        Filter Listings
                                    </p>

                                    {/* Status */}
                                    <div>
                                        <p className="text-xs font-semibold text-gray-600 mb-3">Status</p>
                                        <div className="space-y-2.5">
                                            {[
                                                { label: 'Active', value: 'ACTIVE' },
                                                { label: 'Drafts', value: 'DRAFT' },
                                                { label: 'Closed', value: 'CLOSED' },
                                            ].map(({ label, value }) => (
                                                <label key={value} className="flex items-center gap-2.5 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={empStatus.includes(value)}
                                                        onChange={() => toggleEmpStatus(value)}
                                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                    <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                                                        {label}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Department */}
                                    <div>
                                        <p className="text-xs font-semibold text-gray-600 mb-3">Department</p>
                                        <div className="relative">
                                            <select
                                                value={empDepartment || 'All Departments'}
                                                onChange={e => setEmpDepartment(e.target.value === 'All Departments' ? '' : e.target.value)}
                                                className="w-full rounded-xl border border-gray-200 bg-white text-sm text-gray-700 py-2.5 pl-3 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all cursor-pointer"
                                            >
                                                {DEPARTMENTS.map(d => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Experience Level */}
                                    <div>
                                        <p className="text-xs font-semibold text-gray-600 mb-3">Experience Level</p>
                                        <div className="flex flex-wrap gap-2">
                                            {EXPERIENCE_LEVELS.map(lvl => (
                                                <button
                                                    key={lvl}
                                                    onClick={() => toggleEmpExperience(lvl)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${empExperience.includes(lvl)
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600'
                                                        }`}
                                                >
                                                    {lvl}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Apply */}
                                    <Button
                                        className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold h-10 shadow-none border-none"
                                        onClick={applyFilters}
                                    >
                                        Apply Filters
                                    </Button>

                                    {(safeFilters.search || safeFilters.location || (safeFilters.status?.length ?? 0) > 0 || safeFilters.department || safeFilters.experience) && (
                                        <button
                                            className="w-full text-sm text-gray-400 hover:text-gray-600 transition-colors"
                                            onClick={clearFilters}
                                        >
                                            Clear all filters
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* ── Main Content ── */}
                            <div className="flex-1 min-w-0">
                                {/* Sort bar */}
                                <div className="flex items-center justify-between mb-5">
                                    <p className="text-sm text-gray-500">
                                        <span className="text-gray-900 font-semibold">{jobs.total}</span> listings found
                                    </p>
                                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                        <span>Sort by:</span>
                                        <select
                                            value={sort}
                                            onChange={e => {
                                                setSort(e.target.value);
                                                const q: QueryParams = {
                                                    search: safeFilters.search,
                                                    location: safeFilters.location,
                                                    sort: e.target.value,
                                                };
                                                if (safeFilters.status?.length) q.status = safeFilters.status;
                                                router.get('/jobs', q, { preserveState: true, replace: true });
                                            }}
                                            className="font-semibold text-gray-800 border-none bg-transparent focus:ring-0 appearance-none pr-5 cursor-pointer"
                                        >
                                            <option value="newest">Newest</option>
                                            <option value="oldest">Oldest</option>
                                            <option value="most_applied">Most Applied</option>
                                        </select>
                                        <ChevronDown className="h-3.5 w-3.5 -ml-4 pointer-events-none text-gray-500" />
                                    </div>
                                </div>

                                {/* Job List */}
                                {jobs.data.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-center">
                                        <div className="h-14 w-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                                            <Briefcase className="h-6 w-6 text-gray-400" />
                                        </div>
                                        <p className="text-base font-semibold text-gray-700 mb-1">No listings found</p>
                                        <p className="text-sm text-gray-400">Try adjusting your search filters.</p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        {jobs.data.map(job => (
                                            <EmployerJobCard key={job.id} job={job} />
                                        ))}
                                    </div>
                                )}

                                {/* Pagination */}
                                <Pagination
                                    currentPage={jobs.current_page}
                                    lastPage={jobs.last_page}
                                    onPage={goToPage}
                                />
                            </div>
                        </div>
                    </div>
                </PageShell>
            </AppLayout>
        );
    }

    // ─────────────────────────────────────────────────────────────────────
    // CANDIDATE RENDER (unchanged logic, no bugs in this section)
    // ─────────────────────────────────────────────────────────────────────
    const candidateApplyFilters = () => {
        const query: QueryParams = { search, category, location, sort, date, sector, department, language };
        if (jobTypes.length > 0) query.jobType = jobTypes;
        if (workPreferences.length > 0) query.workPreference = workPreferences;
        if (experience !== 'All Levels') query.experience = experience;
        if (education !== 'All Levels') query.education = education;
        if (remoteOnly) query.remoteOnly = 'true';

        Object.keys(query).forEach(key => {
            const v = query[key];
            if (v === '' || v === 'Any Time' || v === 'All Levels') delete query[key];
        });

        router.get('/jobs', query, { preserveState: true, replace: true });
    };

    return (
        <AppLayout>
            <Head title="Job Listings" />
            <PageShell>
                <div className="w-full xl:max-w-6xl xl:mx-auto">
                    {/* Search Bar */}
                    <div className="flex flex-col md:flex-row items-center gap-2 bg-white border border-border rounded-xl p-2 shadow-sm mb-8 w-full">
                        <div className="flex-1 flex items-center px-4 md:border-r border-border w-full h-12">
                            <Search className="h-5 w-5 text-muted-foreground mr-3 shrink-0" />
                            <Input
                                type="text"
                                placeholder="Search jobs, skills, or companies..."
                                className="border-none focus-visible:ring-0 bg-transparent shadow-none w-full px-0 font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && candidateApplyFilters()}
                            />
                        </div>
                        <div className="flex-1 flex items-center px-4 w-full h-12">
                            <MapPin className="h-5 w-5 text-muted-foreground mr-3 shrink-0" />
                            <Input
                                type="text"
                                placeholder="Location, City, or Remote"
                                className="border-none focus-visible:ring-0 bg-transparent shadow-none w-full px-0 font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && candidateApplyFilters()}
                            />
                        </div>
                        <Button
                            className="w-full md:w-auto rounded-lg px-8 py-6 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-sm transition-all text-base border-none"
                            onClick={candidateApplyFilters}
                        >
                            Find Jobs
                        </Button>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Left Sidebar */}
                        <div className="w-full lg:w-64 shrink-0">
                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Country / City / District</h3>
                                    <Input
                                        type="text"
                                        placeholder="Istanbul, Manisa, etc."
                                        className="w-full text-sm"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && candidateApplyFilters()}
                                    />
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Date</h3>
                                    <div className="relative">
                                        <select
                                            value={date}
                                            onChange={e => setDate(e.target.value)}
                                            className="w-full rounded-lg border border-border bg-white text-sm text-foreground focus:ring-primary focus:border-primary py-2.5 px-3 appearance-none font-medium cursor-pointer shadow-sm"
                                        >
                                            <option>Any Time</option>
                                            <option>Past 24 Hours</option>
                                            <option>Past Week</option>
                                            <option>Past Month</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Job Type</h3>
                                    <div className="space-y-3">
                                        {['Full-Time', 'Part-Time', 'Intern', 'Freelance'].map(type => (
                                            <label key={type} className="flex items-center text-sm font-medium text-muted-foreground cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="mr-3 rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                    checked={jobTypes.includes(type)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) setJobTypes([...jobTypes, type]);
                                                        else setJobTypes(jobTypes.filter(t => t !== type));
                                                    }}
                                                />
                                                <span className="group-hover:text-foreground transition-colors">{type}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Work Preference</h3>
                                    <div className="space-y-3">
                                        {['Remote', 'Hybrid', 'On-site'].map(pref => (
                                            <label key={pref} className="flex items-center text-sm font-medium text-muted-foreground cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="mr-3 rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                    checked={workPreferences.includes(pref)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) setWorkPreferences([...workPreferences, pref]);
                                                        else setWorkPreferences(workPreferences.filter(t => t !== pref));
                                                    }}
                                                />
                                                <span className="group-hover:text-foreground transition-colors">{pref}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Sector</h3>
                                    <Input type="text" placeholder="IT, Finance, etc." className="w-full text-sm" value={sector} onChange={(e) => setSector(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && candidateApplyFilters()} />
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Department</h3>
                                    <Input type="text" placeholder="Software, HR, etc." className="w-full text-sm" value={department} onChange={(e) => setDepartment(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && candidateApplyFilters()} />
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Experience Level</h3>
                                    <div className="relative">
                                        <select value={experience} onChange={e => setExperience(e.target.value)} className="w-full rounded-lg border border-border bg-white text-sm text-foreground focus:ring-primary focus:border-primary py-2.5 px-3 appearance-none font-medium cursor-pointer shadow-sm">
                                            <option>All Levels</option>
                                            <option>Entry Level (0-2 Years)</option>
                                            <option>Mid Level (2-5 Years)</option>
                                            <option>Senior Level (5+ Years)</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Education Level</h3>
                                    <div className="relative">
                                        <select value={education} onChange={e => setEducation(e.target.value)} className="w-full rounded-lg border border-border bg-white text-sm text-foreground focus:ring-primary focus:border-primary py-2.5 px-3 appearance-none font-medium cursor-pointer shadow-sm">
                                            <option>All Levels</option>
                                            <option>High School</option>
                                            <option>Associate Degree</option>
                                            <option>Bachelor's Degree</option>
                                            <option>Master's Degree</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-base font-semibold text-foreground mb-4">Job Language</h3>
                                    <div className="relative">
                                        <select value={language} onChange={e => setLanguage(e.target.value)} className="w-full rounded-lg border border-border bg-white text-sm text-foreground focus:ring-primary focus:border-primary py-2.5 px-3 appearance-none font-medium cursor-pointer shadow-sm">
                                            <option value="">All</option>
                                            <option value="Türkçe">Turkish</option>
                                            <option value="İngilizce">English</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                    </div>
                                </div>

                                <div className="bg-primary/5 rounded-xl p-5">
                                    <h4 className="text-xs font-bold text-primary mb-2 tracking-wide uppercase">AI Recommendation</h4>
                                    <p className="text-xs text-primary/80 leading-relaxed font-medium">
                                        Based on your profile, we found 12 jobs that match your skillset perfectly.
                                    </p>
                                </div>

                                <Button
                                    className="w-full rounded-lg py-5 mt-6 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-sm transition-all text-base border-none"
                                    onClick={candidateApplyFilters}
                                >
                                    Apply Filters
                                </Button>
                                {(safeFilters.search || safeFilters.category || safeFilters.location || (safeFilters.jobType && safeFilters.jobType.length > 0) || (safeFilters.experience && safeFilters.experience !== 'All Levels') || safeFilters.remoteOnly) && (
                                    <Button variant="outline" className="w-full mt-3 text-muted-foreground hover:text-foreground" onClick={clearFilters}>
                                        Clear All
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Job List Area */}
                        <div className="flex-1">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-sm font-medium text-muted-foreground flex items-center">
                                    <span className="text-foreground font-semibold text-base mr-2">Recent Openings</span>
                                    ({jobs.total})
                                </h2>
                                <div className="flex items-center text-sm text-muted-foreground">
                                    Sort by:
                                    <select
                                        value={sort}
                                        onChange={(e) => {
                                            setSort(e.target.value);
                                            const query: QueryParams = {
                                                search, category, location, sort: e.target.value,
                                                date, sector, department, language,
                                            };
                                            if (jobTypes.length > 0) query.jobType = jobTypes;
                                            if (workPreferences.length > 0) query.workPreference = workPreferences;
                                            if (experience !== 'All Levels') query.experience = experience;
                                            if (education !== 'All Levels') query.education = education;
                                            if (remoteOnly) query.remoteOnly = 'true';
                                            Object.keys(query).forEach(k => {
                                                if (query[k] === '' || query[k] === 'Any Time' || query[k] === 'All Levels') delete query[k];
                                            });
                                            router.get('/jobs', query, { preserveState: true, replace: true });
                                        }}
                                        className="font-semibold text-foreground ml-1.5 flex items-center cursor-pointer border-none bg-transparent focus:ring-0 appearance-none pr-6"
                                    >
                                        <option value="newest">Newest</option>
                                        <option value="oldest">Oldest</option>
                                        <option value="salary_high">Highest Salary</option>
                                    </select>
                                    <ChevronDown className="h-4 w-4 -ml-4 pointer-events-none" />
                                </div>
                            </div>

                            {allJobs.length === 0 ? (
                                <EmptyState
                                    icon={<Briefcase className="h-6 w-6 opacity-60" />}
                                    title="No listings found"
                                    description="Try adjusting your search filters."
                                />
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {allJobs.map((job) => (
                                        <Link key={job.id} href={`/jobs/${job.id}`} className="block group">
                                            <Card className="hover:shadow-lg transition-all duration-300 border border-border group-hover:border-primary bg-white relative rounded-[1rem] overflow-hidden">
                                                <CardContent className="p-6">
                                                    <div className="absolute top-6 right-6 text-muted-foreground/60 hover:text-primary transition-colors z-10" onClick={(e) => e.preventDefault()}>
                                                        <Bookmark className="h-5 w-5 fill-transparent hover:fill-primary/10" />
                                                    </div>
                                                    <div className="flex gap-4">
                                                        <div className="h-12 w-12 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0 shadow-sm">
                                                            <Building2 className="h-6 w-6 text-primary/70" />
                                                        </div>
                                                        <div className="flex-1 min-w-0 pr-10">
                                                            <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                                                                {job.title}
                                                            </h3>
                                                            <div className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5 font-medium">
                                                                <span>{job.company}</span>
                                                                <span className="h-1 w-1 rounded-full bg-gray-300 mx-1" />
                                                                <span>{job.location}</span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-2 mt-3.5">
                                                                <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-none font-bold px-2 py-0.5 text-[10px] tracking-wider rounded-md">
                                                                    AI MATCHING 98%
                                                                </Badge>
                                                                {job.salary_min && (
                                                                    <Badge variant="secondary" className="bg-[#F8FAFC] text-gray-600 hover:bg-gray-100 border border-gray-100 font-semibold px-2 py-0.5 text-[11px] rounded-md">
                                                                        {formatSalary(job.salary_min, job.salary_max)}
                                                                    </Badge>
                                                                )}
                                                                {job.category && (
                                                                    <Badge variant="secondary" className="bg-[#F8FAFC] text-gray-600 hover:bg-gray-100 border border-gray-100 font-semibold px-2 py-0.5 text-[11px] uppercase rounded-md">
                                                                        {job.category}
                                                                    </Badge>
                                                                )}
                                                                {job.has_applied && (
                                                                    <Badge variant="secondary" className="bg-green-50 text-green-700 hover:bg-green-100 border-none font-semibold px-2 py-0.5 text-[11px] rounded-md">
                                                                        APPLIED
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {/* Infinite scroll sentinel */}
                            <div ref={sentinelRef} className="flex justify-center py-4">
                                {nextPage && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
                            </div>
                        </div>
                    </div>
                </div>
            </PageShell>
        </AppLayout>
    );
}