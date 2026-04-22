import { useEffect, useRef, useState, useCallback } from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AppLayout from '@/Layouts/AppLayout';
import { Clock, CheckCircle, AlertCircle, ChevronRight, ChevronLeft, Send } from 'lucide-react';

interface Option { label: string; value: string; }

interface Question {
    id: number;
    question_text: string;
    question_type: 'multiple_choice' | 'open_text';
    options: Option[] | null;
    order: number;
}

interface AssessmentTakeProps {
    assessment: {
        id: number;
        title: string;
        description?: string;
        time_limit_minutes: number;
        questions: Question[];
    };
    alreadySubmitted: boolean;
    existingScore?: number;
}

export default function AssessmentTake({ assessment, alreadySubmitted, existingScore }: AssessmentTakeProps) {
    const totalSeconds = assessment.time_limit_minutes * 60;
    const [timeLeft, setTimeLeft] = useState(totalSeconds);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const questions = assessment.questions;
    const current = questions[currentIdx];

    const handleSubmit = useCallback(() => {
        if (submitting) return;
        setSubmitting(true);
        if (timerRef.current) clearInterval(timerRef.current);

        router.post(`/assessments/${assessment.id}/submit`, { answers }, {
            onError: () => setSubmitting(false),
        });
    }, [answers, assessment.id, submitting]);

    useEffect(() => {
        if (submitting || alreadySubmitted) return;
        timerRef.current = setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    clearInterval(timerRef.current!);
                    handleSubmit();
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [submitting, alreadySubmitted, handleSubmit]);

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    const answeredCount = Object.keys(answers).length;
    const timerWarning = timeLeft < 60;

    if (submitting || alreadySubmitted) {
        return (
            <AppLayout>
                <Head title="Assessment Complete" />
                <div className="max-w-xl mx-auto py-16 text-center space-y-6">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mx-auto">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Assessment Submitted!</h1>
                        <p className="text-muted-foreground mt-2">{assessment.title}</p>
                    </div>
                    {existingScore !== undefined && existingScore !== null && (
                        <div className="rounded-xl border p-6 bg-card">
                            <p className="text-sm text-muted-foreground">Your Score</p>
                            <p className="text-5xl font-extrabold text-blue-600 mt-1">{existingScore}%</p>
                        </div>
                    )}
                    <Button onClick={() => router.visit('/dashboard')}>Back to Dashboard</Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title={`Assessment: ${assessment.title}`} />

            <div className="max-w-3xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{assessment.title}</h1>
                        {assessment.description && (
                            <p className="text-muted-foreground text-sm mt-1">{assessment.description}</p>
                        )}
                    </div>
                    <div className={`flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-lg font-bold ${timerWarning ? 'border-red-300 bg-red-50 text-red-600' : 'text-foreground'}`}>
                        <Clock className="h-5 w-5" />
                        {formatTime(timeLeft)}
                    </div>
                </div>

                {/* Overall progress */}
                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{answeredCount} of {questions.length} answered</span>
                        <span>Time elapsed: {formatTime(totalSeconds - timeLeft)}</span>
                    </div>
                    <Progress value={(answeredCount / questions.length) * 100} className="h-1.5" />
                </div>

                {timerWarning && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>Less than 1 minute remaining! The test will be auto-submitted when time runs out.</AlertDescription>
                    </Alert>
                )}

                {/* Question card */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <Badge variant="secondary">Question {currentIdx + 1} / {questions.length}</Badge>
                            <Badge variant={answers[current.id] !== undefined ? 'success' : 'outline'}>
                                {answers[current.id] !== undefined ? 'Answered' : 'Not answered'}
                            </Badge>
                        </div>
                        <CardTitle className="text-base font-medium mt-3 leading-relaxed">
                            {current.question_text}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {current.question_type === 'multiple_choice' && current.options ? (
                            <div className="space-y-3">
                                {current.options.map((opt) => {
                                    const selected = answers[current.id] === opt.value;
                                    return (
                                        <label
                                            key={opt.value}
                                            className={`flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors ${selected
                                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                                                    : 'hover:bg-muted/50'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name={`q_${current.id}`}
                                                value={opt.value}
                                                checked={selected}
                                                onChange={() => setAnswers(a => ({ ...a, [current.id]: opt.value }))}
                                                className="h-4 w-4 text-blue-600"
                                            />
                                            <span className="text-sm">{opt.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        ) : (
                            <textarea
                                className="w-full min-h-[160px] rounded-lg border bg-background p-3 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
                                placeholder="Type your answer here…"
                                value={answers[current.id] ?? ''}
                                onChange={e => setAnswers(a => ({ ...a, [current.id]: e.target.value }))}
                            />
                        )}
                    </CardContent>
                </Card>

                {/* Question navigation dots */}
                <div className="flex flex-wrap gap-2 justify-center">
                    {questions.map((q, i) => (
                        <button
                            key={q.id}
                            onClick={() => setCurrentIdx(i)}
                            className={`h-8 w-8 rounded-full text-xs font-medium transition-colors ${i === currentIdx
                                    ? 'bg-blue-600 text-white'
                                    : answers[q.id] !== undefined
                                        ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border border-green-300 dark:border-green-700'
                                        : 'bg-muted text-muted-foreground border'
                                }`}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>

                {/* Navigation buttons */}
                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}
                        disabled={currentIdx === 0}
                    >
                        <ChevronLeft className="h-4 w-4" /> Previous
                    </Button>

                    {currentIdx < questions.length - 1 ? (
                        <Button onClick={() => setCurrentIdx(i => i + 1)}>
                            Next <ChevronRight className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            <Send className="h-4 w-4" />
                            {submitting ? 'Submitting…' : 'Submit Assessment'}
                        </Button>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
