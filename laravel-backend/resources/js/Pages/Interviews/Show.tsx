import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/page/EmptyState';
import { PageHeader } from '@/components/page/PageHeader';
import { PageShell } from '@/components/page/PageShell';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Clock, Users, Briefcase, ChevronDown, ChevronUp, Play } from 'lucide-react';

interface InterviewResponse {
    id: number;
    duration_seconds: number | null;
    submitted_at: string;
    user: { id: number; username: string; email: string };
}

interface InterviewQuestion {
    id: number;
    question_text: string;
    time_limit_seconds: number;
    order: number;
    responses: InterviewResponse[];
}

interface VideoInterview {
    id: number;
    title: string;
    description: string | null;
    created_at: string;
    job: { id: number; title: string; company: string } | null;
    questions: InterviewQuestion[];
}

interface Props {
    interview: VideoInterview;
}

function formatDuration(sec: number | null) {
    if (!sec) return '—';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export default function InterviewShow({ interview }: Props) {
    const [expandedQ, setExpandedQ] = useState<number | null>(
        interview.questions.length > 0 ? interview.questions[0].id : null
    );

    const handleDelete = () => {
        if (confirm('Delete this interview and all responses?')) {
            router.delete(`/interviews/${interview.id}`);
        }
    };

    const totalResponses = interview.questions.reduce((sum, q) => sum + q.responses.length, 0);
    const uniqueRespondents = new Set(
        interview.questions.flatMap(q => q.responses.map(r => r.user.id))
    ).size;

    return (
        <AppLayout>
            <Head title={interview.title} />

            <PageShell width="default">
                <PageHeader
                    title={interview.title}
                    description={interview.description ?? undefined}
                    actions={
                        <>
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/interviews"><ArrowLeft className="h-4 w-4 mr-1" /> Back</Link>
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>Delete</Button>
                        </>
                    }
                />

                {/* Stats bar */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    {interview.job && (
                        <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5" />
                            {interview.job.title} @ {interview.job.company}
                        </span>
                    )}
                    <span>{interview.questions.length} question{interview.questions.length !== 1 ? 's' : ''}</span>
                    <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {uniqueRespondents} respondent{uniqueRespondents !== 1 ? 's' : ''} · {totalResponses} response{totalResponses !== 1 ? 's' : ''}
                    </span>
                </div>

                {/* Questions accordion */}
                <div className="space-y-3">
                    {interview.questions.map((q, qi) => {
                        const isOpen = expandedQ === q.id;
                        return (
                            <Card key={q.id}>
                                <button
                                    type="button"
                                    className="w-full text-left"
                                    onClick={() => setExpandedQ(isOpen ? null : q.id)}
                                >
                                    <CardHeader className="pb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1">
                                                <p className="text-sm font-medium">Q{qi + 1}. {q.question_text}</p>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {Math.floor(q.time_limit_seconds / 60) > 0
                                                            ? `${Math.floor(q.time_limit_seconds / 60)}m ${q.time_limit_seconds % 60}s`
                                                            : `${q.time_limit_seconds}s`} limit
                                                    </span>
                                                    <Badge variant="secondary" className="text-xs">
                                                        {q.responses.length} response{q.responses.length !== 1 ? 's' : ''}
                                                    </Badge>
                                                </div>
                                            </div>
                                            {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                                        </div>
                                    </CardHeader>
                                </button>

                                {isOpen && (
                                    <CardContent className="pt-0 border-t">
                                        {q.responses.length === 0 ? (
                                            <EmptyState title="No responses yet" className="border-none py-4 text-sm" />
                                        ) : (
                                            <div className="divide-y">
                                                {q.responses.map(r => (
                                                    <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-medium">{r.user.username}</p>
                                                            <p className="text-xs text-muted-foreground">{r.user.email}</p>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xs text-muted-foreground">
                                                                {formatDuration(r.duration_seconds)}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {formatDate(r.submitted_at)}
                                                            </span>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                asChild
                                                            >
                                                                <a
                                                                    href={`/interviews/questions/${q.id}/response/${r.user.id}`}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                >
                                                                    <Play className="h-3.5 w-3.5 mr-1" /> Watch
                                                                </a>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                )}
                            </Card>
                        );
                    })}
                </div>
            </PageShell>
        </AppLayout>
    );
}
