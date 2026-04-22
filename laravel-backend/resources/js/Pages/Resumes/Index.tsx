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
    AlertCircle, Clock, Eye, Briefcase, X, UserPlus,
} from 'lucide-react';
import axios from 'axios';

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
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);

    const { data, setData, post, processing, reset } = useForm<{
        resume: File | null;
        is_general: boolean;
    }>({
        resume: null,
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
        setUploadProgress(0);
        post('/resumes', {
            forceFormData: true,
            onProgress: (p) => setUploadProgress(p?.percentage ?? 0),
            onSuccess: () => {
                reset();
                setPreviewFile(null);
                setUploadProgress(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
            onError: () => setUploadProgress(null),
        });
    };

    const handleDelete = (resumeId: number) => {
        if (confirm('Are you sure you want to delete this CV?')) {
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

    const handleAutoFill = async (resumeId: number) => {
        try {
            const res = await axios.post(`/resumes/${resumeId}/auto-fill`);
            alert(res.data.message);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to auto-fill profile.');
        }
    };

    return (
        <AppLayout>
            <Head title="My CVs" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">My CVs</h1>
                    <p className="text-muted-foreground mt-1">Upload, manage and AI-analyze your CVs</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    {/* Upload Panel */}
                    <div className="lg:col-span-2 space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Upload className="h-4 w-4" /> Upload CV
                                </CardTitle>
                                <CardDescription>PDF or Word document (max 10 MB)</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Drop Zone */}
                                    <div
                                        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${dragOver
                                            ? 'border-blue-400 bg-blue-50 dark:bg-blue-950'
                                            : previewFile
                                                ? 'border-green-400 bg-green-50 dark:bg-green-950'
                                                : 'border-border hover:border-border/80 hover:bg-muted/50'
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
                                                    className="absolute top-2 right-2 rounded-full bg-muted p-1 hover:bg-muted/80"
                                                    onClick={(e) => { e.stopPropagation(); handleFileChange(null); }}
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                                                <p className="text-sm font-medium text-muted-foreground">Drag and drop or click to upload</p>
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

                                    <Button
                                        type="submit"
                                        className="w-full"
                                        disabled={!previewFile || processing}
                                    >
                                        <Upload className="h-4 w-4" />
                                        {processing ? 'Uploading…' : 'Upload CV'}
                                    </Button>

                                    {uploadProgress !== null && (
                                        <div className="space-y-1">
                                            <Progress value={uploadProgress} className="h-1.5" />
                                            <p className="text-xs text-center text-muted-foreground">{uploadProgress}%</p>
                                        </div>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* CV List */}
                    <div className="lg:col-span-3 space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-foreground">Uploaded CVs ({resumes.length})</h2>
                        </div>

                        {resumes.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-16 text-muted-foreground">
                                <FileText className="h-12 w-12 mb-3 opacity-20" />
                                <p className="font-medium">No CVs uploaded yet</p>
                                <p className="text-sm mt-1">Upload your first CV using the panel on the left</p>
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
                                                                <Badge variant="secondary" className="text-xs">General</Badge>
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
                                                                    Analyzed
                                                                </Badge>
                                                                <Badge variant="info" className="text-xs">{resume.category}</Badge>
                                                            </div>
                                                        )}
                                                        {!resume.is_analyzed && (
                                                            <div className="mt-2">
                                                                <Badge variant="warning" className="text-xs">
                                                                    <Clock className="h-2.5 w-2.5 mr-1" />
                                                                    Pending analysis
                                                                </Badge>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex items-center gap-1 flex-shrink-0">
                                                    {resume.is_analyzed && (
                                                        <>
                                                            <Button
                                                                variant="ghost" size="icon"
                                                                onClick={() => handleAutoFill(resume.id)}
                                                                title="Fill Profile with AI"
                                                            >
                                                                <UserPlus className="h-4 w-4" />
                                                            </Button>
                                                            <Button variant="ghost" size="icon" asChild title="Analysis Results">
                                                                <Link href={`/resumes/${resume.id}`}>
                                                                    <Eye className="h-4 w-4" />
                                                                </Link>
                                                            </Button>
                                                        </>
                                                    )}
                                                    {!resume.is_analyzed && (
                                                        <Button
                                                            variant="ghost" size="sm"
                                                            onClick={() => handleAnalyze(resume.id)}
                                                            disabled={analyzingId === resume.id}
                                                            title="Analyze with AI"
                                                        >
                                                            <Cpu className="h-4 w-4" />
                                                            {analyzingId === resume.id ? 'Analyzing…' : 'Analyze'}
                                                        </Button>
                                                    )}
                                                    <Button variant="ghost" size="icon" asChild title="Download">
                                                        <a href={`/resumes/${resume.id}/download`} target="_blank" rel="noopener noreferrer">
                                                            <Download className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                    <Button
                                                        variant="ghost" size="icon"
                                                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => handleDelete(resume.id)}
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Analyzing progress */}
                                            {analyzingId === resume.id && (
                                                <div className="mt-3">
                                                    <Progress value={75} className="h-1.5" />
                                                    <p className="text-xs text-muted-foreground mt-1">AI analysis in progress…</p>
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
