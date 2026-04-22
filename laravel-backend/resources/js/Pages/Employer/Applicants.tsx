import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { FormEvent, useState, useEffect, useRef, useCallback } from 'react';
import { FileText, Search, UserCircle, Briefcase, Mail, Phone, Calendar, Download, Eye, ChevronRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Job Listing Type
interface JobListing {
    id: number;
    title: string;
    department: string;
    location: string;
    is_active: boolean;
    resumes_count: number;
    resumes: Resume[];
}

// User Type for Applicants
interface UserType {
    id: number;
    username: string;
    email: string;
    phone?: string;
}

// Resume/Application Type
interface Resume {
    id: number;
    user_id: number;
    job_id: number;
    original_filename: string;
    category: string;
    summary: string;
    is_analyzed: boolean;
    applicant_status: string;
    created_at: string;
    user: UserType;
    analysis_data: any;
}

// Pagination Links Type
interface PaginationLinks {
    url: string | null;
    label: string;
    active: boolean;
}

// Paginated Jobs Type
interface PaginatedJobs {
    current_page: number;
    data: JobListing[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: PaginationLinks[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

interface ApplicantsProps {
    jobs: PaginatedJobs;
    filters: {
        search?: string;
        job_id?: string;
        status?: string;
        hide_empty?: boolean;
    };
    allJobs: { id: number; title: string }[];
}

interface JobAccordionItemProps {
    job: JobListing;
    searchStr: string;
}

const JobAccordionItem = ({ job, searchStr }: JobAccordionItemProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [applicants, setApplicants] = useState<Resume[]>(job.resumes.slice(0, 3));
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(job.resumes.length > 3);
    const [loading, setLoading] = useState(false);

    const observerTarget = useRef<HTMLDivElement>(null);

    const fetchMoreApplicants = useCallback(async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        try {
            const nextBatch = job.resumes.slice(applicants.length, applicants.length + 5);

            if (nextBatch.length > 0) {
                setApplicants(prev => [...prev, ...nextBatch]);
            }

            if (applicants.length + nextBatch.length >= job.resumes.length) {
                setHasMore(false);
            }

        } catch (error) {
            console.error("Failed to load applicants", error);
        } finally {
            setLoading(false);
        }
    }, [loading, hasMore, job.resumes, applicants.length]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && isOpen) {
                    fetchMoreApplicants();
                }
            },
            { threshold: 1.0 }
        );

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => observer.disconnect();
    }, [fetchMoreApplicants, isOpen]);


    return (
        <Card className="mb-4 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border-border/50">
            <div
                className="w-full text-left p-6 flex flex-col md:flex-row justify-between items-start md:items-center bg-card hover:bg-muted/30 transition-colors cursor-pointer group"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-full group-hover:bg-primary/20 transition-colors">
                        {isOpen ? <ChevronDown className="w-5 h-5 text-primary" /> : <ChevronRight className="w-5 h-5 text-primary" />}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">{job.title}</h2>
                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground mt-2">
                            <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {job.department || 'No department'}</span>
                            <span className="flex items-center gap-1"><UserCircle className="w-4 h-4" /> {job.resumes_count} Application(s)</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${job.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                                {job.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </div>

                {job.resumes_count > 0 && !isOpen && (
                    <div className="mt-4 md:mt-0 flex -space-x-2 overflow-hidden items-center justify-end">
                        <span className="text-xs text-muted-foreground mr-3 font-medium">Recent applicants</span>
                        {job.resumes.slice(0, 3).map((resume, idx) => (
                            <div key={resume.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-background bg-secondary flex items-center justify-center relative shadow-sm" style={{ zIndex: 10 - idx }}>
                                <span className="text-[10px] font-bold text-secondary-foreground">{resume.user?.username?.substring(0, 2).toUpperCase() || 'A'}</span>
                            </div>
                        ))}
                        {job.resumes_count > 3 && (
                            <div className="inline-block h-8 w-8 rounded-full ring-2 ring-background bg-muted flex items-center justify-center relative shadow-sm z-0">
                                <span className="text-[10px] font-bold text-muted-foreground">+{job.resumes_count - 3}</span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="border-t border-border/50 bg-muted/10 p-0 overflow-hidden"
                    >
                        {applicants.length > 0 ? (
                            <div className="p-6 space-y-4">
                                {applicants.map((resume) => (
                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        key={resume.id}
                                        className="bg-card p-5 rounded-lg shadow-sm border border-border/40 hover:border-primary/30 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group/card"
                                    >
                                        <div className="flex gap-4 items-start">
                                            <div className="bg-primary/10 object-cover w-12 h-12 rounded-full flex items-center justify-center shrink-0">
                                                <UserCircle className="w-6 h-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg">{resume.user?.username || 'Anonymous Candidate'}</h3>
                                                <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                                                    <Mail className="w-3.5 h-3.5" />
                                                    {resume.user?.email || 'Email not provided'}
                                                </p>
                                                <p className="text-sm text-foreground/80 line-clamp-2 pr-8">
                                                    {resume.summary || 'No summary available.'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-3 w-full md:w-auto shrink-0 mt-2 md:mt-0">
                                            <Badge className="capitalize">
                                                {resume.applicant_status === 'pending' ? 'Pending' :
                                                    resume.applicant_status === 'reviewed' ? 'Reviewed' :
                                                        resume.applicant_status === 'accepted' ? 'Accepted' : 'Rejected'}
                                            </Badge>

                                            <div className="flex items-center gap-2">
                                                <Link href={`/resumes/${resume.id}`}>
                                                    <Button size="sm" variant="outline" className="gap-2">
                                                        <Eye className="w-4 h-4" /> Details
                                                    </Button>
                                                </Link>
                                                {resume.analysis_data && resume.analysis_data.overall_match_score && (
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider mb-0.5">Match</span>
                                                        <span className="text-lg font-bold text-primary">{resume.analysis_data.overall_match_score}%</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                                {hasMore && (
                                    <div ref={observerTarget} className="flex justify-center p-4">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                                    </div>
                                )}
                                {!hasMore && applicants.length > 5 && (
                                    <p className="text-center text-sm text-muted-foreground pt-2">All applications loaded.</p>
                                )}
                            </div>
                        ) : (
                            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                                <div className="bg-muted p-4 rounded-full mb-3">
                                    <FileText className="w-8 h-8 opacity-50" />
                                </div>
                                <p>No applications found for this listing yet.</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};


export default function Applicants({ jobs, filters, allJobs }: ApplicantsProps) {
    const [search, setSearch] = useState(filters?.search || '');
    const [jobId, setJobId] = useState(filters?.job_id || 'all');
    const [hideEmpty, setHideEmpty] = useState(filters?.hide_empty || false);

    const [jobList, setJobList] = useState<JobListing[]>(jobs.data);
    const [page, setPage] = useState(jobs.current_page);
    const [hasMore, setHasMore] = useState(jobs.next_page_url !== null);
    const [loading, setLoading] = useState(false);
    const loaderRef = useRef<HTMLDivElement>(null);

    const applyFilters = (e?: FormEvent) => {
        if (e) e.preventDefault();
        router.get('/employer/applicants', {
            search,
            job_id: jobId === 'all' ? '' : jobId,
            hide_empty: hideEmpty ? '1' : ''
        }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            applyFilters();
        }, 500);
        return () => clearTimeout(timeout);
    }, [search, jobId, hideEmpty]);

    useEffect(() => {
        if (jobs.current_page === 1) {
            setJobList(jobs.data);
            setPage(1);
            setHasMore(jobs.next_page_url !== null);
        }
    }, [jobs]);

    const loadMoreJobs = useCallback(async () => {
        if (loading || !hasMore) return;

        setLoading(true);
        let nextPage = page + 1;

        const params = new URLSearchParams(window.location.search);
        params.set('page', nextPage.toString());

        const url = `/employer/applicants?${params.toString()}`;

        try {
            const response = await fetch(url + '&_fetch=1', {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();

                setJobList(prev => {
                    const existingIds = new Set(prev.map(j => j.id));
                    const newUniqueJobs = data.jobs.data.filter((j: JobListing) => !existingIds.has(j.id));
                    return [...prev, ...newUniqueJobs];
                });

                setPage(data.jobs.current_page);
                setHasMore(data.jobs.next_page_url !== null);
            }
        } catch (error) {
            console.error("Failed to fetch more jobs", error);
        } finally {
            setLoading(false);
        }
    }, [page, hasMore, loading]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting) {
                    loadMoreJobs();
                }
            },
            { threshold: 1.0 }
        );

        if (loaderRef.current) {
            observer.observe(loaderRef.current);
        }

        return () => observer.disconnect();
    }, [loadMoreJobs]);


    return (
        <AppLayout title="Applicants">
            <Head title="Applicants" />

            <div className="max-w-7xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Applicants</h1>
                    <p className="text-muted-foreground text-lg">
                        Manage and list all applications for your job postings.
                    </p>
                </div>

                <Card className="border-border/50 shadow-sm bg-card/60 backdrop-blur-sm">
                    <CardContent className="p-6">
                        <form onSubmit={applyFilters} className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="text"
                                    placeholder="Search applicant name, email, or listing..."
                                    className="pl-10 h-10 w-full"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="w-full md:w-64">
                                <Select value={jobId} onValueChange={setJobId}>
                                    <SelectTrigger className="h-10">
                                        <SelectValue placeholder="All Postings" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Postings ({allJobs.length})</SelectItem>
                                        {allJobs.map(job => (
                                            <SelectItem key={job.id} value={job.id.toString()}>
                                                {job.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="w-full md:w-auto">
                                <Button
                                    type="button"
                                    variant={hideEmpty ? "default" : "outline"}
                                    className="h-10 w-full"
                                    onClick={() => setHideEmpty(!hideEmpty)}
                                >
                                    <Eye className={`w-4 h-4 mr-2 ${hideEmpty && 'opacity-70'}`} />
                                    {hideEmpty ? 'Show All' : 'Hide Empty Postings'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    {jobList.length === 0 ? (
                        <Card className="p-12 text-center flex flex-col items-center justify-center border-dashed">
                            <div className="bg-muted p-4 rounded-full mb-4">
                                <Search className="w-8 h-8 text-muted-foreground/50" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">No Application / Posting Found</h3>
                            <p className="text-muted-foreground max-w-md mx-auto mb-6">
                                No results found matching your criteria. You can try different filters.
                            </p>
                            <Button variant="outline" onClick={() => { setSearch(''); setJobId('all'); setHideEmpty(false); }}>
                                Clear Filters
                            </Button>
                        </Card>
                    ) : (
                        jobList.map((job) => (
                            <JobAccordionItem key={job.id} job={job} searchStr={search} />
                        ))
                    )}

                    {hasMore && (
                        <div ref={loaderRef} className="py-8 flex justify-center items-center gap-3">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                            <span className="text-sm font-medium text-muted-foreground animate-pulse">Loading more...</span>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
