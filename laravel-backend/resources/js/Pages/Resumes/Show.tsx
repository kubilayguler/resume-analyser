import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { PageProps, Resume } from '@/types';
import {
    ArrowLeft, Download, Cpu, CheckCircle2, Clock, FileText,
    Briefcase, User, BookOpen, Star, AlertCircle, RefreshCw,
} from 'lucide-react';

interface ResumeShowProps extends PageProps {
    resume: Resume;
}

interface AnalysisData {
    skills?: string[];
    experience_years?: number;
    experience?: string | any[];
    education?: string | any[];
    languages?: string[];
    match_score?: number;
    keywords?: string[];
    contact_info?: { name?: string; email?: string; phone?: string; location?: string };
    [key: string]: unknown;
}

export default function ResumeShow({ auth, resume }: ResumeShowProps) {
    const isEmployer = auth.user?.role === 'EMPLOYER';
    const [analyzing, setAnalyzing] = useState(false);

    const analysis = resume.analysis_data as AnalysisData | null;

    const handleAnalyze = () => {
        setAnalyzing(true);
        router.post(`/resumes/${resume.id}/analyze`, {}, {
            onFinish: () => setAnalyzing(false),
        });
    };

    return (
        <AppLayout>
            <Head title={resume.original_filename} />

            <div className="max-w-4xl space-y-6">
                {/* Back */}
                <Button variant="ghost" size="sm" asChild>
                    <Link href={isEmployer ? `/jobs/${resume.job_id}` : '/resumes'}>
                        <ArrowLeft className="h-4 w-4" />
                        {isEmployer ? 'Back to Listing' : 'Back to My CVs'}
                    </Link>
                </Button>

                {/* Resume Header */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                                    <FileText className="h-7 w-7" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-foreground">{resume.original_filename}</h1>
                                    <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-muted-foreground">
                                        <span>Uploaded: {formatDate(resume.created_at)}</span>
                                        <span>·</span>
                                        <span>{formatFileSize(resume.file_size)}</span>
                                        {isEmployer && resume.user && (
                                            <>
                                                <span>·</span>
                                                <span className="flex items-center gap-1">
                                                    <User className="h-3 w-3" /> {resume.user.username}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        <Badge variant={resume.is_analyzed ? 'success' : 'warning'}>
                                            {resume.is_analyzed ? (
                                                <><CheckCircle2 className="h-3 w-3 mr-1" /> Analyzed</>
                                            ) : (
                                                <><Clock className="h-3 w-3 mr-1" /> Pending Analysis</>
                                            )}
                                        </Badge>
                                        {resume.category && <Badge variant="info">{resume.category}</Badge>}
                                        {resume.is_general && <Badge variant="secondary">General</Badge>}
                                        {resume.job && (
                                            <Badge variant="outline">
                                                <Briefcase className="h-3 w-3 mr-1" />
                                                {resume.job.title}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 flex-shrink-0">
                                <Button variant="outline" size="sm" asChild>
                                    <a href={`/resumes/${resume.id}/download`} target="_blank" rel="noopener noreferrer">
                                        <Download className="h-4 w-4" /> Download
                                    </a>
                                </Button>
                                {!isEmployer && (
                                    <Button
                                        size="sm"
                                        variant={resume.is_analyzed ? 'outline' : 'default'}
                                        onClick={handleAnalyze}
                                        disabled={analyzing}
                                    >
                                        {analyzing ? (
                                            <><RefreshCw className="h-4 w-4 animate-spin" /> Analyzing…</>
                                        ) : (
                                            <><Cpu className="h-4 w-4" /> {resume.is_analyzed ? 'Re-analyze' : 'Run AI Analysis'}</>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </div>

                        {analyzing && (
                            <div className="mt-4">
                                <Progress value={60} className="h-2" />
                                <p className="text-xs text-muted-foreground mt-1.5">AI is analyzing your CV…</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Analysis Results */}
                {!resume.is_analyzed ? (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                            <Cpu className="h-12 w-12 text-muted-foreground/30 mb-4" />
                            <h3 className="font-semibold text-muted-foreground">Analysis Not Done Yet</h3>
                            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                                Run AI analysis to learn about CV strengths, skills and category.
                            </p>
                            {!isEmployer && (
                                <Button className="mt-4" onClick={handleAnalyze} disabled={analyzing}>
                                    <Cpu className="h-4 w-4" /> Start AI Analysis
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <Tabs defaultValue="summary">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="summary">Summary</TabsTrigger>
                            <TabsTrigger value="skills">Skills</TabsTrigger>
                        </TabsList>

                        {/* Summary Tab */}
                        <TabsContent value="summary" className="space-y-4">
                            {analysis?.contact_info && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <User className="h-4 w-4" /> Personal Infos
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        {analysis.contact_info.name && (
                                            <div><span className="font-semibold text-muted-foreground mr-1">Name:</span> {analysis.contact_info.name}</div>
                                        )}
                                        {analysis.contact_info.email && (
                                            <div><span className="font-semibold text-muted-foreground mr-1">Email:</span> {analysis.contact_info.email}</div>
                                        )}
                                        {analysis.contact_info.phone && (
                                            <div><span className="font-semibold text-muted-foreground mr-1">Phone:</span> {analysis.contact_info.phone}</div>
                                        )}
                                        {analysis.contact_info.location && (
                                            <div><span className="font-semibold text-muted-foreground mr-1">Location:</span> {analysis.contact_info.location}</div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {(resume.summary || analysis?.summary) && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <BookOpen className="h-4 w-4" /> AI Summary
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-foreground/80 leading-relaxed">{String(resume.summary || analysis?.summary)}</p>
                                    </CardContent>
                                </Card>
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Category */}
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base">Category</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {resume.category ? (
                                            <Badge variant="info" className="text-sm px-3 py-1">{resume.category}</Badge>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">Not determined</p>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Match Score */}
                                {analysis?.match_score !== undefined && (
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-base flex items-center gap-2">
                                                <Star className="h-4 w-4 text-yellow-500" /> Match Score
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="flex items-center gap-3">
                                                <Progress value={analysis.match_score} className="flex-1" />
                                                <span className="font-bold text-lg">{analysis.match_score}%</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>

                            {/* Experience */}
                            {analysis?.experience && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <Briefcase className="h-4 w-4" /> Experience
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {typeof analysis.experience === 'string' ? (
                                            <p className="text-sm text-foreground/80 whitespace-pre-wrap">{analysis.experience}</p>
                                        ) : Array.isArray(analysis.experience) ? (
                                            <div className="space-y-4">
                                                {analysis.experience.map((exp: any, i: number) => (
                                                    <div key={i}>
                                                        {typeof exp === 'string' ? (
                                                            <p className="text-sm text-foreground/80">{exp}</p>
                                                        ) : (
                                                            <div className="space-y-1">
                                                                <div className="font-semibold">
                                                                    {exp.position} {exp.position && exp.company ? '-' : ''} {exp.company}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">{exp.duration}</div>
                                                                <p className="text-sm text-foreground/80">{exp.description}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-foreground/80">{JSON.stringify(analysis.experience)}</p>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Education */}
                            {analysis?.education && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <BookOpen className="h-4 w-4" /> Education
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {typeof analysis.education === 'string' ? (
                                            <p className="text-sm text-foreground/80 whitespace-pre-wrap">{analysis.education}</p>
                                        ) : Array.isArray(analysis.education) ? (
                                            <div className="space-y-4">
                                                {analysis.education.map((edu: any, i: number) => (
                                                    <div key={i}>
                                                        {typeof edu === 'string' ? (
                                                            <p className="text-sm text-foreground/80">{edu}</p>
                                                        ) : (
                                                            <div className="space-y-1">
                                                                <div className="font-semibold">{edu.institution}</div>
                                                                <div className="text-sm">
                                                                    {edu.degree} {edu.degree && edu.field ? 'in' : ''} {edu.field}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">{edu.year}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-foreground/80">{JSON.stringify(analysis.education)}</p>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Languages */}
                            {analysis?.languages && analysis.languages.length > 0 && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base">Languages</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {analysis.languages.map((lang, i) => (
                                                <Badge key={i} variant="info">{lang}</Badge>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Skills Tab */}
                        <TabsContent value="skills" className="space-y-4">
                            {analysis?.skills && analysis.skills.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Technical Skills</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {analysis.skills.map((skill, i) => (
                                                <Badge key={i} variant="secondary" className="text-sm">{skill}</Badge>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {analysis?.keywords && analysis.keywords.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Keywords</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {analysis.keywords.map((kw, i) => (
                                                <span key={i} className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">{kw}</span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {analysis?.experience_years !== undefined && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Experience</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-2xl font-bold">{analysis.experience_years} <span className="text-base font-normal text-muted-foreground">year(s)</span></p>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>
                    </Tabs>
                )}
            </div>
        </AppLayout>
    );
}
