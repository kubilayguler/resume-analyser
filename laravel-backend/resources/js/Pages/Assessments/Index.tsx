import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ClipboardList, PlusCircle, Trash2, Eye, Briefcase, Users } from 'lucide-react';

interface Assessment {
    id: number;
    title: string;
    description: string | null;
    time_limit_minutes: number;
    questions_count: number;
    submissions_count: number;
    created_at: string;
    job: { id: number; title: string; company: string } | null;
}

interface Props {
    assessments: Assessment[];
}

export default function AssessmentIndex({ assessments }: Props) {
    const handleDelete = (id: number) => {
        if (confirm('Delete this assessment? This cannot be undone.')) {
            router.delete(`/assessments/${id}`);
        }
    };

    return (
        <AppLayout>
            <Head title="Assessments" />

            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Skill Assessments</h1>
                        <p className="text-muted-foreground text-sm">Create timed tests for applicants</p>
                    </div>
                    <Button asChild>
                        <Link href="/assessments/create">
                            <PlusCircle className="h-4 w-4 mr-1.5" /> New Assessment
                        </Link>
                    </Button>
                </div>

                {assessments.length === 0 ? (
                    <Card>
                        <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
                            <ClipboardList className="h-12 w-12 text-muted-foreground/30" />
                            <p className="text-lg font-medium">No assessments yet</p>
                            <p className="text-muted-foreground text-sm">Create your first skill test to send to candidates</p>
                            <Button asChild className="mt-2">
                                <Link href="/assessments/create">
                                    <PlusCircle className="h-4 w-4 mr-1.5" /> Create Assessment
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4">
                        {assessments.map((a) => (
                            <Card key={a.id} className="hover:shadow-md transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <CardTitle className="text-base truncate">{a.title}</CardTitle>
                                            {a.description && (
                                                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{a.description}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/assessments/${a.id}`}>
                                                    <Eye className="h-3.5 w-3.5 mr-1" /> View
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-500 hover:text-red-700 hover:border-red-200"
                                                onClick={() => handleDelete(a.id)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-0">
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                        {a.job && (
                                            <span className="flex items-center gap-1">
                                                <Briefcase className="h-3.5 w-3.5" />
                                                {a.job.title} @ {a.job.company}
                                            </span>
                                        )}
                                        <span>{a.questions_count} question{a.questions_count !== 1 ? 's' : ''}</span>
                                        <span>{a.time_limit_minutes} min</span>
                                        <span className="flex items-center gap-1">
                                            <Users className="h-3.5 w-3.5" />
                                            {a.submissions_count} submission{a.submissions_count !== 1 ? 's' : ''}
                                        </span>
                                        <Badge variant="secondary" className="ml-auto text-xs">
                                            {new Date(a.created_at).toLocaleDateString()}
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
