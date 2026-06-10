import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/page/EmptyState';
import { PageHeader } from '@/components/page/PageHeader';
import { PageShell } from '@/components/page/PageShell';
import { formatDate } from '@/lib/utils';
import { Video, PlusCircle, Eye, Trash2, Briefcase } from 'lucide-react';

interface VideoInterview {
    id: number;
    title: string;
    description: string | null;
    created_at: string;
    questions_count: number;
    job: { id: number; title: string; company: string } | null;
}

interface Props {
    interviews: VideoInterview[];
}

export default function InterviewIndex({ interviews }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Delete this video interview? All recorded responses will be lost.')) {
            router.delete(`/interviews/${id}`);
        }
    };

    return (
        <AppLayout>
            <Head title="Video Interviews" />

            <PageShell width="default">
                <PageHeader
                    title="Video Interviews"
                    description="Create async video interview sessions for candidates"
                    actions={
                        <Button asChild>
                            <Link href="/interviews/create">
                                <PlusCircle className="h-4 w-4 mr-1.5" /> New Interview
                            </Link>
                        </Button>
                    }
                />

                {interviews.length === 0 ? (
                    <EmptyState
                        icon={<Video className="h-6 w-6 opacity-60" />}
                        title="No video interviews yet"
                        description="Create interview sessions that candidates can complete at their own pace."
                        action={
                            <Button asChild>
                                <Link href="/interviews/create">
                                    <PlusCircle className="h-4 w-4 mr-1.5" /> Create Interview
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-4">
                        {interviews.map((iv) => (
                            <Card key={iv.id} className="hover:shadow-md transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <CardTitle className="text-base truncate">{iv.title}</CardTitle>
                                            {iv.description && (
                                                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{iv.description}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/interviews/${iv.id}`}>
                                                    <Eye className="h-3.5 w-3.5 mr-1" /> View
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-500 hover:text-red-700 hover:border-red-200"
                                                onClick={() => handleDelete(iv.id)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-0">
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                        {iv.job && (
                                            <span className="flex items-center gap-1">
                                                <Briefcase className="h-3.5 w-3.5" />
                                                {iv.job.title} @ {iv.job.company}
                                            </span>
                                        )}
                                        <span>{iv.questions_count} question{iv.questions_count !== 1 ? 's' : ''}</span>
                                        <Badge variant="secondary" className="ml-auto text-xs">
                                            {formatDate(iv.created_at)}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </PageShell>
        </AppLayout>
    );
}
