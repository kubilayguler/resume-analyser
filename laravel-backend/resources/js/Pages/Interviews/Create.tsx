import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/page/EmptyState';
import { PageHeader } from '@/components/page/PageHeader';
import { PageShell } from '@/components/page/PageShell';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, PlusCircle, Trash2, GripVertical, Clock } from 'lucide-react';

interface Job {
    id: number;
    title: string;
    company: string;
}

interface QuestionDraft {
    key: string;
    question_text: string;
    time_limit_seconds: number;
    order: number;
}

interface Props {
    jobs: Job[];
}

let keyCounter = 0;
const newKey = () => `iq_${++keyCounter}`;

const emptyQuestion = (order: number): QuestionDraft => ({
    key: newKey(),
    question_text: '',
    time_limit_seconds: 120,
    order,
});

export default function InterviewCreate({ jobs }: Props) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [jobId, setJobId] = useState<string>('');
    const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion(0)]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    const addQuestion = () => {
        setQuestions(prev => [...prev, emptyQuestion(prev.length)]);
    };

    const removeQuestion = (key: string) => {
        setQuestions(prev => prev.filter(q => q.key !== key));
    };

    const updateQuestion = (key: string, patch: Partial<QuestionDraft>) => {
        setQuestions(prev => prev.map(q => q.key === key ? { ...q, ...patch } : q));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post('/interviews', {
            title,
            description,
            job_id: jobId || null,
            questions: JSON.stringify(questions.map((q, idx) => ({
                question_text: q.question_text,
                time_limit_seconds: q.time_limit_seconds,
                order: idx,
            }))),
        }, {
            onError: (e) => { setErrors(e); setSubmitting(false); },
            onSuccess: () => setSubmitting(false),
        });
    };

    return (
        <AppLayout>
            <Head title="Create Video Interview" />

            <PageShell width="narrow">
                <PageHeader
                    title="Create Video Interview"
                    description="Configure interview prompts and per-question response limits."
                    actions={
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/interviews"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Interviews</Link>
                        </Button>
                    }
                />

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic info */}
                    <Card>
                        <CardHeader><CardTitle className="text-base">Interview Details</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    placeholder="e.g. Frontend Developer Interview"
                                    required
                                />
                                {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="description">Instructions for Candidates</Label>
                                <Textarea
                                    id="description"
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                    rows={3}
                                    placeholder="Explain the format, what to expect, any tips…"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="job">Linked Job (optional)</Label>
                                <select
                                    id="job"
                                    value={jobId}
                                    onChange={e => setJobId(e.target.value)}
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                >
                                    <option value="">— No specific job —</option>
                                    {jobs.map(j => (
                                        <option key={j.id} value={j.id}>{j.title} @ {j.company}</option>
                                    ))}
                                </select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Questions */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold">Interview Questions ({questions.length})</h2>
                            <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                                <PlusCircle className="h-4 w-4 mr-1" /> Add Question
                            </Button>
                        </div>

                        {questions.map((q, idx) => (
                            <Card key={q.key}>
                                <CardContent className="py-4 space-y-3">
                                    <div className="flex items-center gap-2">
                                        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40" />
                                        <span className="text-sm font-medium text-muted-foreground">Q{idx + 1}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeQuestion(q.key)}
                                            className="ml-auto text-red-400 hover:text-red-600 p-1 rounded"
                                            title="Remove question"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <Textarea
                                        placeholder="Question text (e.g. Tell us about a challenging project you worked on)"
                                        value={q.question_text}
                                        onChange={e => updateQuestion(q.key, { question_text: e.target.value })}
                                        rows={2}
                                        required
                                    />

                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <Label className="text-muted-foreground">Time limit:</Label>
                                        <select
                                            value={q.time_limit_seconds}
                                            onChange={e => updateQuestion(q.key, { time_limit_seconds: Number(e.target.value) })}
                                            className="h-8 rounded-md border border-input bg-background px-2 py-1 text-sm"
                                        >
                                            <option value={30}>30 seconds</option>
                                            <option value={60}>1 minute</option>
                                            <option value={90}>1.5 minutes</option>
                                            <option value={120}>2 minutes</option>
                                            <option value={180}>3 minutes</option>
                                            <option value={300}>5 minutes</option>
                                        </select>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {questions.length === 0 && (
                            <EmptyState
                                title="No questions yet"
                                description="Add at least one interview question."
                                className="py-8 text-sm"
                            />
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href="/interviews">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={submitting || questions.length === 0}>
                            {submitting ? 'Saving…' : 'Create Interview'}
                        </Button>
                    </div>
                </form>
            </PageShell>
        </AppLayout>
    );
}
