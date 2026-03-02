'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import DragDrop from '@/components/DragDrop';
import { useLoading } from '@/contexts/LoadingContext';

interface Job {
    id: number;
    title: string;
    company: string;
    location: string;
    job_description: string;
    username: string;
    created_at?: string | null;
    updated_at?: string | null;
}

export default function JobDetail() {
    const params = useParams<{ id: string }>();
    const jobId = params?.id;
    const [job, setJob] = useState<Job | null>(null);
    const [error, setError] = useState<string | null>(null);
    const { setIsLoading } = useLoading();

    useEffect(() => {
        if (!jobId) {
            return;
        }

        const fetchJob = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const response = await fetch(`/api/jobs/${jobId}`, {
                    method: 'GET',
                    cache: 'no-store',
                });

                if (!response.ok) {
                    const errorBody = await response.json().catch(() => ({ message: 'Failed to load job details.' }));
                    throw new Error(errorBody.message || 'Failed to load job details.');
                }

                const data: { job: Job } = await response.json();
                setJob(data.job);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unable to load job details.');
                setJob(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchJob();
    }, [jobId, setIsLoading]);

    if (error) {
        return (
            <div className="min-h-screen bg-background pt-6 pb-12">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-error-bg border border-error-border text-error-text p-6 rounded-xl">
                        <h1 className="text-2xl font-bold mb-2">Job not available</h1>
                        <p>{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!job) {
        return null;
    }

    const descriptionParagraphs = job.job_description
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    return (
        <div className="min-h-screen bg-background pt-6 pb-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-primary border border-secondary p-6 md:p-8 rounded-xl shadow-2xl">
                    <div className="mb-6">
                        <h1 className="text-2xl md:text-3xl font-bold mb-3 text-text-primary">{job.title}</h1>
                        <div className="flex flex-wrap gap-3 text-text-secondary text-sm">
                            <div className="flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                <span>{job.company}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>{job.location}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span>Posted by {job.username}</span>
                            </div>
                            {job.created_at && (
                                <div className="flex items-center gap-1.5">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10m-11 8h12a2 2 0 002-2V7a2 2 0 00-2-2h-1M7 5H6a2 2 0 00-2 2v10a2 2 0 002 2h1" />
                                    </svg>
                                    <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        {descriptionParagraphs.length > 0 ? (
                            descriptionParagraphs.map((paragraph, index) => (
                                <p key={index} className="text-text-secondary leading-relaxed text-sm md:text-base">
                                    {paragraph}
                                </p>
                            ))
                        ) : (
                            <p className="text-text-secondary text-sm">No description provided.</p>
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t border-secondary">
                        <h3 className="text-lg font-semibold mb-4 text-tertiary">Apply for this position</h3>
                        <DragDrop jobId={job.id} />
                    </div>
                </div>
            </div>
        </div>
    );
}