import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, CheckCircle, XCircle, HelpCircle, Users, Briefcase } from 'lucide-react';

interface Question {
    id: number;
    question_text: string;
    question_type: 'multiple_choice' | 'open_text';
    options: { label: string; value: string }[] | null;
    correct_answer: string | null;
    order: number;
}

interface Submission {
    id: number;
    score: number | null;
    submitted_at: string;
    started_at: string;
    answers: Record<string, string>;
    user: { id: number; username: string; email: string };
}

interface Assessment {
    id: number;
    title: string;
    description: string | null;
    time_limit_minutes: number;
    created_at: string;
    job: { id: number; title: string; company: string } | null;
    questions: Question[];
    submissions: Submission[];
}

interface Props {
    assessment: Assessment;
}

function scoreColor(score: number | null) {
    if (score === null) return 'secondary';
    if (score >= 80) return 'success';
    if (score >= 50) return 'warning';
    return 'destructive';
}

export default function AssessmentShow({ assessment }: Props) {
    const questions = assessment.questions ?? [];
    const submissions = assessment.submissions ?? [];

    const handleDelete = () => {
        if (confirm('Delete this assessment? All submissions will be lost.')) {
            router.delete(`/assessments/${assessment.id}`);
        }
    };

    return (
        <AppLayout>
            <Head title={assessment.title} />

            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/assessments"><ArrowLeft className="h-4 w-4" /></Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold">{assessment.title}</h1>
                        {assessment.description && <p className="text-muted-foreground text-sm">{assessment.description}</p>}
                    </div>
                    <Button variant="destructive" size="sm" onClick={handleDelete}>Delete</Button>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {assessment.time_limit_minutes} min</span>
                    <span>{questions.length} question{questions.length !== 1 ? 's' : ''}</span>
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {submissions.length} submission{submissions.length !== 1 ? 's' : ''}</span>
                    {assessment.job && (
                        <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> {assessment.job.title} @ {assessment.job.company}</span>
                    )}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Questions */}
                    <div className="space-y-3">
                        <h2 className="font-semibold">Questions</h2>
                        {questions.map((q, idx) => (
                            <Card key={q.id}>
                                <CardContent className="py-3 px-4">
                                    <p className="text-sm font-medium">Q{idx + 1}. {q.question_text}</p>
                                    {q.question_type === 'multiple_choice' && q.options && (
                                        <div className="mt-2 space-y-1">
                                            {q.options.map(o => (
                                                <div key={o.value} className={`flex items-center gap-2 text-xs px-2 py-0.5 rounded ${o.value === q.correct_answer ? 'bg-green-50 text-green-700 dark:bg-green-900/20' : 'text-muted-foreground'}`}>
                                                    {o.value === q.correct_answer
                                                        ? <CheckCircle className="h-3 w-3" />
                                                        : <span className="w-3" />}
                                                    <span>{o.value.toUpperCase()}. {o.label}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {q.question_type === 'open_text' && (
                                        <p className="text-xs text-muted-foreground mt-1 italic">Open-text answer</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Submissions */}
                    <div className="space-y-3">
                        <h2 className="font-semibold">Submissions</h2>
                        {submissions.length === 0 ? (
                            <Card>
                                <CardContent className="py-8 text-center text-muted-foreground text-sm">
                                    No submissions yet
                                </CardContent>
                            </Card>
                        ) : (
                            submissions.map(s => (
                                <Card key={s.id}>
                                    <CardContent className="py-3 px-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium">{s.user.username}</p>
                                                <p className="text-xs text-muted-foreground">{s.user.email}</p>
                                            </div>
                                            <div className="text-right space-y-1">
                                                {s.score !== null ? (
                                                    <Badge variant={scoreColor(s.score)} className="text-xs">{s.score}%</Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="text-xs">Pending review</Badge>
                                                )}
                                                <p className="text-xs text-muted-foreground">{new Date(s.submitted_at).toLocaleDateString()}</p>
                                            </div>
                                        </div>

                                        {/* Per-question answers summary */}
                                        <div className="mt-3 space-y-1">
                                            {questions.map((q, qi) => {
                                                const given = s.answers[String(q.id)];
                                                const correct = q.question_type === 'multiple_choice' && q.correct_answer
                                                    ? given === q.correct_answer
                                                    : null;
                                                return (
                                                    <div key={q.id} className="flex items-start gap-2 text-xs text-muted-foreground">
                                                        {correct === true && <CheckCircle className="h-3.5 w-3.5 text-green-500 mt-0.5 flex-shrink-0" />}
                                                        {correct === false && <XCircle className="h-3.5 w-3.5 text-red-500 mt-0.5 flex-shrink-0" />}
                                                        {correct === null && <HelpCircle className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />}
                                                        <span>
                                                            <span className="text-foreground font-medium">Q{qi + 1}: </span>
                                                            {q.question_type === 'multiple_choice'
                                                                ? (q.options?.find(o => o.value === given)?.label ?? given ?? '—')
                                                                : (given ? `"${given.slice(0, 60)}${given.length > 60 ? '…' : ''}"` : '—')
                                                            }
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
