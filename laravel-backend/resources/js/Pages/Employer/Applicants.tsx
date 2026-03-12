import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { PageProps, Resume, Job } from '@/types';
import { Users, Search, Eye, Briefcase, MapPin, User, CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';

interface ApplicantsIndexProps extends PageProps {
    jobs: (Job & { resumes: Resume[] })[];
}

export default function EmployerApplicants({ jobs }: ApplicantsIndexProps) {
    const [search, setSearch] = useState('');

    const totalApplicants = jobs.reduce((sum, j) => sum + j.resumes.length, 0);

    const filteredJobs = jobs.filter((job) =>
        search === '' ||
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.company.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <AppLayout>
            <Head title="Başvurular" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Başvurular</h1>
                        <p className="text-muted-foreground mt-1">
                            {jobs.length} ilanda toplam {totalApplicants} başvuru
                        </p>
                    </div>
                </div>

                {/* Search */}
                <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="İlan ara…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {filteredJobs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                        <Users className="h-12 w-12 mb-4 opacity-20" />
                        <p className="font-medium">Başvuru bulunamadı</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredJobs.map((job) => (
                            <Card key={job.id}>
                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <CardTitle className="flex items-center gap-2">
                                                <Link href={`/jobs/${job.id}`} className="hover:underline">{job.title}</Link>
                                                <Badge variant={job.is_active ? 'success' : 'outline'}>
                                                    {job.is_active ? 'Aktif' : 'Pasif'}
                                                </Badge>
                                            </CardTitle>
                                            <CardDescription className="flex items-center gap-3 mt-1">
                                                <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{job.company}</span>
                                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                                            </CardDescription>
                                        </div>
                                        <Badge variant="secondary">{job.resumes.length} başvuru</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {job.resumes.length === 0 ? (
                                        <p className="text-sm text-muted-foreground text-center py-4">Bu ilana henüz başvuru yok.</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {job.resumes.map((resume) => (
                                                <div key={resume.id} className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-bold uppercase">
                                                            {resume.user?.username?.[0] ?? '?'}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium flex items-center gap-2">
                                                                <User className="h-3 w-3 text-muted-foreground" />
                                                                {resume.user?.username ?? 'Anonim'}
                                                            </p>
                                                            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                                                                <span>{resume.original_filename}</span>
                                                                <span>·</span>
                                                                <span>{formatDate(resume.created_at)}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        {resume.category && <Badge variant="info" className="text-xs">{resume.category}</Badge>}
                                                        <Badge variant={resume.is_analyzed ? 'success' : 'warning'} className="text-xs">
                                                            {resume.is_analyzed
                                                                ? <><CheckCircle2 className="h-2.5 w-2.5 mr-1" /> Analiz edildi</>
                                                                : <><Clock className="h-2.5 w-2.5 mr-1" /> Bekliyor</>}
                                                        </Badge>
                                                        <Button variant="outline" size="sm" asChild>
                                                            <Link href={`/resumes/${resume.id}`}>
                                                                <Eye className="h-3.5 w-3.5" /> Görüntüle
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
