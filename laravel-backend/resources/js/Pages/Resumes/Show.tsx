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
    education?: string;
    languages?: string[];
    strengths?: string[];
    improvement_areas?: string[];
    match_score?: number;
    keywords?: string[];
    contact?: { email?: string; phone?: string; linkedin?: string };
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
                        {isEmployer ? 'İlana Dön' : 'CV\'lerime Dön'}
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
                                    <h1 className="text-xl font-bold text-gray-900">{resume.original_filename}</h1>
                                    <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-muted-foreground">
                                        <span>Yüklenme: {formatDate(resume.created_at)}</span>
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
                                                <><CheckCircle2 className="h-3 w-3 mr-1" /> Analiz Edildi</>
                                            ) : (
                                                <><Clock className="h-3 w-3 mr-1" /> Analiz Bekliyor</>
                                            )}
                                        </Badge>
                                        {resume.category && <Badge variant="info">{resume.category}</Badge>}
                                        {resume.is_general && <Badge variant="secondary">Genel CV</Badge>}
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
                                        <Download className="h-4 w-4" /> İndir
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
                                            <><RefreshCw className="h-4 w-4 animate-spin" /> Analiz ediliyor…</>
                                        ) : (
                                            <><Cpu className="h-4 w-4" /> {resume.is_analyzed ? 'Yeniden Analiz Et' : 'AI Analizi Yap'}</>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </div>

                        {analyzing && (
                            <div className="mt-4">
                                <Progress value={60} className="h-2" />
                                <p className="text-xs text-muted-foreground mt-1.5">Yapay zeka CV'nizi analiz ediyor…</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Analysis Results */}
                {!resume.is_analyzed ? (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                            <Cpu className="h-12 w-12 text-gray-300 mb-4" />
                            <h3 className="font-semibold text-gray-700">Analiz Henüz Yapılmadı</h3>
                            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                                AI analizi yaparak CV'nin güçlü yönlerini, becerilerini ve kategori tahminini öğrenin.
                            </p>
                            {!isEmployer && (
                                <Button className="mt-4" onClick={handleAnalyze} disabled={analyzing}>
                                    <Cpu className="h-4 w-4" /> AI Analizi Başlat
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <Tabs defaultValue="summary">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="summary">Özet</TabsTrigger>
                            <TabsTrigger value="skills">Beceriler</TabsTrigger>
                            <TabsTrigger value="raw">Detaylar</TabsTrigger>
                        </TabsList>

                        {/* Summary Tab */}
                        <TabsContent value="summary" className="space-y-4">
                            {resume.summary && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <BookOpen className="h-4 w-4" /> AI Özeti
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-gray-700 leading-relaxed">{resume.summary}</p>
                                    </CardContent>
                                </Card>
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                {/* Category & Score */}
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base">Kategori</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {resume.category ? (
                                            <Badge variant="info" className="text-sm px-3 py-1">{resume.category}</Badge>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">Belirlenmedi</p>
                                        )}
                                    </CardContent>
                                </Card>

                                {analysis?.match_score !== undefined && (
                                    <Card>
                                        <CardHeader className="pb-3">
                                            <CardTitle className="text-base flex items-center gap-2">
                                                <Star className="h-4 w-4 text-yellow-500" /> Uyum Skoru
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

                            {/* Strengths */}
                            {analysis?.strengths && analysis.strengths.length > 0 && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base text-green-700">💪 Güçlü Yönler</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-1.5">
                                            {analysis.strengths.map((s, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm">
                                                    <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                                                    {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Improvement Areas */}
                            {analysis?.improvement_areas && analysis.improvement_areas.length > 0 && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base text-orange-700">🎯 Gelişim Alanları</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-1.5">
                                            {analysis.improvement_areas.map((a, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm">
                                                    <AlertCircle className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" />
                                                    {a}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Skills Tab */}
                        <TabsContent value="skills" className="space-y-4">
                            {analysis?.skills && analysis.skills.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Teknik Beceriler</CardTitle>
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
                                        <CardTitle className="text-base">Anahtar Kelimeler</CardTitle>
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

                            {analysis?.languages && analysis.languages.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Diller</CardTitle>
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

                            {analysis?.experience_years !== undefined && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Deneyim</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-2xl font-bold">{analysis.experience_years} <span className="text-base font-normal text-muted-foreground">yıl</span></p>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Raw Data Tab */}
                        <TabsContent value="raw">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Ham Analiz Verisi</CardTitle>
                                    <CardDescription>AI'dan dönen ham JSON verisi</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <pre className="rounded-lg bg-gray-50 p-4 text-xs overflow-auto max-h-96 text-gray-800">
                                        {JSON.stringify(resume.analysis_data, null, 2)}
                                    </pre>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                )}
            </div>
        </AppLayout>
    );
}
