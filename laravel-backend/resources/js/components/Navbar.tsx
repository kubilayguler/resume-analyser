import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';
import {
    Briefcase, FileText, User, LogOut, Menu, X, Bell, ChevronDown,
    LayoutDashboard, Users, PlusCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function Navbar() {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;
    const isEmployer = user?.role === 'EMPLOYER';
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    const navLinks = isEmployer
        ? [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/jobs', label: 'İlanlarım', icon: Briefcase },
            { href: '/jobs/create', label: 'İlan Oluştur', icon: PlusCircle },
            { href: '/employer/applicants', label: 'Başvurular', icon: Users },
        ]
        : [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/jobs', label: 'İş İlanları', icon: Briefcase },
            { href: '/resumes', label: 'CV\'lerim', icon: FileText },
        ];

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur shadow-sm">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                            <Briefcase className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg font-bold text-gray-900">TalentBridge</span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn(
                                    'flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                    'text-gray-600 hover:text-gray-900 hover:bg-gray-100',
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
                            {isEmployer ? 'İşveren' : 'Aday'}
                        </Badge>

                        <div className="relative">
                            <button
                                onClick={() => setProfileOpen((o) => !o)}
                                className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase">
                                    {user?.username?.[0] ?? '?'}
                                </div>
                                <span className="max-w-[120px] truncate">{user?.username}</span>
                                <ChevronDown className="h-3 w-3 text-gray-500" />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 mt-1 w-48 rounded-lg border bg-white shadow-lg py-1 z-50">
                                    <Link
                                        href="/profile"
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        <User className="h-4 w-4" /> Profil
                                    </Link>
                                    <div className="border-t my-1" />
                                    <form onSubmit={handleLogout}>
                                        <button
                                            type="submit"
                                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                        >
                                            <LogOut className="h-4 w-4" /> Çıkış Yap
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        className="md:hidden p-2 rounded-md hover:bg-gray-100"
                        onClick={() => setMobileOpen((o) => !o)}
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="md:hidden border-t bg-white px-4 py-3 space-y-1">
                    {navLinks.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                            onClick={() => setMobileOpen(false)}
                        >
                            <Icon className="h-4 w-4" /> {label}
                        </Link>
                    ))}
                    <div className="border-t pt-2 mt-2">
                        <Link href="/profile" className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md">
                            <User className="h-4 w-4" /> Profil
                        </Link>
                        <form onSubmit={handleLogout}>
                            <button type="submit" className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md">
                                <LogOut className="h-4 w-4" /> Çıkış Yap
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </nav>
    );
}
