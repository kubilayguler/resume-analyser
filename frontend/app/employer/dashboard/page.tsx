'use client';

import { useState, useEffect, Fragment, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLoading } from '@/contexts/LoadingContext';
import TableActionButton from '@/components/TableActionButton';

const JOB_CATEGORIES = [
    'HR', 'Designer', 'Information-Technology', 'Teacher', 'Advocate', 'Business-Development',
    'Healthcare', 'Fitness', 'Agriculture', 'BPO', 'Sales', 'Consultant', 'Digital-Media',
    'Automobile', 'Chef', 'Finance', 'Apparel', 'Engineering', 'Accountant', 'Construction',
    'Public-Relations', 'Banking', 'Arts', 'Aviation'
];

interface Job {
    id: number;
    title: string;
    company: string;
    location: string;
    job_description: string;
    category?: string;
    created_at: string;
    is_active: boolean;
}

interface Applicant {
    resume_id: number;
    user_id: number;
    username: string;
    email: string;
    phone?: string;
    linkedin_url?: string;
    match_score: number | null;
    created_at: string;
    summary?: string;
}

interface PaginationData {
    total: number;
    page: number;
    per_page: number;
    pages: number;
}

export default function EmployerDashboard() {
    const { user, token, isAuthenticated, isLoading: authLoading } = useAuth();
    const { setIsLoading } = useLoading();
    const router = useRouter();

    // Jobs State
    const [jobs, setJobs] = useState<Job[]>([]);
    const [jobsPagination, setJobsPagination] = useState<PaginationData>({ total: 0, page: 1, per_page: 10, pages: 1 });
    const [expandedJobId, setExpandedJobId] = useState<number | null>(null);
    const [openMenuJobId, setOpenMenuJobId] = useState<number | null>(null);

    // Inline Edit State
    const [editFormData, setEditFormData] = useState<Partial<Job>>({});
    const [activeField, setActiveField] = useState<string | null>(null);
    const [hasChanges, setHasChanges] = useState(false);

    // Modals State
    const [showJobModal, setShowJobModal] = useState(false);
    const [editingJob, setEditingJob] = useState<Job | null>(null);
    const [showApplicantsModal, setShowApplicantsModal] = useState(false);
    const [showRecommendationsModal, setShowRecommendationsModal] = useState(false);
    const [selectedJobForApplicants, setSelectedJobForApplicants] = useState<Job | null>(null);
    const [selectedJobForRecommendations, setSelectedJobForRecommendations] = useState<Job | null>(null);

    // Applicants State
    const [applicants, setApplicants] = useState<Applicant[]>([]);
    const [recommendations, setRecommendations] = useState<any[]>([]);
    const [applicantsPagination, setApplicantsPagination] = useState<PaginationData>({ total: 0, page: 1, per_page: 10, pages: 1 });
    const [selectedSummary, setSelectedSummary] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        company: '',
        location: '',
        job_description: '',
        category: ''
    });

    useEffect(() => {
        if (authLoading) return;

        if (!isAuthenticated) {
            router.push('/login');
            return;
        }
        if (user && user.role !== 'EMPLOYER') {
            router.push('/');
            return;
        }
        fetchJobs(1);
    }, [isAuthenticated, user, router, token, authLoading]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (openMenuJobId !== null) {
                const target = event.target as HTMLElement;
                if (!target.closest('.action-menu-container')) {
                    setOpenMenuJobId(null);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [openMenuJobId]);

    const fetchJobs = async (page: number) => {
        if (!token) return;
        try {
            const response = await fetch(`/api/jobs/my-jobs?page=${page}&per_page=5`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setJobs(data.items);
                setJobsPagination({
                    total: data.total,
                    page: data.page,
                    per_page: data.per_page,
                    pages: data.pages
                });
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
        }
    };

    const fetchApplicants = async (jobId: number, page: number) => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await fetch(`/api/jobs/${jobId}/applicants?page=${page}&per_page=5`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setApplicants(data.items);
                setApplicantsPagination({
                    total: data.total,
                    page: data.page,
                    per_page: data.per_page,
                    pages: data.pages
                });
            }
        } catch (error) {
            console.error('Error fetching applicants:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateOrUpdateJob = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const url = editingJob ? `/api/jobs/${editingJob.id}` : '/api/jobs';
            const method = editingJob ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                setShowJobModal(false);
                setEditingJob(null);
                setFormData({ title: '', company: '', location: '', job_description: '', category: '' });
                fetchJobs(jobsPagination.page);
            } else {
                alert(`Failed to ${editingJob ? 'update' : 'create'} job`);
            }
        } catch (error) {
            console.error('Error saving job:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const openJobModal = (job?: Job) => {
        if (job) {
            setEditingJob(job);
            setFormData({
                title: job.title,
                company: job.company,
                location: job.location,
                job_description: job.job_description,
                category: job.category || ''
            });
        } else {
            setEditingJob(null);
            setFormData({ title: '', company: '', location: '', job_description: '', category: '' });
        }
        setShowJobModal(true);
    };

    const openApplicantsModal = (job: Job) => {
        setSelectedJobForApplicants(job);
        setApplicants([]);
        fetchApplicants(job.id, 1);
        setShowApplicantsModal(true);
    };

    const openRecommendationsModal = (job: Job) => {
        setSelectedJobForRecommendations(job);
        setRecommendations([]);
        fetchRecommendations(job.id);
        setShowRecommendationsModal(true);
    };

    const fetchRecommendations = async (jobId: number) => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await fetch(`/api/jobs/${jobId}/recommendations`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setRecommendations(data.candidates);
            } else {
                setRecommendations([]);
            }
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleStatus = async (e: React.MouseEvent, job: Job) => {
        e.stopPropagation();
        if (!confirm(`Are you sure you want to ${job.is_active ? 'close' : 'open'} applications for this job?`)) return;

        setIsLoading(true);
        try {
            const response = await fetch(`/api/jobs/${job.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: !job.is_active })
            });
            if (response.ok) {
                fetchJobs(jobsPagination.page);
            }
        } catch (error) {
            console.error('Error updating status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleRowExpansion = (job: Job) => {
        if (expandedJobId === job.id) {
            setExpandedJobId(null);
            setEditFormData({});
            setHasChanges(false);
            setActiveField(null);
        } else {
            setExpandedJobId(job.id);
            setEditFormData({ ...job });
            setHasChanges(false);
            setActiveField(null);
        }
    };

    const handleInlineInputChange = (field: keyof Job, value: any) => {
        setEditFormData(prev => ({ ...prev, [field]: value }));
        setHasChanges(true);
    };

    const handleSaveInline = async () => {
        if (!expandedJobId || !token) return;
        setIsLoading(true);
        try {
            const response = await fetch(`/api/jobs/${expandedJobId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editFormData)
            });
            if (response.ok) {
                fetchJobs(jobsPagination.page);
                setHasChanges(false);
                setActiveField(null);
            } else {
                alert('Failed to update job');
            }
        } catch (error) {
            console.error('Error updating job:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDiscardInline = () => {
        const originalJob = jobs.find(j => j.id === expandedJobId);
        if (originalJob) {
            setEditFormData({ ...originalJob });
            setHasChanges(false);
            setActiveField(null);
        }
    };

    const handleDeleteJob = async (jobId: number) => {
        if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return;
        setIsLoading(true);
        try {
            const response = await fetch(`/api/jobs/${jobId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                fetchJobs(jobsPagination.page);
            }
        } catch (error) {
            console.error('Error deleting job:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const EditIcon = ({ field }: { field: string }) => (
        <button
            onClick={(e) => {
                e.stopPropagation();
                setActiveField(activeField === field ? null : field);
            }}
            className="ml-2 text-tertiary hover:text-text-primary transition-colors p-1 rounded hover:bg-white/5"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
            </svg>
        </button>
    );

    const handleDownloadResume = async (resumeId: number, filename: string) => {
        try {
            const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
            // Create a temporary link to trigger download in new tab
            // We need to pass the token as a query param since we can't set headers for a simple link click
            // However, passing JWT in URL is not secure. 
            // Better approach: Fetch blob as before, but handle the blob URL differently to bypass IDM if possible.
            // Or simply open in new window if the backend supports cookie-based auth or query param auth.

            // Let's stick to blob but try to force browser download
            setIsLoading(true);
            const response = await fetch(`${baseUrl}/resumes/${resumeId}/download`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = filename || 'resume';
                document.body.appendChild(a);
                a.click();

                // Cleanup
                setTimeout(() => {
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                }, 100);
            } else {
                console.error('Download failed');
                // alert('Failed to download resume'); // Suppress alert
            }
        } catch (error) {
            console.error('Error downloading resume:', error);
            // alert('Error downloading resume'); // Suppress alert
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-text-primary">Employer Dashboard</h1>
                <button
                    onClick={() => openJobModal()}
                    className="bg-tertiary text-text-primary px-6 py-2 rounded-lg hover:bg-opacity-80 transition-all"
                >
                    Post a New Job
                </button>
            </div>

            {/* Jobs Table */}
            <div className="bg-secondary rounded-lg shadow-md overflow-hidden border border-tertiary/30">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-primary text-text-secondary uppercase text-sm font-semibold">
                        <tr>
                            <th className="p-4 w-10 border-b border-tertiary/30"></th>
                            <th className="p-4 border-b border-tertiary/30">Title</th>
                            <th className="p-4 border-b border-tertiary/30">Company</th>
                            <th className="p-4 border-b border-tertiary/30">Location</th>
                            <th className="p-4 border-b border-tertiary/30">Status</th>
                            <th className="p-4 border-b border-tertiary/30">Created At</th>
                            <th className="p-4 border-b border-tertiary/30 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-text-primary">
                        {jobs.map((job) => (
                            <Fragment key={job.id}>
                                <tr
                                    onClick={() => toggleRowExpansion(job)}
                                    className={`hover:bg-primary/50 cursor-pointer transition-colors border-b border-tertiary/10 ${expandedJobId === job.id ? 'bg-primary/30' : ''}`}
                                >
                                    <td className="p-4 text-center">
                                        <svg
                                            className={`w-4 h-4 text-tertiary transition-transform duration-200 ${expandedJobId === job.id ? 'rotate-90' : ''}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </td>
                                    <td className="p-4 font-medium">{job.title}</td>
                                    <td className="p-4">{job.company}</td>
                                    <td className="p-4">{job.location}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs rounded border ${job.is_active ? 'bg-success-bg text-success-text border-success-border' : 'bg-error-bg text-error-text border-error-border'}`}>
                                            {job.is_active ? 'Active' : 'Closed'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-text-secondary">
                                        {new Date(job.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex justify-end items-center gap-1">
                                            <TableActionButton
                                                onClick={() => openApplicantsModal(job)}
                                                label="Applicants"
                                                icon={
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                }
                                            />
                                            <TableActionButton
                                                onClick={() => openRecommendationsModal(job)}
                                                label="Find Candidates"
                                                icon={
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                    </svg>
                                                }
                                            />
                                            <TableActionButton
                                                onClick={(e) => handleToggleStatus(e, job)}
                                                label={job.is_active ? 'Close Job' : 'Reopen Job'}
                                                variant={job.is_active ? 'danger' : 'success'}
                                                icon={
                                                    job.is_active ? (
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                    )
                                                }
                                            />

                                            {/* More Menu */}
                                            <div className="relative action-menu-container">
                                                <TableActionButton
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setOpenMenuJobId(openMenuJobId === job.id ? null : job.id);
                                                    }}
                                                    label="More"
                                                    icon={
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                                        </svg>
                                                    }
                                                />

                                                {openMenuJobId === job.id && (
                                                    <div className="absolute right-0 mt-2 w-48 bg-secondary rounded-lg shadow-xl py-1 text-text-primary border border-tertiary/20 z-50">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                router.push(`/jobs/${job.id}`);
                                                            }}
                                                            className="flex w-full items-center gap-2 px-4 py-2 hover:bg-tertiary/10 transition-colors text-sm"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                            </svg>
                                                            Go to Job Page
                                                        </button>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteJob(job.id);
                                                            }}
                                                            className="flex w-full items-center gap-2 px-4 py-2 text-error-text hover:bg-error-bg transition-colors text-sm"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                            Delete Job
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                {expandedJobId === job.id && (
                                    <tr className="bg-primary/30 cursor-default" onClick={(e) => e.stopPropagation()}>
                                        <td colSpan={7} className="p-6 border-b border-tertiary/10">
                                            <div className="space-y-6">
                                                {/* Header Section: Title, Company, Location, Category */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div>
                                                        <div className="flex items-center mb-1">
                                                            <span className="text-xs text-text-secondary uppercase font-semibold w-20">Title</span>
                                                            {activeField === 'title' ? (
                                                                <input
                                                                    type="text"
                                                                    value={editFormData.title || ''}
                                                                    onChange={(e) => handleInlineInputChange('title', e.target.value)}
                                                                    className="bg-background border border-tertiary rounded px-2 py-1 text-text-primary w-full max-w-xs text-sm"
                                                                    autoFocus
                                                                />
                                                            ) : (
                                                                <span className="text-text-primary font-medium">{editFormData.title}</span>
                                                            )}
                                                            <EditIcon field="title" />
                                                        </div>
                                                        <div className="flex items-center mb-1">
                                                            <span className="text-xs text-text-secondary uppercase font-semibold w-20">Company</span>
                                                            {activeField === 'company' ? (
                                                                <input
                                                                    type="text"
                                                                    value={editFormData.company || ''}
                                                                    onChange={(e) => handleInlineInputChange('company', e.target.value)}
                                                                    className="bg-background border border-tertiary rounded px-2 py-1 text-text-primary w-full max-w-xs text-sm"
                                                                    autoFocus
                                                                />
                                                            ) : (
                                                                <span className="text-text-primary">{editFormData.company}</span>
                                                            )}
                                                            <EditIcon field="company" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center mb-1">
                                                            <span className="text-xs text-text-secondary uppercase font-semibold w-20">Location</span>
                                                            {activeField === 'location' ? (
                                                                <input
                                                                    type="text"
                                                                    value={editFormData.location || ''}
                                                                    onChange={(e) => handleInlineInputChange('location', e.target.value)}
                                                                    className="bg-background border border-tertiary rounded px-2 py-1 text-text-primary w-full max-w-xs text-sm"
                                                                    autoFocus
                                                                />
                                                            ) : (
                                                                <span className="text-text-primary">{editFormData.location}</span>
                                                            )}
                                                            <EditIcon field="location" />
                                                        </div>
                                                        <div className="flex items-center mb-1">
                                                            <span className="text-xs text-text-secondary uppercase font-semibold w-20">Category</span>
                                                            {activeField === 'category' ? (
                                                                <select
                                                                    value={editFormData.category || ''}
                                                                    onChange={(e) => handleInlineInputChange('category', e.target.value)}
                                                                    className="bg-background border border-tertiary rounded px-2 py-1 text-text-primary w-full max-w-xs text-sm"
                                                                    autoFocus
                                                                >
                                                                    <option value="">Select Category</option>
                                                                    {JOB_CATEGORIES.map((cat) => (
                                                                        <option key={cat} value={cat}>{cat}</option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <span className="text-text-primary">{editFormData.category || 'Uncategorized'}</span>
                                                            )}
                                                            <EditIcon field="category" />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Description Section */}
                                                <div>
                                                    <div className="flex items-center mb-2">
                                                        <h4 className="font-bold text-text-secondary text-sm uppercase">Job Description</h4>
                                                        <EditIcon field="job_description" />
                                                    </div>
                                                    {activeField === 'job_description' ? (
                                                        <textarea
                                                            value={editFormData.job_description || ''}
                                                            onChange={(e) => handleInlineInputChange('job_description', e.target.value)}
                                                            className="w-full px-4 py-2 bg-background border border-tertiary rounded-lg text-text-primary h-40 focus:outline-none focus:ring-1 focus:ring-tertiary text-sm"
                                                            autoFocus
                                                        />
                                                    ) : (
                                                        <p className="text-text-primary whitespace-pre-wrap text-sm">{editFormData.job_description}</p>
                                                    )}
                                                </div>

                                                {/* Save/Discard Actions */}
                                                {hasChanges && (
                                                    <div className="flex justify-end gap-2 pt-4 border-t border-tertiary/10">
                                                        <button
                                                            onClick={handleDiscardInline}
                                                            className="px-4 py-1.5 rounded text-sm text-text-secondary hover:bg-white/5 transition-colors"
                                                        >
                                                            Discard Changes
                                                        </button>
                                                        <button
                                                            onClick={handleSaveInline}
                                                            className="px-4 py-1.5 rounded text-sm bg-tertiary text-text-primary hover:bg-opacity-80 transition-colors shadow-lg shadow-tertiary/20"
                                                        >
                                                            Save Changes
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        ))}
                        {jobs.length === 0 && (
                            <tr>
                                <td colSpan={7} className="p-8 text-center text-text-secondary">
                                    No jobs found. Start by posting a new job!
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Jobs Pagination */}
                <div className="flex justify-center p-4 border-t border-tertiary/30 gap-2">
                    <button
                        disabled={jobsPagination.page === 1}
                        onClick={() => fetchJobs(jobsPagination.page - 1)}
                        className="px-3 py-1 rounded border border-tertiary text-text-primary disabled:opacity-50 hover:bg-tertiary/20"
                    >
                        Previous
                    </button>
                    <span className="px-3 py-1 text-text-secondary">
                        Page {jobsPagination.page} of {jobsPagination.pages}
                    </span>
                    <button
                        disabled={jobsPagination.page === jobsPagination.pages}
                        onClick={() => fetchJobs(jobsPagination.page + 1)}
                        className="px-3 py-1 rounded border border-tertiary text-text-primary disabled:opacity-50 hover:bg-tertiary/20"
                    >
                        Next
                    </button>
                </div>
            </div>

            {/* Job Modal */}
            {showJobModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-secondary rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-tertiary">
                        <div className="flex justify-between items-center p-6 border-b border-tertiary/30">
                            <h2 className="text-xl font-bold text-text-primary">{editingJob ? 'Edit Job' : 'Post a Job'}</h2>
                            <button onClick={() => setShowJobModal(false)} className="text-text-secondary hover:text-text-primary text-2xl">&times;</button>
                        </div>
                        <form onSubmit={handleCreateOrUpdateJob} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-text-secondary">Job Title</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-2 bg-primary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-1 focus:ring-tertiary"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-text-secondary">Company</label>
                                    <input
                                        type="text"
                                        value={formData.company}
                                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                        className="w-full px-4 py-2 bg-primary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-1 focus:ring-tertiary"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-text-secondary">Location</label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full px-4 py-2 bg-primary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-1 focus:ring-tertiary"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-text-secondary">Category</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-2 bg-primary border border-tertiary rounded-lg text-text-primary focus:outline-none focus:ring-1 focus:ring-tertiary"
                                    >
                                        <option value="">Select Category</option>
                                        {JOB_CATEGORIES.map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-2 text-text-secondary">Description</label>
                                <textarea
                                    value={formData.job_description}
                                    onChange={(e) => setFormData({ ...formData, job_description: e.target.value })}
                                    className="w-full px-4 py-2 bg-primary border border-tertiary rounded-lg text-text-primary h-40 focus:outline-none focus:ring-1 focus:ring-tertiary"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowJobModal(false)}
                                    className="px-6 py-2 rounded-lg border border-tertiary text-text-primary hover:bg-primary transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-tertiary text-text-primary px-6 py-2 rounded-lg hover:bg-opacity-80 transition-all"
                                >
                                    {editingJob ? 'Update Job' : 'Create Job'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Applicants Modal */}
            {showApplicantsModal && selectedJobForApplicants && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-secondary rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-tertiary">
                        <div className="flex justify-between items-center p-6 border-b border-tertiary/30">
                            <div>
                                <h2 className="text-xl font-bold text-text-primary">Applicants</h2>
                                <p className="text-sm text-text-secondary">for {selectedJobForApplicants.title}</p>
                            </div>
                            <button onClick={() => setShowApplicantsModal(false)} className="text-text-secondary hover:text-text-primary text-2xl">&times;</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-primary text-text-secondary uppercase text-sm font-semibold">
                                    <tr>
                                        <th className="p-3 border-b border-tertiary/30">Candidate</th>
                                        <th className="p-3 border-b border-tertiary/30">Contact Info</th>
                                        <th className="p-3 border-b border-tertiary/30">Social Links</th>
                                        <th className="p-3 border-b border-tertiary/30">Summary</th>
                                        <th className="p-3 border-b border-tertiary/30">Applied Date</th>
                                        <th className="p-3 border-b border-tertiary/30 text-right">Match Score</th>
                                        <th className="p-3 border-b border-tertiary/30 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="text-text-primary">
                                    {applicants.map((applicant) => (
                                        <tr key={applicant.resume_id} className="border-b border-tertiary/10 hover:bg-primary/30">
                                            <td className="p-3 font-medium">{applicant.username}</td>
                                            <td className="p-3 text-sm">
                                                <div className="flex flex-col">
                                                    <span className="text-text-primary">{applicant.email}</span>
                                                    <span className="text-text-secondary">{applicant.phone || '-'}</span>
                                                </div>
                                            </td>
                                            <td className="p-3 text-sm">
                                                {applicant.linkedin_url ? (
                                                    <a href={applicant.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-tertiary hover:underline">
                                                        LinkedIn
                                                    </a>
                                                ) : (
                                                    <span className="text-text-secondary">-</span>
                                                )}
                                            </td>
                                            <td className="p-3 text-sm max-w-xs">
                                                {applicant.summary ? (
                                                    <div>
                                                        <p className="line-clamp-2 text-text-secondary">{applicant.summary}</p>
                                                        <button
                                                            onClick={() => setSelectedSummary(applicant.summary || '')}
                                                            className="text-xs text-tertiary hover:underline mt-1"
                                                        >
                                                            Read More
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-text-secondary italic">No summary</span>
                                                )}
                                            </td>
                                            <td className="p-3 text-sm">{new Date(applicant.created_at).toLocaleDateString()}</td>
                                            <td className="p-3 text-right">
                                                {applicant.match_score !== null ? (
                                                    <span className={`font-bold ${applicant.match_score >= 70 ? 'text-success-text' : applicant.match_score >= 50 ? 'text-yellow-400' : 'text-error-text'}`}>
                                                        {applicant.match_score}%
                                                    </span>
                                                ) : (
                                                    <span className="text-text-secondary">-</span>
                                                )}
                                            </td>
                                            <td className="p-3 text-right">
                                                <button
                                                    onClick={() => handleDownloadResume(applicant.resume_id, `${applicant.username}_resume`)}
                                                    className="text-xs px-3 py-1 border border-tertiary text-tertiary rounded hover:bg-tertiary hover:text-text-primary transition-colors"
                                                >
                                                    Download CV
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {applicants.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-text-secondary">
                                                No applicants found for this job yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Applicants Pagination */}
                        <div className="flex justify-center p-4 border-t border-tertiary/30 gap-2 bg-secondary rounded-b-lg">
                            <button
                                disabled={applicantsPagination.page === 1}
                                onClick={() => fetchApplicants(selectedJobForApplicants.id, applicantsPagination.page - 1)}
                                className="px-3 py-1 rounded border border-tertiary text-text-primary disabled:opacity-50 hover:bg-tertiary/20"
                            >
                                Previous
                            </button>
                            <span className="px-3 py-1 text-text-secondary">
                                Page {applicantsPagination.page} of {applicantsPagination.pages}
                            </span>
                            <button
                                disabled={applicantsPagination.page === applicantsPagination.pages}
                                onClick={() => fetchApplicants(selectedJobForApplicants.id, applicantsPagination.page + 1)}
                                className="px-3 py-1 rounded border border-tertiary text-text-primary disabled:opacity-50 hover:bg-tertiary/20"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Recommendations Modal */}
            {showRecommendationsModal && selectedJobForRecommendations && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-secondary rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-tertiary">
                        <div className="flex justify-between items-center p-6 border-b border-tertiary/30">
                            <div>
                                <h2 className="text-xl font-bold text-text-primary">Recommended Candidates</h2>
                                <p className="text-sm text-text-secondary">For: {selectedJobForRecommendations.title}</p>
                            </div>
                            <button onClick={() => setShowRecommendationsModal(false)} className="text-text-secondary hover:text-text-primary text-2xl">&times;</button>
                        </div>

                        <div className="flex-1 overflow-auto p-6">
                            <div className="grid gap-4">
                                {recommendations.map((candidate) => (
                                    <div key={candidate.user_id} className="bg-primary p-4 rounded-lg border border-tertiary/30 flex flex-col gap-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-text-primary text-lg">{candidate.username}</h3>
                                                <p className="text-text-secondary">{candidate.title || 'No Title'}</p>
                                                <p className="text-sm text-text-secondary">{candidate.location || 'No Location'}</p>
                                                <div className="mt-2 flex gap-2">
                                                    <span className="text-xs bg-purple-900 text-purple-200 px-2 py-1 rounded border border-purple-700">
                                                        {candidate.match_score}% Match
                                                    </span>
                                                    {candidate.category && (
                                                        <span className="text-xs bg-blue-900 text-blue-200 px-2 py-1 rounded border border-blue-700">
                                                            {candidate.category}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <a href={`mailto:${candidate.email}`} className="text-center px-4 py-2 bg-tertiary text-text-primary rounded hover:bg-opacity-80 transition-colors text-sm">
                                                    Contact
                                                </a>
                                                <button
                                                    onClick={() => handleDownloadResume(candidate.resume_id, `${candidate.username}_resume`)}
                                                    className="text-center px-4 py-2 border border-tertiary text-tertiary rounded hover:bg-tertiary hover:text-text-primary transition-colors text-sm"
                                                >
                                                    Download CV
                                                </button>
                                            </div>
                                        </div>

                                        {/* Summary Section */}
                                        {candidate.summary && (
                                            <div className="mt-2 p-3 bg-secondary/50 rounded border border-tertiary/20">
                                                <h4 className="text-sm font-semibold text-text-primary mb-1">AI Summary</h4>
                                                <p className="text-sm text-text-secondary italic">"{candidate.summary}"</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {recommendations.length === 0 && (
                                    <div className="text-center py-12 text-text-secondary">
                                        <p className="text-lg mb-2">No recommendations found yet.</p>
                                        <p className="text-sm">We couldn't find any "Open to Work" candidates matching this job's category.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Summary Modal */}
            {selectedSummary && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-secondary rounded-lg shadow-xl w-full max-w-2xl flex flex-col border border-tertiary">
                        <div className="flex justify-between items-center p-6 border-b border-tertiary/30">
                            <h2 className="text-xl font-bold text-text-primary">Candidate Summary</h2>
                            <button onClick={() => setSelectedSummary(null)} className="text-text-secondary hover:text-text-primary text-2xl">&times;</button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[60vh]">
                            <p className="text-text-primary leading-relaxed whitespace-pre-wrap">{selectedSummary}</p>
                        </div>
                        <div className="p-6 border-t border-tertiary/30 flex justify-end">
                            <button
                                onClick={() => setSelectedSummary(null)}
                                className="px-4 py-2 bg-tertiary text-text-primary rounded hover:bg-opacity-80 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
