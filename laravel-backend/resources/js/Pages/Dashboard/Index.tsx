import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard title="Toplam İlan" value={stats.totalJobs ?? 0} description="Tüm ilanlarınız" icon={Briefcase} color="bg-blue-50 text-blue-600" />
                <StatCard title="Aktif İlan" value={stats.activeJobs ?? 0} description="Şu an yayında" icon={TrendingUp} color="bg-green-50 text-green-600" />
                <StatCard title="Toplam Başvuru" value={stats.totalApplicants ?? 0} description="Tüm ilanlar için" icon={Users} color="bg-purple-50 text-purple-600" />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
                <Button asChild>
                    <Link href="/jobs/create"><PlusCircle className="h-4 w-4" /> Yeni İlan Oluştur</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/employer/applicants"><Users className="h-4 w-4" /> Başvuruları Görüntüle</Link>
                </Button>
            </div>

            {/* Recent Jobs */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Son İlanlar</CardTitle>
                        <CardDescription>En son oluşturduğunuz iş ilanları</CardDescription>
                    </div>
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/jobs">Tümünü Gör <ArrowRight className="h-4 w-4" /></Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    {recentJobs.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">
                            <Briefcase className="mx-auto h-10 w-10 mb-3 opacity-30" />
                            <p>Henüz ilan oluşturmadınız.</p>
                            <Button asChild className="mt-4" size="sm">
                                <Link href="/jobs/create">İlk İlanınızı Oluşturun</Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentJobs.map((job) => (
                                <Link
                                    key={job.id}
                                    href={`/jobs/${job.id}`}
                                    className="flex items-center justify-between rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium truncate">{job.title}</p>
                                            <Badge variant={job.is_active ? 'success' : 'outline'}>
                                                {job.is_active ? 'Aktif' : 'Pasif'}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(job.created_at)}</span>
                                            {job.resumes_count !== undefined && (
                                                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{job.resumes_count} başvuru</span>
                                            )}
                                        </div>
                                    </div>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground ml-3 flex-shrink-0" />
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
                <StatCard title="Toplam CV" value={stats.totalResumes ?? 0} description="Yüklenen tüm CV'ler" icon={FileText} color="bg-blue-50 text-blue-600" />
                <StatCard title="Analiz Edildi" value={stats.analyzedResumes ?? 0} description="AI analizi tamamlandı" icon={CheckCircle2} color="bg-green-50 text-green-600" />
                <StatCard title="Bekliyor" value={stats.pendingResumes ?? 0} description="Analiz bekleniyor" icon={AlertCircle} color="bg-yellow-50 text-yellow-600" />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
                <Button asChild>
                    <Link href="/resumes"><PlusCircle className="h-4 w-4" /> CV Yükle</Link>
                </Button>
                <Button variant="outline" asChild>
                    <Link href="/jobs"><Briefcase className="h-4 w-4" /> İş İlanlarını Keşfet</Link>
                </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* My Resumes */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>CV'lerim</CardTitle>
                            <CardDescription>Yüklenmiş CV'leriniz</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/resumes">Tümü <ArrowRight className="h-4 w-4" /></Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentResumes.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                <FileText className="mx-auto h-8 w-8 mb-2 opacity-30" />
                                <p className="text-sm">Henüz CV yüklemediniz.</p>
                                <Button asChild className="mt-3" size="sm">
                                    <Link href="/resumes">CV Yükle</Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {recentResumes.map((resume) => (
                                    <Link
                                        key={resume.id}
                                        href={`/resumes/${resume.id}`}
                                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{resume.original_filename}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5">{formatDate(resume.created_at)}</p>
                                        </div>
                                        <Badge variant={resume.is_analyzed ? 'success' : 'warning'} className="ml-2 flex-shrink-0">
                                            {resume.is_analyzed ? 'Analiz Edildi' : 'Bekliyor'}
                                        </Badge>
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
                            <CardTitle>Güncel İlanlar</CardTitle>
                            <CardDescription>En son iş ilanları</CardDescription>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/jobs">Tümü <ArrowRight className="h-4 w-4" /></Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentJobs.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-8">Henüz ilan bulunmuyor.</p>
                        ) : (
                            <div className="space-y-2">
                                {recentJobs.map((job) => (
                                    <Link
                                        key={job.id}
                                        href={`/jobs/${job.id}`}
                                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50 transition-colors"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{job.title}</p>
                                            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{job.company}</span>
                                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-muted-foreground ml-2 flex-shrink-0" />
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

            <div className="space-y-6">
                {/* Welcome */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Merhaba, {user.username} 👋
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        {isEmployer
                            ? 'İlanlarınızı ve başvurularınızı buradan yönetin.'
                            : 'CV\'lerinizi yönetin ve hayalinizdeki işi bulun.'}
                    </p>
                </div>

                {isEmployer ? (
                    <EmployerDashboard stats={stats} recentJobs={recentJobs} />
                ) : (
                    <SeekerDashboard stats={stats} recentJobs={recentJobs} recentResumes={recentResumes} />
                )}
            </div>
        </AppLayout>
    );
}
