import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { formatDate } from '@/lib/utils';
import type { PageProps, Job, Resume, Assessment, VideoInterview } from '@/types';
import { Briefcase, Building2, MapPin, Clock, Eye, CheckCircle2, FileText, Video } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
    applied:     'bg-muted text-muted-foreground',
    reviewing:   'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300',
    shortlisted: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300',
    rejected:    'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300',
};

interface Application extends Resume {
    job: Job | null;
}

interface AssessmentAssignment {
    id: number;
    assessment_id: number;
    status: 'pending' | 'completed' | 'expired';
    assigned_at: string;
    assessment?: Assessment;
}

interface InterviewAssignment {
    id: number;
    video_interview_id: number;
    status: 'pending' | 'completed' | 'expired';
    assigned_at: string;
    interview?: VideoInterview;
}

interface ApplicationsProps extends PageProps {
    applications: Application[];
    assessmentAssignments: AssessmentAssignment[];
    interviewAssignments: InterviewAssignment[];
}

export default function MyApplications({ applications, assessmentAssignments, interviewAssignments }: ApplicationsProps) {
    return (
        <AppLayout>
            <Head title="My Applications" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <Briefcase className="h-6 w-6" /> My Applications & Assessments
                    </h1>
                </div>

                <Tabs defaultValue="applications" className="w-full">
                    <TabsList className="mb-4">
                        <TabsTrigger value="applications">Job Applications ({applications.length})</TabsTrigger>
                        <TabsTrigger value="assessments">Assessments ({assessmentAssignments?.length || 0})</TabsTrigger>
                        <TabsTrigger value="interviews">Interviews ({interviewAssignments?.length || 0})</TabsTrigger>
                    </TabsList>

                    <TabsContent value="applications">
                        {applications.length === 0 ? (
                            <div className="flex flex-col items-center py-20 text-muted-foreground border rounded-lg">
                                <Briefcase className="h-12 w-12 mb-4 opacity-20" />
                                <p className="text-lg font-medium">No applications yet</p>
                                <p className="text-sm mt-1">Browse job listings and apply with your CV.</p>
                                <Button asChild className="mt-4">
                                    <Link href="/jobs">Browse Jobs</Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {applications.map((app) => (
                                    <Card key={app.id} className="hover:shadow-md transition-all">
                                        <CardContent className="p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <h3 className="text-base font-semibold text-foreground">
                                                            {app.job ? (
                                                                <Link href={`/jobs/${app.job.id}`} className="hover:underline">
                                                                    {app.job.title}
                                                                </Link>
                                                            ) : 'Unknown Position'}
                                                        </h3>
                                                        {app.applicant_status && (
                                                            <span className={`text-xs font-medium rounded-md px-2 py-0.5 ${STATUS_COLORS[app.applicant_status] ?? STATUS_COLORS.applied}`}>
                                                                {app.applicant_status.charAt(0).toUpperCase() + app.applicant_status.slice(1)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {app.job && (
                                                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                                                            <span className="flex items-center gap-1.5">
                                                                <Building2 className="h-3.5 w-3.5" />{app.job.company}
                                                            </span>
                                                            <span className="flex items-center gap-1.5">
                                                                <MapPin className="h-3.5 w-3.5" />{app.job.location}
                                                            </span>
                                                            <span className="flex items-center gap-1.5">
                                                                <Clock className="h-3.5 w-3.5" />Applied {formatDate(app.created_at)}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                                                        CV: {app.original_filename}
                                                        {app.is_analyzed && <CheckCircle2 className="h-3 w-3 text-green-500" />}
                                                    </p>
                                                </div>

                                                <div className="flex gap-2 flex-shrink-0">
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={`/resumes/${app.id}`}>
                                                            <Eye className="h-3.5 w-3.5" /> CV
                                                        </Link>
                                                    </Button>
                                                    {app.job && (
                                                        <Button variant="outline" size="sm" asChild>
                                                            <Link href={`/jobs/${app.job.id}`}>View Job</Link>
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="assessments">
                        {(!assessmentAssignments || assessmentAssignments.length === 0) ? (
                            <div className="flex flex-col items-center py-20 text-muted-foreground border rounded-lg">
                                <FileText className="h-12 w-12 mb-4 opacity-20" />
                                <p className="text-lg font-medium">No assessments yet</p>
                                <p className="text-sm mt-1">Pending assessments will appear here.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {assessmentAssignments.map((assignment) => (
                                    <Card key={`assessment-${assignment.id}`} className="hover:shadow-md transition-all">
                                        <CardContent className="p-5">
                                            <div className="flex items-center justify-between gap-4">
                                                <div>
                                                    <h3 className="text-base font-semibold">
                                                        {assignment.assessment?.title || 'Assessment'}
                                                    </h3>
                                                    <div className="mt-1 text-sm text-muted-foreground">
                                                        Status: <span className="font-medium capitalize">{assignment.status}</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    {assignment.status === 'pending' ? (
                                                        <Button asChild>
                                                            <Link href={`/assessments/${assignment.assessment_id}/take`}>Take Assessment</Link>
                                                        </Button>
                                                    ) : (
                                                        <Button disabled variant="outline">Completed</Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="interviews">
                        {(!interviewAssignments || interviewAssignments.length === 0) ? (
                            <div className="flex flex-col items-center py-20 text-muted-foreground border rounded-lg">
                                <Video className="h-12 w-12 mb-4 opacity-20" />
                                <p className="text-lg font-medium">No interviews yet</p>
                                <p className="text-sm mt-1">Pending video interviews will appear here.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {interviewAssignments.map((assignment) => (
                                    <Card key={`interview-${assignment.id}`} className="hover:shadow-md transition-all">
                                        <CardContent className="p-5">
                                            <div className="flex items-center justify-between gap-4">
                                                <div>
                                                    <h3 className="text-base font-semibold">
                                                        {assignment.interview?.title || 'Video Interview'}
                                                    </h3>
                                                    <div className="mt-1 text-sm text-muted-foreground">
                                                        Status: <span className="font-medium capitalize">{assignment.status}</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    {assignment.status === 'pending' ? (
                                                        <Button asChild>
                                                            <Link href={`/interviews/${assignment.video_interview_id}/take`}>Take Interview</Link>
                                                        </Button>
                                                    ) : (
                                                        <Button disabled variant="outline">Completed</Button>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
