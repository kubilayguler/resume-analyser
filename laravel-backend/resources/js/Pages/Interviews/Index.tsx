import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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

            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Video Interviews</h1>
                        <p className="text-muted-foreground text-sm">Create async video interview sessions for candidates</p>
                    </div>
                    <Button asChild>
                        <Link href="/interviews/create">
                            <PlusCircle className="h-4 w-4 mr-1.5" /> New Interview
                        </Link>
                    </Button>
                </div>

                {interviews.length === 0 ? (
                    <Card>
                        <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
                            <Video className="h-12 w-12 text-muted-foreground/30" />
                            <p className="text-lg font-medium">No video interviews yet</p>
                            <p className="text-muted-foreground text-sm">Create interview sessions that candidates can complete at their own pace</p>
                            <Button asChild className="mt-2">
                                <Link href="/interviews/create">
                                    <PlusCircle className="h-4 w-4 mr-1.5" /> Create Interview
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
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
                                        <div className="flex items-center gap-2 flex-shrink-0">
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
                                            {new Date(iv.created_at).toLocaleDateString()}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
