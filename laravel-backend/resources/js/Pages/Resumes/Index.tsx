import React, { useRef, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { PageProps, Resume, Job } from '@/types';
import {
    FileText, Upload, Trash2, Download, Cpu, CheckCircle2,
    AlertCircle, Clock, Eye, Briefcase, X,
} from 'lucide-react';

interface ResumesIndexProps extends PageProps {
    resumes: Resume[];
    jobs: Job[];
    errors?: Record<string, string>;
}

export default function ResumesIndex({ auth, resumes, jobs, errors = {} }: ResumesIndexProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);
    const [previewFile, setPreviewFile] = useState<File | null>(null);
    const [analyzingId, setAnalyzingId] = useState<number | null>(null);

    const { data, setData, post, processing, reset } = useForm<{
        resume: File | null;
        job_id: string;
        is_general: boolean;
    }>({
        resume: null,
        job_id: '',
        is_general: true,
    });

    const handleFileChange = (file: File | null) => {
        setPreviewFile(file);
        setData('resume', file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFileChange(file);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/resumes', {
            forceFormData: true,
            onSuccess: () => {
                reset();
                setPreviewFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const handleDelete = (resumeId: number) => {
        if (confirm('Bu CV\'yi silmek istediğinizden emin misiniz?')) {
            router.delete(`/resumes/${resumeId}`);
        }
    };

    const handleAnalyze = (resumeId: number) => {
        setAnalyzingId(resumeId);
        router.post(
            `/resumes/${resumeId}/analyze`,
            {},
            { onFinish: () => setAnalyzingId(null) },
        );
    };

    return (
        <AppLayout>
            <Head title="CV'lerim" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">CV'lerim</h1>
                    <p className="text-muted-foreground mt-1">CV'lerinizi yükleyin, yönetin ve AI analizi yapın</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    {/* Upload Panel */}
                    <div className="lg:col-span-2 space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Upload className="h-4 w-4" /> CV Yükle
                                </CardTitle>
                                <CardDescription>PDF veya Word belgesi (max 10 MB)</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Drop Zone */}
                                    <div
                                        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${dragOver
                                                ? 'border-blue-400 bg-blue-50'
                                                : previewFile
                                                    ? 'border-green-400 bg-green-50'
                                                    : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                                            }`}
                                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                        onDragLeave={() => setDragOver(false)}
                                        onDrop={handleDrop}
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".pdf,.doc,.docx"
                                            className="sr-only"
                                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                                        />
                                        {previewFile ? (
                                            <>
                                                <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                                                <p className="text-sm font-medium text-green-700">{previewFile.name}</p>
                                                <p className="text-xs text-green-600">{formatFileSize(previewFile.size)}</p>
                                                <button
                                                    type="button"
                                                    className="absolute top-2 right-2 rounded-full bg-gray-100 p-1 hover:bg-gray-200"
                                                    onClick={(e) => { e.stopPropagation(); handleFileChange(null); }}
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                                                <p className="text-sm font-medium text-gray-700">Dosyayı sürükleyin veya tıklayın</p>
                                                <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX</p>
                                            </>
                                        )}
                                    </div>

                                    {errors.resume && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.resume}</AlertDescription>
                                        </Alert>
                                    )}

                                    {/* Job (optional) */}
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-medium">İş İlanına Bağla (İsteğe bağlı)</label>
                                        <select
                                            value={data.job_id}
                                            onChange={(e) => {
                                                setData('job_id', e.target.value);
                                                setData('is_general', e.target.value === '');
                                            }}
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                        >
                                            <option value="">Genel CV (ilanla ilişkilendirme)</option>
                                            {jobs.map((job) => (
                                                <option key={job.id} value={job.id}>
                                                    {job.title} — {job.company}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={!previewFile || processing}
                                    >
                                        <Upload className="h-4 w-4" />
                                        {processing ? 'Yükleniyor…' : 'CV\'yi Yükle'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* CV List */}
                    <div className="lg:col-span-3 space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-gray-900">Yüklenen CV'ler ({resumes.length})</h2>
                        </div>

                        {resumes.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-16 text-muted-foreground">
                                <FileText className="h-12 w-12 mb-3 opacity-20" />
                                <p className="font-medium">Henüz CV yüklemediniz</p>
                                <p className="text-sm mt-1">Sol taraftan ilk CV'nizi yükleyin</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {resumes.map((resume) => (
                                    <Card key={resume.id} className="hover:shadow-sm transition-shadow">
                                        <CardContent className="p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                                        <FileText className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-medium text-sm truncate">{resume.original_filename}</p>
                                                        <div className="flex flex-wrap items-center gap-2 mt-1">
                                                            <span className="text-xs text-muted-foreground">
                                                                {formatDate(resume.created_at)}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {formatFileSize(resume.file_size)}
                                                            </span>
                                                            {resume.is_general && (
                                                                <Badge variant="secondary" className="text-xs">Genel CV</Badge>
                                                            )}
                                                            {resume.job && (
                                                                <Badge variant="info" className="text-xs">
                                                                    <Briefcase className="h-2.5 w-2.5 mr-1" />
                                                                    {resume.job.title}
                                                                </Badge>
                                                            )}
                                                        </div>

                                                        {/* Analysis status */}
                                                        {resume.is_analyzed && resume.category && (
                                                            <div className="mt-2 flex items-center gap-2">
                                                                <Badge variant="success" className="text-xs">
                                                                    <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
                                                                    Analiz Edildi
                                                                </Badge>
                                                                <Badge variant="info" className="text-xs">{resume.category}</Badge>
                                                            </div>
                                                        )}
                                                        {!resume.is_analyzed && (
                                                            <div className="mt-2">
                                                                <Badge variant="warning" className="text-xs">
                                                                    <Clock className="h-2.5 w-2.5 mr-1" />
                                                                    Analiz bekliyor
                                                                </Badge>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex items-center gap-1 flex-shrink-0">
                                                    {resume.is_analyzed && (
                                                        <Button variant="ghost" size="icon" asChild title="Analiz Sonuçları">
                                                            <Link href={`/resumes/${resume.id}`}>
                                                                <Eye className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                    )}
                                                    {!resume.is_analyzed && (
                                                        <Button
                                                            variant="ghost" size="sm"
                                                            onClick={() => handleAnalyze(resume.id)}
                                                            disabled={analyzingId === resume.id}
                                                            title="AI ile Analiz Et"
                                                        >
                                                            <Cpu className="h-4 w-4" />
                                                            {analyzingId === resume.id ? 'Analiz ediliyor…' : 'Analiz Et'}
                                                        </Button>
                                                    )}
                                                    <Button variant="ghost" size="icon" asChild title="İndir">
                                                        <a href={`/resumes/${resume.id}/download`} target="_blank" rel="noopener noreferrer">
                                                            <Download className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                    <Button
                                                        variant="ghost" size="icon"
                                                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => handleDelete(resume.id)}
                                                        title="Sil"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Analyzing progress */}
                                            {analyzingId === resume.id && (
                                                <div className="mt-3">
                                                    <Progress value={75} className="h-1.5" />
                                                    <p className="text-xs text-muted-foreground mt-1">AI analizi yapılıyor…</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
