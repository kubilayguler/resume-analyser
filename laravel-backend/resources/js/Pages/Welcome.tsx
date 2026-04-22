import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Briefcase, Brain, TrendingUp, Users, CheckCircle, ArrowRight, Zap, Shield, Star, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Logo } from '@/components/Logo';
import { useTheme } from '@/hooks/useTheme';

interface WelcomeProps {
    stats: {
        activeJobs: number;
        totalUsers: number;
        analyzedCVs: number;
    };
}

const FEATURES = [
    {
        icon: Brain,
        title: 'AI-Powered CV Analysis',
        description: 'Upload your CV and get instant AI analysis — skills, experience, and professional summary extracted automatically.',
        color: 'text-blue-600 bg-blue-50',
    },
    {
        icon: TrendingUp,
        title: 'Smart Job Matching',
        description: 'Our AI computes a detailed match score between your CV and job requirements so you know where you stand.',
        color: 'text-green-600 bg-green-50',
    },
    {
        icon: Users,
        title: 'Employer Dashboard',
        description: 'Post listings, track applicants through a pipeline (Applied → Reviewing → Shortlisted), and review AI-analyzed CVs.',
        color: 'text-purple-600 bg-purple-50',
    },
    {
        icon: Zap,
        title: 'Async Video Interviews',
        description: 'Take video interviews on your own time — answer each question once and submit. No scheduling needed.',
        color: 'text-orange-600 bg-orange-50',
    },
    {
        icon: Shield,
        title: 'Skill Assessments',
        description: 'Employers can assign timed AI-generated tests. Showcase your skills before the first conversation.',
        color: 'text-red-600 bg-red-50',
    },
    {
        icon: Star,
        title: 'Category Prediction',
        description: 'Machine learning automatically categorizes your CV into the right industry — no manual tagging needed.',
        color: 'text-yellow-600 bg-yellow-50',
    },
];

const STEPS_SEEKER = [
    { step: '01', title: 'Create your account', desc: 'Sign up as a job seeker in under a minute.' },
    { step: '02', title: 'Upload your CV', desc: 'PDF or Word — we extract everything automatically.' },
    { step: '03', title: 'Get AI analysis', desc: 'Skills, experience, and a professional summary in seconds.' },
    { step: '04', title: 'Apply to jobs', desc: 'See your match score and apply with one click.' },
];

export default function Welcome({ stats }: WelcomeProps) {
    const { theme, toggle: toggleTheme } = useTheme();

    return (
        <>
            <Head title="Welcome to KUBICV" />
            <div className="min-h-screen bg-background text-foreground transition-colors duration-300">

                {/* ── Navbar ───────────────────────────────────────────── */}
                <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur shadow-sm">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
                        <Logo />
                        <div className="flex items-center gap-3">
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                title="Toggle Theme"
                                aria-label="Toggle Theme"
                            >
                                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                            </button>
                            <Link href="/login">
                                <Button variant="ghost" size="sm">Log In</Button>
                            </Link>
                            <Link href="/register">
                                <Button size="sm">Get Started Free</Button>
                            </Link>
                        </div>
                    </div>
                </header>

                {/* ── Hero ─────────────────────────────────────────────── */}
                <section className="relative overflow-hidden py-24 px-4 sm:px-6 lg:px-8">
                    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800" />
                    <div className="mx-auto max-w-4xl text-center space-y-8">
                        <Badge variant="info" className="text-sm px-4 py-1.5 rounded-full">
                            AI-Powered Recruitment Platform
                        </Badge>
                        <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-tight">
                            Land Your Dream Job<br />
                            <span className="text-primary">with AI on Your Side</span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                            KUBICV analyzes your CV with Gemini AI, predicts the best job categories, computes match scores,
                            and connects talent with employers — all in one modern platform.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="/register">
                                <Button size="lg" className="px-8 h-12 text-base gap-2">
                                    Start for Free <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link href="/login">
                                <Button variant="outline" size="lg" className="px-8 h-12 text-base">
                                    Sign In
                                </Button>
                            </Link>
                        </div>

                        {/* Stats bar */}
                        <div className="flex flex-wrap justify-center gap-8 pt-4">
                            {[
                                { label: 'Active Listings', value: stats.activeJobs.toLocaleString() },
                                { label: 'Registered Users', value: stats.totalUsers.toLocaleString() },
                                { label: 'CVs Analyzed', value: stats.analyzedCVs.toLocaleString() },
                            ].map(({ label, value }) => (
                                <div key={label} className="text-center">
                                    <p className="text-3xl font-bold text-primary">{value}</p>
                                    <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── Features ─────────────────────────────────────────── */}
                <section className="py-20 px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <div className="text-center mb-14">
                            <h2 className="text-3xl font-bold tracking-tight">Everything you need to get hired</h2>
                            <p className="text-muted-foreground mt-3 text-lg max-w-xl mx-auto">From upload to offer — KUBICV handles the heavy lifting with AI.</p>
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {FEATURES.map(({ icon: Icon, title, description, color }) => (
                                <Card key={title} className="hover:shadow-md transition-shadow">
                                    <CardContent className="p-6 space-y-3">
                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
                                            <Icon className="h-6 w-6" />
                                        </div>
                                        <h3 className="font-semibold text-lg">{title}</h3>
                                        <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── How it works ─────────────────────────────────────── */}
                <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-800/30">
                    <div className="mx-auto max-w-4xl">
                        <div className="text-center mb-14">
                            <h2 className="text-3xl font-bold tracking-tight">How it works for job seekers</h2>
                        </div>
                        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                            {STEPS_SEEKER.map(({ step, title, desc }) => (
                                <div key={step} className="relative text-center">
                                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white text-lg font-bold">
                                        {step}
                                    </div>
                                    <h3 className="font-semibold mb-1">{title}</h3>
                                    <p className="text-sm text-muted-foreground">{desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── CTA ──────────────────────────────────────────────── */}
                <section className="py-24 px-4 sm:px-6 lg:px-8 text-center">
                    <div className="mx-auto max-w-2xl space-y-6">
                        <h2 className="text-4xl font-extrabold tracking-tight">Ready to get started?</h2>
                        <p className="text-muted-foreground text-lg">It's free. No credit card required.</p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="/register?role=JOB_SEEKER">
                                <Button size="lg" className="px-8 h-12 gap-2">
                                    <Users className="h-4 w-4" /> I'm looking for a job
                                </Button>
                            </Link>
                            <Link href="/register?role=EMPLOYER">
                                <Button variant="outline" size="lg" className="px-8 h-12 gap-2">
                                    <Briefcase className="h-4 w-4" /> I'm hiring
                                </Button>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ── Footer ───────────────────────────────────────────── */}
                <footer className="border-t py-8 px-4 text-center text-sm text-muted-foreground">
                    © {new Date().getFullYear()} KUBICV. All rights reserved.
                </footer>
            </div>
        </>
    );
}
