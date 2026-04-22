import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';
import {
    Briefcase, FileText, User, LogOut, Menu, X, Bell, ChevronDown,
    LayoutDashboard, Users, PlusCircle, Sun, Moon,
    Settings, ClipboardList, Video,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { Logo } from '@/components/Logo';

export default function Navbar() {
    const { auth, notifications_unread } = usePage<PageProps>().props;
    const user = auth.user;
    const isEmployer = user?.role === 'EMPLOYER';
    const unread = notifications_unread ?? 0;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const { theme, toggle: toggleTheme } = useTheme();

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    const navLinks = isEmployer
        ? [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/jobs', label: 'My Listings', icon: Briefcase },
            { href: '/jobs/create', label: 'Post a Job', icon: PlusCircle },
            { href: '/employer/applicants', label: 'Applications', icon: Users },
            { href: '/employer/candidates', label: 'Candidates', icon: User },
            { href: '/assessments', label: 'Tests', icon: ClipboardList },
            { href: '/interviews', label: 'Interviews', icon: Video },
        ]
        : [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/jobs', label: 'Job Listings', icon: Briefcase },
            { href: '/resumes', label: 'My CVs', icon: FileText },
            { href: '/applicant/applications', label: 'Applications', icon: ClipboardList },
        ];

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur shadow-sm">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/dashboard" className="flex items-center">
                        <Logo href="" />
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn(
                                    'flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                    'text-muted-foreground hover:text-foreground hover:bg-muted',
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* User menu */}
                    <div className="hidden md:flex items-center gap-2">

                        <Badge variant={isEmployer ? 'info' : 'success'} className="text-xs">
                            {isEmployer ? 'Employer' : 'Applicant'}
                        </Badge>

                        {/* Notification bell */}
                        {!isEmployer && (
                            <Link href="/notifications" className="relative p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                                <Bell className="h-5 w-5" />
                                {unread > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                                        {unread > 9 ? '9+' : unread}
                                    </span>
                                )}
                            </Link>
                        )}

                        <div className="relative">
                            <button
                                onClick={() => setProfileOpen((o) => !o)}
                                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            >
                                <Settings className="h-5 w-5 " />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 mt-1 w-48 rounded-lg border bg-popover text-popover-foreground shadow-lg z-50">
                                    <Link
                                        href="/profile"
                                        className="flex w-full h-full items-center gap-2 px-3 py-2 text-sm rounded-t-lg hover:bg-muted"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        <User className="h-4 w-4" /> Profile
                                    </Link>

                                    <div className="border-t" />

                                    <button
                                        onClick={toggleTheme}
                                        className="flex w-full h-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                                        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                                    >
                                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                                    </button>

                                    <div className="border-t" />

                                    <form onSubmit={handleLogout}>
                                        <button
                                            type="submit"
                                            className="flex w-full h-full items-center gap-2 px-3 py-2 text-sm text-red-500 rounded-b-lg hover:bg-muted"
                                        >
                                            <LogOut className="h-4 w-4" /> Log Out
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        className="md:hidden p-2 rounded-md text-foreground hover:bg-muted"
                        onClick={() => setMobileOpen((o) => !o)}
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {
                mobileOpen && (
                    <div className="md:hidden border-t bg-background px-4 py-3 space-y-1">
                        {navLinks.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                onClick={() => setMobileOpen(false)}
                            >
                                <Icon className="h-4 w-4" /> {label}
                            </Link>
                        ))}
                        <div className="border-t pt-2 mt-2">
                            <Link href="/profile" className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md">
                                <User className="h-4 w-4" /> Profile
                            </Link>
                            <form onSubmit={handleLogout}>
                                <button type="submit" className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md">
                                    <LogOut className="h-4 w-4" /> Log Out
                                </button>
                            </form>
                        </div>
                    </div>
                )
            }
        </nav >
    );
}
