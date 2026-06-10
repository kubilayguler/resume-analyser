import React, { useState, useEffect } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PageShell } from '@/components/page/PageShell';
import { StatusBadge } from '@/components/page/StatusBadge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
    DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
    DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { formatDate, formatSalary } from '@/lib/utils';
import type { PageProps, Job, Resume } from '@/types';
import {
    Building2, MapPin, DollarSign, ArrowLeft, Edit, Trash2, Send,
    CheckCircle2, FileText, AlertCircle, Users, Eye, Calendar,
    ToggleLeft, ToggleRight, MoreHorizontal, UserCircle, Search,
    ClipboardList, Video, ThumbsUp, ThumbsDown,
    ChevronLeft, ChevronRight, PlusCircle, ArrowUpDown, ArrowUp, ArrowDown,
} from 'lucide-react';

interface Assessment {
    id: number;
    title: string;
}

interface VideoInterview {
    id: number;
    title: string;
}

interface JobShowProps extends PageProps {
    job: Job;
    userResumes?: Resume[];
    hasApplied?: boolean;
    applicants?: Resume[];
    availableInterviews?: VideoInterview[];
    availableAssessments?: Assessment[];
}

function getMatchPct(resume: Resume): number | null {
    const match = (resume as any).analysis_data?.match;
    if (!match) return null;
    return match.match_percentage ?? match.overall_score ?? null;
}

function getMatchColor(pct: number): string {
    if (pct >= 80) return 'text-emerald-600';
    if (pct >= 50) return 'text-amber-600';
    return 'text-red-500';
}

function getMatchBarClass(pct: number): string {
    if (pct >= 80) return '[&>div]:bg-emerald-500';
    if (pct >= 50) return '[&>div]:bg-amber-500';
    return '[&>div]:bg-red-500';
}

const PAGE_SIZE = 10;

