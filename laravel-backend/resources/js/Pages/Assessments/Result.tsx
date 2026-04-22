import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, HelpCircle, ArrowLeft, Trophy } from 'lucide-react';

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
    answers: Record<string, string>;
}

interface AssessmentResultProps {
    assessment: { id: number; title: string; questions: Question[] };
    submission: Submission;
}

export default function AssessmentResult({ assessment, submission }: AssessmentResultProps) {
    const questions = assessment.questions;
    const answers = submission.answers ?? {};

    return (
        <AppLayout>
            <Head title={`Test Completed: ${assessment.title}`} />

            <div className="max-w-3xl mx-auto space-y-6 pt-12">
                <Card className="text-center shadow-sm">
                    <CardContent className="py-16 space-y-6">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-yellow-100 mx-auto">
                            <Trophy className="h-12 w-12 text-yellow-500" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight">Test Completed</h1>
                        <p className="text-lg text-muted-foreground max-w-md mx-auto">
                            Your answers have been submitted to the employer. Thank you for your time!
                        </p>
                        
                        <div className="pt-8 flex flex-col sm:flex-row justify-center gap-4">
                            <Button asChild size="lg">
                                <Link href="/dashboard">Back to Dashboard</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
