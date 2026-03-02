'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useLoading } from '@/contexts/LoadingContext';
import SearchBar from '@/components/SearchBar';

interface Job {
    id: number;
    title: string;
    company: string;
    location: string;
    job_description: string;
    username: string;
    created_at?: string | null;
}

interface JobsResponse {
    items: Job[];
    total: number;
    page: number;
    per_page: number;
    pages: number;
    message?: string;
}

const PER_PAGE = 9;

export default function Jobs() {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalJobs, setTotalJobs] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState({ keyword: '', location: '', is_remote: false });
    const { setIsLoading } = useLoading();

    useEffect(() => {
        const fetchJobs = async () => {
            setIsLoading(true);
            setError(null);

            const params = new URLSearchParams({
                page: page.toString(),
                per_page: PER_PAGE.toString(),
                keyword: filters.keyword,
                location: filters.location,
                is_remote: filters.is_remote ? 'true' : 'false'
            });

            try {
                const response = await fetch(`/api/jobs?${params.toString()}`, {
                    method: 'GET',
                    cache: 'no-store',
                });

                if (!response.ok) {
                    const errorBody = await response.json().catch(() => ({ message: 'Failed to load jobs.' }));
                    throw new Error(errorBody.message || 'Failed to load jobs.');
                }

                const data: JobsResponse = await response.json();
                const nextTotalPages = Math.max(data.pages || 1, 1);
                setJobs(data.items);
                setTotalPages(nextTotalPages);
                setTotalJobs(data.total || data.items.length);

                if (page > nextTotalPages) {
                    setPage(nextTotalPages);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unable to fetch jobs.');
                setJobs([]);
                setTotalPages(1);
                setTotalJobs(0);
            } finally {
                setIsLoading(false);
            }
        };

        fetchJobs();
    }, [page, filters, setIsLoading]);

    const handleSearch = (newFilters: any) => {
        setFilters(newFilters);
        setPage(1); // Reset to first page on new search
    };

    const renderJobDescription = (description: string) => {
        const trimmed = description.trim();
        if (trimmed.length <= 160) {
            return trimmed;
        }
        return `${trimmed.slice(0, 157)}...`;
    };

    const pageNumbers = useMemo(() => {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }, [totalPages]);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    return (
        <div className="min-h-screen pt-20 pb-12 bg-background text-text-primary">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <SearchBar onSearch={handleSearch} />

                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-4xl font-bold mb-2">Job Listings</h1>
                        <p className="text-text-secondary">{(jobs.length + ((page - 1) * PER_PAGE))} of {totalJobs} job{totalJobs === 1 ? '' : 's'} displayed</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => handlePageChange(page - 1)}
                            disabled={page === 1}
                            className="px-4 py-2 bg-secondary border border-secondary rounded-lg text-sm text-text-secondary disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <div className="flex items-center gap-2 overflow-x-auto">
                            {pageNumbers.map((pageNumber) => (
                                <button
                                    key={pageNumber}
                                    onClick={() => handlePageChange(pageNumber)}
                                    className={`px-3 py-1 rounded-lg text-sm transition-colors ${pageNumber === page ? 'bg-tertiary text-text-primary' : 'bg-secondary text-text-secondary hover:bg-tertiary hover:text-text-primary'
                                        }`}
                                >
                                    {pageNumber}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => handlePageChange(page + 1)}
                            disabled={page === totalPages}
                            className="px-4 py-2 bg-secondary border border-secondary rounded-lg text-sm text-text-secondary disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                </div>

                {error && (
                    <p className="mb-6 text-center text-error-text bg-error-bg border border-error-border py-3 rounded-lg">{error}</p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {jobs.length > 0 ? (
                        jobs.map((job) => (
                            <div key={job.id} className="bg-primary border border-secondary p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all hover:border-tertiary">
                                <h2 className="text-xl font-bold mb-2">{job.title}</h2>
                                <p className="text-text-secondary mb-1">
                                    <span className="font-medium">Company:</span> {job.company}
                                </p>
                                <p className="text-text-secondary mb-1">
                                    <span className="font-medium">Location:</span> {job.location}
                                </p>
                                <p className="text-text-secondary mb-2">
                                    <span className="font-medium">Posted by:</span> {job.username}
                                </p>
                                {job.created_at && (
                                    <p className="text-xs text-text-secondary mb-4">Posted on {new Date(job.created_at).toLocaleDateString()}</p>
                                )}
                                <p className="text-sm text-text-secondary mb-4 leading-relaxed">
                                    {renderJobDescription(job.job_description)}
                                </p>
                                <Link href={`/jobs/${job.id}`} className="inline-block bg-tertiary text-text-primary px-4 py-2 rounded-lg hover:bg-opacity-80 transition-all font-medium">
                                    View Details
                                </Link>
                            </div>
                        ))
                    ) : (
                        <p className="col-span-full text-center text-text-secondary text-lg">No job listings found.</p>
                    )}
                </div>
            </div>
        </div>
    );
}