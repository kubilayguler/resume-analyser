import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { formatDate, formatSalary } from '@/lib/utils';
import type { PageProps, Job, Resume } from '@/types';
import {
    Building2, MapPin, DollarSign, Clock, ArrowLeft, Edit,
    Trash2, Send, CheckCircle2, FileText, AlertCircle, Users,
    TrendingUp,
} from 'lucide-react';

interface JobShowProps extends PageProps {
    job: Job;
    userResumes?: Resume[];
    hasApplied?: boolean;
    applicants?: Resume[];
}

function getMatchPct(resume: Resume): number | null {
    const match = (resume as any).analysis_data?.match;
    if (!match) return null;
    return match.match_percentage ?? match.overall_score ?? null;
}

export default function JobShow({ auth, job, userResumes = [], hasApplied = false, applicants = [] }: JobShowProps) {
    const user = auth.user!;
    const isEmployer = user.role === 'EMPLOYER';
    const isOwner = isEmployer && job.user_id === user.id;
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [selectedResume, setSelectedResume] = useState<number | null>(null);

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this listing?')) {
            router.delete(`/jobs/${job.id}`);
        }
    };

    const handleToggleStatus = () => {
        router.patch(`/jobs/${job.id}/toggle`);
    };

    const applyForm = useForm({ resume_id: '' });
    const handleApply = (e: React.FormEvent) => {
        e.preventDefault();
        applyForm.post(`/jobs/${job.id}/apply`, {
            onSuccess: () => setShowApplyModal(false),
        });
    };

    return (
        <AppLayout>
            <Head title={job.title} />

            <div className="space-y-6 max-w-4xl">
                {/* Back */}
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/jobs"><ArrowLeft className="h-4 w-4" /> Back to Listings</Link>
                </Button>

                {/* Main card */}
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap mb-2">
                                    <Badge variant={job.is_active ? 'success' : 'outline'}>
                                        {job.is_active ? 'Active' : 'Inactive'}
                                    </Badge>
                                    {job.category && <Badge variant="info">{job.category}</Badge>}
                                </div>
                                <CardTitle className="text-2xl">{job.title}</CardTitle>

                                <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" />{job.company}</span>
                                    <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span>
                                    {(job.salary_min || job.salary_max) && (
                                        <span className="flex items-center gap-1.5">
                                            <DollarSign className="h-4 w-4" />{formatSalary(job.salary_min, job.salary_max)}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{formatDate(job.created_at)}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            {isOwner ? (
                                <div className="flex gap-2 flex-shrink-0">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/jobs/${job.id}/edit`}><Edit className="h-4 w-4" /> Edit</Link>
                                    </Button>
                                    <Button
                                        variant={job.is_active ? 'secondary' : 'default'}
                                        size="sm"
                                        onClick={handleToggleStatus}
                                    >
                                        {job.is_active ? 'Deactivate' : 'Activate'}
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={handleDelete}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ) : !isEmployer && (
                                <>
                                    {hasApplied ? (
                                        <div className="flex gap-2 items-center">
                                            <Alert variant="success" className="w-auto py-2 h-10 flex items-center mb-0">
                                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                                <AlertDescription className="m-0 p-0">Başvuruldu</AlertDescription>
                                            </Alert>
                                            <Button variant="destructive" onClick={() => {
                                                if (confirm('Başvurunuzu iptal etmek istediğinize emin misiniz?')) {
                                                    router.delete(`/jobs/${job.id}/withdraw`);
                                                }
                                            }}>
                                                İptal Et
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button onClick={() => setShowApplyModal(true)} disabled={!job.is_active}>
                                            <Send className="h-4 w-4 mr-2" /> Başvur
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="font-semibold text-base mb-2">Job Description</h3>
                            <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.job_description}</p>
                        </div>

                        {job.requirements && (
                            <>
                                <Separator />
                                <div>
                                    <h3 className="font-semibold text-base mb-2">Requirements</h3>
                                    <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Employer: applicants */}
                {isOwner && applicants.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" /> Applications ({applicants.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {applicants.map((resume) => (
                                    <Link
                                        key={resume.id}
                                        href={`/resumes/${resume.id}`}
                                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                                    >
                                        <div>
                                            <p className="text-sm font-medium">{resume.user?.username}</p>
                                            <p className="text-xs text-muted-foreground">{resume.original_filename} · {formatDate(resume.created_at)}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {(() => {
                                                const pct = getMatchPct(resume);
                                                if (pct !== null) return (
                                                    <Badge variant="info" className="text-xs gap-1 mr-2">
                                                        <TrendingUp className="h-3 w-3" />
                                                        {Math.round(Number(pct))}% match
                                                    </Badge>
                                                );
                                                return null;
                                            })()}
                                            {resume.category && <Badge variant="info">{resume.category}</Badge>}
                                            <Badge variant={resume.is_analyzed ? 'success' : 'warning'}>
                                                {resume.is_analyzed ? 'Analyzed' : 'Pending'}
                                            </Badge>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Apply Modal */}
            {showApplyModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <Card className="w-full max-w-md mx-4">
                        <CardHeader>
                            <CardTitle>Apply: {job.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleApply} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Select a CV</label>
                                    {userResumes.length === 0 ? (
                                        <Alert>
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>
                                                You need to&nbsp;
                                                <Link href="/resumes" className="underline font-medium">upload a CV</Link>&nbsp;before applying.
                                            </AlertDescription>
                                        </Alert>
                                    ) : (
                                        <div className="space-y-2">
                                            {userResumes.map((resume) => (
                                                <label
                                                    key={resume.id}
                                                    className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${applyForm.data.resume_id === String(resume.id)
                                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                                                        : 'hover:bg-muted/50'
                                                        }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="resume_id"
                                                        value={resume.id}
                                                        checked={applyForm.data.resume_id === String(resume.id)}
                                                        onChange={(e) => applyForm.setData('resume_id', e.target.value)}
                                                        className="h-4 w-4"
                                                    />
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-sm">{resume.original_filename}</span>
                                                    {resume.is_analyzed && <Badge variant="success" className="ml-auto">Analyzed</Badge>}
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <Button type="button" variant="outline" className="flex-1" onClick={() => setShowApplyModal(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="flex-1"
                                        disabled={!applyForm.data.resume_id || applyForm.processing || userResumes.length === 0}
                                    >
                                        <Send className="h-4 w-4" />
                                        {applyForm.processing ? 'Submitting…' : 'Apply'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </AppLayout>
    );
}