export default function JobShow({ auth, job, userResumes = [], hasApplied = false, applicants = [], availableInterviews = [], availableAssessments = [] }: JobShowProps) {
    const user = auth.user!;
    const isEmployer = user.role === 'EMPLOYER';
    const isOwner = isEmployer && job.user_id === user.id;
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [assignModal, setAssignModal] = useState<{
        type: 'interview' | 'assessment';
        candidateId: number;
        resumeId: number;
        candidateName: string;
    } | null>(null);
    const [selectedAssignId, setSelectedAssignId] = useState('');
    const [localApplicants, setLocalApplicants] = useState<Resume[]>(applicants);
    const [sortConfig, setSortConfig] = useState<{ key: 'date' | 'match' | 'status' | 'candidate'; direction: 'asc' | 'desc' } | null>(null);

    useEffect(() => { setLocalApplicants(applicants); }, [applicants]);

    const handleSort = (key: 'candidate' | 'date' | 'match' | 'status') => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="h-3 w-3 ml-1 inline opacity-50" />;
        return sortConfig.direction === 'asc' ? <ArrowUp className="h-3 w-3 ml-1 inline text-foreground" /> : <ArrowDown className="h-3 w-3 ml-1 inline text-foreground" />;
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
            router.delete(`/jobs/${job.id}`);
        }
    };

    const handleToggleStatus = () => router.patch(`/jobs/${job.id}/toggle`);

    const handleStatusChange = (resumeId: number, status: NonNullable<Resume['applicant_status']>) => {
        setLocalApplicants(prev => prev.map(r => r.id === resumeId ? { ...r, applicant_status: status } : r));
        router.patch(`/resumes/${resumeId}/status`, { status }, {
            preserveScroll: true,
        });
    };

    const applyForm = useForm({ resume_id: '' });
    const handleApply = (e: React.FormEvent) => {
        e.preventDefault();
        applyForm.post(`/jobs/${job.id}/apply`, { onSuccess: () => setShowApplyModal(false) });
    };

    // Filter & paginate applicants
    let filtered = localApplicants.filter(r => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (r.user?.username?.toLowerCase().includes(q)) ||
               (r.user?.email?.toLowerCase().includes(q)) ||
               (r.category?.toLowerCase().includes(q));
    });

    if (sortConfig) {
        filtered.sort((a, b) => {
            const getVal = (r: Resume) => {
                if (sortConfig.key === 'candidate') return r.user?.username?.toLowerCase() || '';
                if (sortConfig.key === 'date') return new Date(r.created_at).getTime();
                if (sortConfig.key === 'match') return getMatchPct(r) || 0;
                if (sortConfig.key === 'status') return r.applicant_status || '';
                return '';
            };
            const aVal = getVal(a);
            const bVal = getVal(b);
            if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    // Job summary stats
    const analyzedApplicants = localApplicants.filter(r => getMatchPct(r) !== null);
    const avgMatch = analyzedApplicants.length > 0
        ? Math.round(analyzedApplicants.reduce((s, r) => s + (getMatchPct(r) ?? 0), 0) / analyzedApplicants.length)
        : null;

    // Description snippet for sidebar
    const descSnippet = job.job_description?.length > 200
        ? job.job_description.substring(0, 200) + '…'
        : job.job_description;

    // Extract skills from requirements as tags
    const skillTags = job.requirements
        ? job.requirements.split(/[,;\n•\-]+/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 40).slice(0, 6)
        : [];

    return (
        <AppLayout>
            <Head title={job.title} />

            <PageShell>
                {/* ── Top Bar: Back + Title + Actions ── */}
                <div className="space-y-4">
                    <Button variant="ghost" size="sm" asChild className="gap-1.5 px-2 text-muted-foreground">
                        <Link href="/jobs"><ArrowLeft className="h-4 w-4" /> Back to Listings</Link>
                    </Button>

                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-bold">{job.title}</h1>
                            <StatusBadge status={job.is_active ? 'active' : 'inactive'} />
                        </div>

                        {isOwner ? (
                            <div className="flex items-center gap-2 flex-wrap">
                                <Button variant="outline" size="sm" asChild className="gap-1.5">
                                    <Link href={`/jobs/${job.id}/edit`}><Edit className="h-4 w-4" /> Edit Job</Link>
                                </Button>
                                <Button
                                    variant={job.is_active ? 'secondary' : 'default'}
                                    size="sm"
                                    onClick={handleToggleStatus}
                                    className="gap-1.5"
                                >
                                    {job.is_active ? <><ToggleRight className="h-4 w-4" /> Deactivate</> : <><ToggleLeft className="h-4 w-4" /> Activate</>}
                                </Button>
                                <Button variant="destructive" size="sm" onClick={handleDelete} className="gap-1.5">
                                    <Trash2 className="h-4 w-4" /> Delete
                                </Button>
                            </div>
                        ) : !isEmployer && (
                            hasApplied ? (
                                <div className="flex gap-2 items-center">
                                    <Alert variant="success" className="w-auto py-2 h-10 flex items-center mb-0">
                                        <CheckCircle2 className="h-4 w-4 mr-2" />
                                        <AlertDescription className="m-0 p-0">Application submitted</AlertDescription>
                                    </Alert>
                                    <Button variant="destructive" size="sm" onClick={() => {
                                        if (confirm('Withdraw your application?')) router.delete(`/jobs/${job.id}/withdraw`);
                                    }}>Withdraw</Button>
                                </div>
                            ) : (
                                <Button onClick={() => setShowApplyModal(true)} disabled={!job.is_active} className="gap-1.5">
                                    <Send className="h-4 w-4" /> Apply Now
                                </Button>
                            )
                        )}
                    </div>

                    {/* Meta info row */}
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" />{job.company}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span>
                        {(job.salary_min || job.salary_max) && (
                            <span className="flex items-center gap-1.5"><DollarSign className="h-4 w-4" />{formatSalary(job.salary_min, job.salary_max)}</span>
                        )}
                        <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />Posted {formatDate(job.created_at)}</span>
                        {job.category && <Badge variant="info" className="text-xs">{job.category}</Badge>}
                    </div>
                </div>

                {/* ── Two-Column Layout ── */}
                <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
                    {/* LEFT: Applicants Table */}
                    <div className="space-y-0">
                        {isOwner && (
                            <Card>
                                <CardHeader className="pb-4">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            All Applicants
                                            <Badge variant="secondary" className="text-xs font-normal">{applicants.length}</Badge>
                                        </CardTitle>
                                        <div className="relative w-full sm:w-64">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Search candidates..."
                                                className="pl-9 h-9"
                                                value={searchQuery}
                                                onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                            />
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    {filtered.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 text-center">
                                            <div className="bg-muted p-4 rounded-full mb-4">
                                                <Users className="h-8 w-8 text-muted-foreground/50" />
                                            </div>
                                            <p className="font-medium text-muted-foreground">
                                                {searchQuery ? 'No matching candidates found' : 'No applications yet'}
                                            </p>
                                            <p className="text-sm text-muted-foreground/70 mt-1">
                                                {searchQuery ? 'Try a different search query.' : 'Applications will appear here once candidates apply.'}
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="border-y border-border/50 bg-muted/40 text-muted-foreground">
                                                            <th className="text-left font-medium px-5 py-3 cursor-pointer hover:bg-muted/60 transition-colors" onClick={() => handleSort('candidate')}>
                                                                Candidate {getSortIcon('candidate')}
                                                            </th>
                                                            <th className="text-left font-medium px-3 py-3 whitespace-nowrap cursor-pointer hover:bg-muted/60 transition-colors" onClick={() => handleSort('date')}>
                                                                Applied Date {getSortIcon('date')}
                                                            </th>
                                                            <th className="text-left font-medium px-3 py-3 whitespace-nowrap cursor-pointer hover:bg-muted/60 transition-colors" onClick={() => handleSort('match')}>
                                                                AI Match Score {getSortIcon('match')}
                                                            </th>
                                                            <th className="text-left font-medium px-3 py-3 cursor-pointer hover:bg-muted/60 transition-colors" onClick={() => handleSort('status')}>
                                                                Status {getSortIcon('status')}
                                                            </th>
                                                            <th className="text-center font-medium px-3 py-3">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {paginated.map(resume => {
                                                            const pct = getMatchPct(resume);
                                                            return (
                                                                <tr key={resume.id} className="border-b border-border/30 hover:bg-muted/20 transition-colors group">
                                                                    {/* Candidate */}
                                                                    <td className="px-5 py-3.5">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="bg-primary/10 h-9 w-9 rounded-full flex items-center justify-center shrink-0">
                                                                                <span className="text-xs font-bold text-primary">
                                                                                    {resume.user?.username?.substring(0, 2).toUpperCase() ?? 'A'}
                                                                                </span>
                                                                            </div>
                                                                            <div className="min-w-0">
                                                                                <p className="font-medium text-sm truncate">{resume.user?.username ?? 'Anonymous'}</p>
                                                                                <p className="text-xs text-muted-foreground truncate">{resume.category ?? 'Uncategorized'}</p>
                                                                            </div>
                                                                        </div>
                                                                    </td>

                                                                    {/* Applied Date */}
                                                                    <td className="px-3 py-3.5 text-muted-foreground text-xs whitespace-nowrap">
                                                                        {formatDate(resume.created_at)}
                                                                    </td>

                                                                    {/* AI Match */}
                                                                    <td className="px-3 py-3.5">
                                                                        {pct !== null ? (
                                                                            <div className="flex items-center gap-2.5 min-w-[120px]">
                                                                                <span className={`text-sm font-bold tabular-nums w-10 ${getMatchColor(pct)}`}>
                                                                                    {Math.round(pct)}%
                                                                                </span>
                                                                                <Progress value={pct} className={`h-1.5 flex-1 max-w-[80px] ${getMatchBarClass(pct)}`} />
                                                                            </div>
                                                                        ) : (
                                                                            <span className="text-xs text-muted-foreground italic">N/A</span>
                                                                        )}
                                                                    </td>

                                                                    {/* Status */}
                                                                    <td className="px-3 py-3.5">
                                                                        <StatusBadge status={resume.applicant_status || 'pending'} />
                                                                    </td>

                                                                    {/* Actions */}
                                                                    <td className="px-3 py-3.5 text-center">
                                                                        <div className="flex items-center justify-center gap-1">
                                                                            <Link href={`/resumes/${resume.id}`}>
                                                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0" title="View Resume">
                                                                                    <Eye className="h-4 w-4" />
                                                                                </Button>
                                                                            </Link>

                                                                            <DropdownMenu>
                                                                                <DropdownMenuTrigger asChild>
                                                                                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                                                                                        <MoreHorizontal className="h-4 w-4" />
                                                                                    </Button>
                                                                                </DropdownMenuTrigger>
                                                                                <DropdownMenuContent align="end" className="w-52">
                                                                                    <DropdownMenuLabel>Candidate Actions</DropdownMenuLabel>
                                                                                    <DropdownMenuSeparator />

                                                                                    <DropdownMenuItem asChild>
                                                                                        <Link href={`/resumes/${resume.id}`} className="flex items-center gap-2 cursor-pointer">
                                                                                            <UserCircle className="h-4 w-4" /> View Profile
                                                                                        </Link>
                                                                                    </DropdownMenuItem>

                                                                                    <DropdownMenuSeparator />

                                                                                    <DropdownMenuItem
                                                                                        className="flex items-center gap-2 cursor-pointer"
                                                                                        onClick={() => setAssignModal({ type: 'assessment', candidateId: resume.user_id, resumeId: resume.id, candidateName: resume.user?.username ?? 'Candidate' })}
                                                                                    >
                                                                                        <ClipboardList className="h-4 w-4" /> Assign Assessment
                                                                                    </DropdownMenuItem>

                                                                                    <DropdownMenuItem
                                                                                        className="flex items-center gap-2 cursor-pointer"
                                                                                        onClick={() => setAssignModal({ type: 'interview', candidateId: resume.user_id, resumeId: resume.id, candidateName: resume.user?.username ?? 'Candidate' })}
                                                                                    >
                                                                                        <Video className="h-4 w-4" /> Assign Interview
                                                                                    </DropdownMenuItem>

                                                                                    <DropdownMenuSeparator />

                                                                                    <DropdownMenuItem
                                                                                        className="flex items-center gap-2 cursor-pointer text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50"
                                                                                        onClick={() => handleStatusChange(resume.id, 'shortlisted')}
                                                                                    >
                                                                                        <ThumbsUp className="h-4 w-4" /> Accept / Shortlist
                                                                                    </DropdownMenuItem>

                                                                                    <DropdownMenuItem
                                                                                        className="flex items-center gap-2 cursor-pointer text-blue-600 focus:text-blue-700 focus:bg-blue-50"
                                                                                        onClick={() => handleStatusChange(resume.id, 'interview')}
                                                                                    >
                                                                                        <Video className="h-4 w-4" /> Move to Interview
                                                                                    </DropdownMenuItem>

                                                                                    <DropdownMenuItem
                                                                                        className="flex items-center gap-2 cursor-pointer text-purple-600 focus:text-purple-700 focus:bg-purple-50"
                                                                                        onClick={() => handleStatusChange(resume.id, 'assessment')}
                                                                                    >
                                                                                        <ClipboardList className="h-4 w-4" /> Move to Assessment
                                                                                    </DropdownMenuItem>

                                                                                    <DropdownMenuItem
                                                                                        className="flex items-center gap-2 cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50"
                                                                                        onClick={() => handleStatusChange(resume.id, 'rejected')}
                                                                                    >
                                                                                        <ThumbsDown className="h-4 w-4" /> Reject Candidate
                                                                                    </DropdownMenuItem>
                                                                                </DropdownMenuContent>
                                                                            </DropdownMenu>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>

                                            {/* Pagination */}
                                            <div className="flex items-center justify-between px-5 py-3 border-t border-border/40 text-xs text-muted-foreground">
                                                <span>
                                                    Showing {((currentPage - 1) * PAGE_SIZE) + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} entries
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="outline" size="sm"
                                                        className="h-7 w-7 p-0"
                                                        disabled={currentPage === 1}
                                                        onClick={() => setCurrentPage(p => p - 1)}
                                                    >
                                                        <ChevronLeft className="h-3.5 w-3.5" />
                                                    </Button>
                                                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                                                        .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                                                        .map((p, idx, arr) => (
                                                            <React.Fragment key={p}>
                                                                {idx > 0 && arr[idx - 1] !== p - 1 && (
                                                                    <span className="px-1">…</span>
                                                                )}
                                                                <Button
                                                                    variant={p === currentPage ? 'default' : 'outline'}
                                                                    size="sm"
                                                                    className="h-7 w-7 p-0 text-xs"
                                                                    onClick={() => setCurrentPage(p)}
                                                                >
                                                                    {p}
                                                                </Button>
                                                            </React.Fragment>
                                                        ))}
                                                    <Button
                                                        variant="outline" size="sm"
                                                        className="h-7 w-7 p-0"
                                                        disabled={currentPage === totalPages}
                                                        onClick={() => setCurrentPage(p => p + 1)}
                                                    >
                                                        <ChevronRight className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Job Seeker: Job Description inline */}
                        {!isOwner && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Job Description</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.job_description}</p>
                                    {job.requirements && (
                                        <>
                                            <h3 className="font-semibold text-base pt-2">Requirements</h3>
                                            <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* RIGHT: Job Summary Sidebar */}
                    <div className="space-y-4">
                        {/* Job Summary */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Job Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Description</p>
                                    <p className="text-sm text-foreground/80 leading-relaxed">{descSnippet}</p>
                                    {job.job_description?.length > 200 && (
                                        <button
                                            className="text-xs text-primary font-medium mt-1 hover:underline"
                                            onClick={() => {
                                                const el = document.getElementById('full-description');
                                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                                            }}
                                        >
                                            Read full description →
                                        </button>
                                    )}
                                </div>

                                {skillTags.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Skills</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {skillTags.map((tag, i) => (
                                                <Badge key={i} variant="outline" className="text-xs font-normal">{tag}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Stats (Employer only) */}
                        {isOwner && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Quick Stats</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {[
                                        { label: 'Total Applications', value: applicants.length },
                                        { label: 'Avg. Match Score', value: avgMatch !== null ? `${avgMatch}%` : '—' },
                                        { label: 'Shortlisted', value: applicants.filter(r => r.applicant_status === 'shortlisted' || r.applicant_status === 'hired').length },
                                        { label: 'Pending Review', value: applicants.filter(r => !r.applicant_status || r.applicant_status === 'applied').length },
                                        { label: 'Rejected', value: applicants.filter(r => r.applicant_status === 'rejected').length },
                                    ].map(stat => (
                                        <div key={stat.label} className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">{stat.label}</span>
                                            <span className="font-semibold">{stat.value}</span>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}

                        {/* Full description (employer, scrollable anchor) */}
                        {isOwner && (
                            <Card id="full-description">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Full Description</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.job_description}</p>
                                    {job.requirements && (
                                        <>
                                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-4 mb-1.5">Requirements</p>
                                            <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </PageShell>

            {/* ── Apply Modal (Job Seeker) ── */}
            {showApplyModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <Card className="w-full max-w-md mx-4 shadow-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Send className="h-5 w-5 text-primary" /> Apply: {job.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleApply} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Select a CV</label>
                                    {userResumes.length === 0 ? (
                                        <Alert><AlertCircle className="h-4 w-4" /><AlertDescription>
                                            You need to <Link href="/resumes" className="underline font-medium">upload a CV</Link> before applying.
                                        </AlertDescription></Alert>
                                    ) : (
                                        <div className="space-y-2">
                                            {userResumes.map(resume => (
                                                <label key={resume.id} className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${applyForm.data.resume_id === String(resume.id) ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}>
                                                    <input type="radio" name="resume_id" value={resume.id} checked={applyForm.data.resume_id === String(resume.id)} onChange={e => applyForm.setData('resume_id', e.target.value)} className="h-4 w-4" />
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-sm flex-1">{resume.original_filename}</span>
                                                    {resume.is_analyzed && <Badge variant="success">Analyzed</Badge>}
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Button type="button" variant="outline" className="flex-1" onClick={() => setShowApplyModal(false)}>Cancel</Button>
                                    <Button type="submit" className="flex-1 gap-1.5" disabled={!applyForm.data.resume_id || applyForm.processing || userResumes.length === 0}>
                                        <Send className="h-4 w-4" />{applyForm.processing ? 'Submitting…' : 'Apply'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* ── Assign Interview/Assessment Modal (Employer) ── */}
            {assignModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <Card className="w-full max-w-md mx-4 shadow-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {assignModal.type === 'interview' ? <Video className="h-5 w-5 text-primary" /> : <ClipboardList className="h-5 w-5 text-primary" />}
                                Assign {assignModal.type === 'interview' ? 'Interview' : 'Assessment'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">
                                    Assign to <span className="font-semibold text-foreground">{assignModal.candidateName}</span>
                                </p>
                                
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Select Existing</label>
                                    <select
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        value={selectedAssignId}
                                        onChange={(e) => setSelectedAssignId(e.target.value)}
                                    >
                                        <option value="" disabled>Choose an option</option>
                                        {assignModal.type === 'interview' ? (
                                            availableInterviews?.map((i: VideoInterview) => (
                                                <option key={i.id} value={i.id}>{i.title}</option>
                                            ))
                                        ) : (
                                            availableAssessments?.map((a: Assessment) => (
                                                <option key={a.id} value={a.id}>{a.title}</option>
                                            ))
                                        )}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2 pt-2">
                                    <Button
                                        className="w-full gap-2"
                                        disabled={!selectedAssignId}
                                        onClick={() => {
                                            if (assignModal.type === 'interview') {
                                                router.post(`/interviews/${selectedAssignId}/assign`, { user_id: assignModal.candidateId }, { 
                                                    onSuccess: () => { 
                                                        setAssignModal(null); 
                                                        setSelectedAssignId('');
                                                        handleStatusChange(assignModal.resumeId, 'interview'); 
                                                    } 
                                                });
                                            } else {
                                                router.post(`/assessments/${selectedAssignId}/assign`, { user_id: assignModal.candidateId }, { 
                                                    onSuccess: () => { 
                                                        setAssignModal(null); 
                                                        setSelectedAssignId('');
                                                        handleStatusChange(assignModal.resumeId, 'assessment'); 
                                                    } 
                                                });
                                            }
                                        }}
                                    >
                                        <Send className="h-4 w-4" /> Assign Selected
                                    </Button>

                                    <div className="relative my-2">
                                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or</span></div>
                                    </div>

                                    <Button variant="outline" className="w-full gap-2" asChild>
                                        <Link href={`/${assignModal.type}s/create?candidate=${assignModal.candidateId}&job=${job.id}`}>
                                            <PlusCircle className="h-4 w-4" /> Create New {assignModal.type === 'interview' ? 'Interview' : 'Assessment'}
                                        </Link>
                                    </Button>
                                    
                                    <Button variant="ghost" className="w-full mt-2" onClick={() => { setAssignModal(null); setSelectedAssignId(''); }}>
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </AppLayout>
    );
}
