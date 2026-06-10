import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/page/EmptyState';
import { FilterBar } from '@/components/page/FilterBar';
import { PageHeader } from '@/components/page/PageHeader';
import { PageShell } from '@/components/page/PageShell';
import { StatusBadge } from '@/components/page/StatusBadge';
import type { PageProps, Paginated } from '@/types';
import { Users, Search, MapPin, Briefcase, ExternalLink, Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';

const JOB_CATEGORIES = [
    'INFORMATION-TECHNOLOGY', 'FINANCE', 'HEALTHCARE', 'EDUCATION',
    'ENGINEERING', 'MARKETING', 'DESIGN', 'SALES', 'LEGAL', 'OTHER',
];

interface Candidate {
    id: number;
    username: string;
    title: string | null;
    bio: string | null;
    location: string | null;
    linkedin_url: string | null;
    analyzed_cv_count: number;
}

interface CandidatesProps extends PageProps {
    candidates: Paginated<Candidate>;
    filters: { search?: string; category?: string };
}

export default function EmployerCandidates({ candidates, filters }: CandidatesProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [category, setCategory] = useState(filters.category ?? '');

    const applyFilters = () => {
        router.get('/employer/candidates', { search: search || undefined, category: category || undefined }, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        router.get('/employer/candidates', {}, { preserveState: true, replace: true });
    };

    const hasFilters = !!filters.search || !!filters.category;

    return (
        <AppLayout>
            <Head title="Candidate Discovery" />

            <PageShell>
                <PageHeader
                    title="Candidate Discovery"
                    description={`${candidates.total} candidate(s) open to work`}
                    icon={<Users className="h-6 w-6" />}
                />

                {/* Filters */}
                <FilterBar>
                    <div className="relative min-w-55 flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by name, title, or location"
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
                    {hasFilters && (
                        <Button variant="outline" onClick={clearFilters}><X className="h-4 w-4 mr-1" /> Clear</Button>
                    )}
                </FilterBar>

                {candidates.data.length === 0 ? (
                    <EmptyState
                        icon={<Users className="h-6 w-6 opacity-60" />}
                        title="No candidates found"
                        description="Try broadening your filters to discover more profiles."
                    />
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {candidates.data.map((candidate) => (
                            <Card key={candidate.id} className="hover:shadow-md transition-all">
                                <CardContent className="p-5 space-y-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="font-semibold text-foreground">{candidate.username}</h3>
                                            {candidate.title && (
                                                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                                                    <Briefcase className="h-3.5 w-3.5" />{candidate.title}
                                                </p>
                                            )}
                                        </div>
                                        <StatusBadge status="open-to-work" className="text-xs shrink-0" />
                                    </div>

                                    {candidate.location && (
                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                            <MapPin className="h-3 w-3" />{candidate.location}
                                        </p>
                                    )}

                                    {candidate.bio && (
                                        <p className="text-sm text-muted-foreground line-clamp-2">{candidate.bio}</p>
                                    )}

                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-xs text-muted-foreground">
                                            {candidate.analyzed_cv_count} analyzed CV{candidate.analyzed_cv_count !== 1 ? 's' : ''}
                                        </span>
                                        <div className="flex gap-2">
                                            {candidate.linkedin_url && (
                                                <Button variant="outline" size="sm" asChild>
                                                    <a href={candidate.linkedin_url} target="_blank" rel="noopener noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                    </a>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {candidates.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2">
                        <Button
                            variant="outline" size="sm"
                            disabled={candidates.current_page === 1}
                            onClick={() => router.get('/employer/candidates', { ...filters, page: candidates.current_page - 1 })}
                        >
                            <ChevronLeft className="h-4 w-4" /> Previous
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            {candidates.current_page} / {candidates.last_page}
                        </span>
                        <Button
                            variant="outline" size="sm"
                            disabled={candidates.current_page === candidates.last_page}
                            onClick={() => router.get('/employer/candidates', { ...filters, page: candidates.current_page + 1 })}
                        >
                            Next <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </PageShell>
        </AppLayout>
    );
}
