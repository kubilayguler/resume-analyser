import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/page/EmptyState';
import { PageHeader } from '@/components/page/PageHeader';
import { PageShell } from '@/components/page/PageShell';
import { StatusBadge } from '@/components/page/StatusBadge';
import { formatDate } from '@/lib/utils';
import type { PageProps, Job, Resume } from '@/types';
import {
    Briefcase, FileText, Users, TrendingUp, PlusCircle,
    ArrowRight, Clock, CheckCircle2, AlertCircle,
    Building2, MapPin,
} from 'lucide-react';

interface DashboardProps extends PageProps {
    stats: {
        totalJobs?: number;
        activeJobs?: number;
        totalApplicants?: number;
        analyzedApplicants?: number;
        totalResumes?: number;
        analyzedResumes?: number;
        pendingResumes?: number;
    };
    recentJobs: Job[];
    recentResumes: Resume[];
}

function StatCard({
    title, value, description, icon: Icon, color,
}: {
    title: string;
    value: number | string;
    description?: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
}) {
    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">{title}</p>
                        <p className="text-3xl font-bold mt-1">{value}</p>
                        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
                    </div>
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
                        <Icon className="h-6 w-6" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function EmployerDashboard({ stats, recentJobs }: Pick<DashboardProps, 'stats' | 'recentJobs'>) {
    return (
        <>
            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-4">
                <StatCard title="Total Listings" value={stats.totalJobs ?? 0} description="All your listings" icon={Briefcase} color="bg-blue-50 text-blue-600" />
                <StatCard title="Active Listings" value={stats.activeJobs ?? 0} description="Currently live" icon={TrendingUp} color="bg-green-50 text-green-600" />
                <StatCard title="Total Applications" value={stats.totalApplicants ?? 0} description="Across all listings" icon={Users} color="bg-purple-50 text-purple-600" />
                <StatCard title="Analyzed CVs" value={stats.analyzedApplicants ?? 0} description="AI analysis complete" icon={CheckCircle2} color="bg-orange-50 text-orange-600" />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
                <Button asChild>
                    <Link href="/jobs/create"><PlusCircle className="h-4 w-4" /> Post a New Job</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/employer/applicants"><Users className="h-4 w-4" /> View Applications</Link>
                </Button>
            </div>

            {/* Recent Jobs */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Recent Listings</CardTitle>
                        <CardDescription>Your most recently posted listings</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/jobs">View All <ArrowRight className="h-4 w-4" /></Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {recentJobs.length === 0 ? (
                        <EmptyState
                            icon={<Briefcase className="h-6 w-6 opacity-60" />}
                            title="No listings yet"
                            description="Create your first job listing to start receiving applications."
                            action={
                                <Button asChild size="sm">
                                    <Link href="/jobs/create">Post Your First Listing</Link>
                                </Button>
                            }
                            className="border-none px-0 py-10"
                        />
                    ) : (
                        <div className="space-y-3">
                            {recentJobs.map((job) => (
                                <Link
                                    key={job.id}
                                    href={`/jobs/${job.id}`}
                                    className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium truncate">{job.title}</p>
                                            <StatusBadge status={job.is_active ? 'active' : 'inactive'} />
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(job.created_at)}</span>
                                            {job.resumes_count !== undefined && (
                                                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{job.resumes_count} application(s)</span>
                                            )}
                                        </div>
                                    </div>
                                    <ArrowRight className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    );
}

function SeekerDashboard({ stats, recentJobs, recentResumes }: Pick<DashboardProps, 'stats' | 'recentJobs' | 'recentResumes'>) {
    return (
        <>
            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard title="Total CVs" value={stats.totalResumes ?? 0} description="All uploaded CVs" icon={FileText} color="bg-blue-50 text-blue-600" />
                <StatCard title="Analyzed" value={stats.analyzedResumes ?? 0} description="AI analysis complete" icon={CheckCircle2} color="bg-green-50 text-green-600" />
                <StatCard title="Pending" value={stats.pendingResumes ?? 0} description="Awaiting analysis" icon={AlertCircle} color="bg-yellow-50 text-yellow-600" />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
                <Button asChild>
                    <Link href="/resumes"><PlusCircle className="h-4 w-4" /> Upload CV</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/jobs"><Briefcase className="h-4 w-4" /> Browse Job Listings</Link>
                </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* My Resumes */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>My CVs</CardTitle>
                            <CardDescription>Your uploaded CVs</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/resumes">All <ArrowRight className="h-4 w-4" /></Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentResumes.length === 0 ? (
                            <EmptyState
                                icon={<FileText className="h-5 w-5 opacity-60" />}
                                title="No CVs uploaded"
                                description="Upload your first CV to start matching with listings."
                                action={
                                    <Button asChild className="mt-2" size="sm">
                                        <Link href="/resumes">Upload CV</Link>
                                    </Button>
                                }
                                className="border-none px-0 py-8"
                            />
                        ) : (
                            <div className="space-y-2">
                                {recentResumes.map((resume) => (
                                    <Link
                                        key={resume.id}
                                        href={`/resumes/${resume.id}`}
                                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{resume.original_filename}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">{formatDate(resume.created_at)}</p>
                                        </div>
                                        <StatusBadge
                                            status={resume.is_analyzed ? 'analyzed' : 'pending'}
                                            className="ml-2 shrink-0"
                                        />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Job Listings */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Job Listings</CardTitle>
                            <CardDescription>Latest job listings</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/jobs">All <ArrowRight className="h-4 w-4" /></Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentJobs.length === 0 ? (
                            <EmptyState
                                icon={<Briefcase className="h-5 w-5 opacity-60" />}
                                title="No listings available"
                                description="Check back later for new opportunities."
                                className="border-none px-0 py-8"
                            />
                        ) : (
                            <div className="space-y-2">
                                {recentJobs.map((job) => (
                                    <Link
                                        key={job.id}
                                        href={`/jobs/${job.id}`}
                                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{job.title}</p>
                                            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{job.company}</span>
                                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                                            </div>
                                        </div>
                                        <ArrowRight className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

export default function Dashboard({ auth, stats, recentJobs, recentResumes }: DashboardProps) {
    const user = auth.user!;
    const isEmployer = user.role === 'EMPLOYER';

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <PageShell>
                <PageHeader
                    title={`Hello, ${user.username}`}
                    description={
                        isEmployer
                            ? 'Track your hiring pipeline and keep your listings under control.'
                            : 'Manage your CVs and discover your next opportunity.'
                    }
                />

                {isEmployer ? (
                    <EmployerDashboard stats={stats} recentJobs={recentJobs} />
                ) : (
                    <SeekerDashboard stats={stats} recentJobs={recentJobs} recentResumes={recentResumes} />
                )}
            </PageShell>
        </AppLayout>
    );
}
