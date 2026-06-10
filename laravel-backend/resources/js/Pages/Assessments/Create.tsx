import React, { useState } from 'react';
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
import { ArrowLeft, PlusCircle, Trash2, Sparkles, GripVertical } from 'lucide-react';

interface Job {
    id: number;
    title: string;
    company: string;
}

interface MCOption {
    label: string;
    value: string;
}

interface QuestionDraft {
    key: string;
    question_text: string;
    question_type: 'multiple_choice' | 'open_text';
    options: MCOption[];
    correct_answer: string;
    order: number;
}

interface Props {
    jobs: Job[];
}

let keyCounter = 0;
const newKey = () => `q_${++keyCounter}`;

const emptyQuestion = (): QuestionDraft => ({
    key: newKey(),
    question_text: '',
    question_type: 'multiple_choice',
    options: [
        { label: '', value: 'a' },
        { label: '', value: 'b' },
        { label: '', value: 'c' },
        { label: '', value: 'd' },
    ],
    correct_answer: 'a',
    order: 0,
});

export default function AssessmentCreate({ jobs }: Props) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(30);
    const [jobId, setJobId] = useState<string>('');
    const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);
    const [aiTopic, setAiTopic] = useState('');
    const [aiCount, setAiCount] = useState<number>(5);
    const [aiLoading, setAiLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    // AI question generation
    const generateWithAI = async () => {
        if (!aiTopic.trim()) return;
        setAiLoading(true);
        try {
            const res = await fetch('/assessments/generate-questions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content ?? '',
                },
                body: JSON.stringify({ topic: aiTopic, count: aiCount }),
            });
            if (!res.ok) throw new Error('Generation failed');
            const data = await res.json();
            const generated: QuestionDraft[] = (data.questions ?? []).map((q: {
                question_text: string;
                question_type: 'multiple_choice' | 'open_text';
                options?: MCOption[];
                correct_answer?: string;
            }, idx: number) => ({
                key: newKey(),
                question_text: q.question_text ?? '',
                question_type: q.question_type ?? 'multiple_choice',
                options: q.options ?? [
                    { label: '', value: 'a' },
                    { label: '', value: 'b' },
                    { label: '', value: 'c' },
                    { label: '', value: 'd' },
                ],
                correct_answer: q.correct_answer ?? 'a',
                order: idx,
            }));
            setQuestions(prev => [...prev, ...generated]);
        } catch {
            alert('AI generation failed. Please try again.');
        } finally {
            setAiLoading(false);
        }
    };

    const addQuestion = () => {
        setQuestions(prev => [...prev, { ...emptyQuestion(), order: prev.length }]);
    };

    const removeQuestion = (key: string) => {
        setQuestions(prev => prev.filter(q => q.key !== key));
    };

    const updateQuestion = (key: string, patch: Partial<QuestionDraft>) => {
        setQuestions(prev => prev.map(q => q.key === key ? { ...q, ...patch } : q));
    };

    const updateOption = (key: string, optIdx: number, label: string) => {
        setQuestions(prev => prev.map(q => {
            if (q.key !== key) return q;
            const opts = [...q.options];
            opts[optIdx] = { ...opts[optIdx], label };
            return { ...q, options: opts };
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post('/assessments', {
            title,
            description,
            time_limit_minutes: timeLimitMinutes,
            job_id: jobId || null,
            questions: JSON.stringify(questions.map((q, idx) => ({
                question_text: q.question_text,
                question_type: q.question_type,
                options: q.question_type === 'multiple_choice' ? q.options : null,
                correct_answer: q.question_type === 'multiple_choice' ? q.correct_answer : null,
                order: idx,
            }))),
        }, {
            onError: (e) => { setErrors(e); setSubmitting(false); },
            onSuccess: () => setSubmitting(false),
        });
    };

    return (
        <AppLayout>
            <Head title="Create Assessment" />

            <PageShell width="narrow">
                <PageHeader
                    title="Create Assessment"
                    description="Build a timed skill test and assign it to candidates."
                    actions={
                        <Button variant="ghost" size="sm" asChild>
                            <Link href="/assessments"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Assessments</Link>
                        </Button>
                    }
                />

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic info */}
                    <Card>
                        <CardHeader><CardTitle className="text-base">Assessment Details</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <Label htmlFor="title">Title *</Label>
                                <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Frontend React Skills Test" required />
                                {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="description">Description</Label>
                                <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Optional description for candidates..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <Label htmlFor="time">Time Limit (minutes) *</Label>
                                    <Input id="time" type="number" min={1} max={180} value={timeLimitMinutes} onChange={e => setTimeLimitMinutes(Number(e.target.value))} required />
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
                            </div>
                        </CardContent>
                    </Card>

                    {/* AI generator */}
                    <Card className="border-dashed border-purple-300 bg-purple-50/50 dark:bg-purple-900/10">
                        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-500" /> AI Question Generator</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Topic (e.g. React hooks, SQL joins, Python OOP)"
                                    value={aiTopic}
                                    onChange={e => setAiTopic(e.target.value)}
                                    className="flex-1"
                                />
                                <Input
                                    type="number"
                                    min={1}
                                    max={20}
                                    value={aiCount}
                                    onChange={e => setAiCount(Number(e.target.value))}
                                    className="w-20"
                                    title="Number of questions"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={generateWithAI}
                                    disabled={aiLoading || !aiTopic.trim()}
                                    className="border-purple-300 text-purple-700 hover:bg-purple-100"
                                >
                                    {aiLoading ? 'Generating…' : 'Generate'}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">Questions will be appended to the list below. You can edit or remove them before saving.</p>
                        </CardContent>
                    </Card>

                    {/* Questions */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold">Questions ({questions.length})</h2>
                            <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
                                <PlusCircle className="h-4 w-4 mr-1" /> Add Question
                            </Button>
                        </div>

                        {questions.map((q, idx) => (
                            <Card key={q.key} className="relative">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center gap-2">
                                        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40" />
                                        <span className="text-sm font-medium text-muted-foreground">Q{idx + 1}</span>
                                        <div className="flex items-center gap-1 ml-auto">
                                            <button
                                                type="button"
                                                onClick={() => updateQuestion(q.key, { question_type: q.question_type === 'multiple_choice' ? 'open_text' : 'multiple_choice' })}
                                                className="text-xs px-2 py-0.5 rounded border hover:bg-muted"
                                            >
                                                {q.question_type === 'multiple_choice' ? 'MC' : 'Open'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeQuestion(q.key)}
                                                className="text-red-400 hover:text-red-600 p-1 rounded"
                                                title="Remove question"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3 pt-0">
                                    <Textarea
                                        placeholder="Question text…"
                                        value={q.question_text}
                                        onChange={e => updateQuestion(q.key, { question_text: e.target.value })}
                                        rows={2}
                                        required
                                    />

                                    {q.question_type === 'multiple_choice' && (
                                        <div className="space-y-2">
                                            <p className="text-xs text-muted-foreground">Options — click label to mark as correct</p>
                                            {q.options.map((opt, oi) => (
                                                <div key={opt.value} className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuestion(q.key, { correct_answer: opt.value })}
                                                        className={`h-6 w-6 shrink-0 rounded-full border-2 transition-colors ${q.correct_answer === opt.value ? 'border-green-500 bg-green-500' : 'border-border'}`}
                                                        title="Mark as correct"
                                                    />
                                                    <span className="text-sm font-medium w-4 text-muted-foreground">{opt.value.toUpperCase()}.</span>
                                                    <Input
                                                        value={opt.label}
                                                        onChange={e => updateOption(q.key, oi, e.target.value)}
                                                        placeholder={`Option ${opt.value.toUpperCase()}`}
                                                        className="flex-1"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {q.question_type === 'open_text' && (
                                        <p className="text-xs text-muted-foreground italic">Open-text — candidates type a free-form answer. Reviewed manually.</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}

                        {questions.length === 0 && (
                            <EmptyState
                                title="No questions yet"
                                description="Add one manually or use AI generation above."
                                className="py-8 text-sm"
                            />
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="outline" asChild>
                            <Link href="/assessments">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={submitting || questions.length === 0}>
                            {submitting ? 'Saving…' : 'Create Assessment'}
                        </Button>
                    </div>
                </form>
            </PageShell>
        </AppLayout>
    );
}
