import React, { type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { Logo } from '@/components/Logo';
import { useTheme } from '@/hooks/useTheme';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GuestLayoutProps {
    children: ReactNode;
}

export default function GuestLayout({ children }: GuestLayoutProps) {
    const { theme, toggle: toggleTheme } = useTheme();

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col">
            {/* Header */}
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

            {/* Content */}
            <div className="flex flex-1 items-center justify-center px-4 py-12 relative overflow-hidden">
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800" />
                {children}
            </div>

            {/* Footer */}
            <footer className="py-4 text-center text-sm text-muted-foreground border-t bg-background">
                © {new Date().getFullYear()} KUBICV. All rights reserved.
            </footer>
        </div>
    );
}
