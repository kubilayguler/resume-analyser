import React, { type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { Briefcase } from 'lucide-react';

interface GuestLayoutProps {
    children: ReactNode;
}

export default function GuestLayout({ children }: GuestLayoutProps) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col">
            {/* Header */}
            <header className="flex items-center justify-center pt-10 pb-6">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-md">
                        <Briefcase className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-2xl font-bold text-gray-900">TalentBridge</span>
                </Link>
            </header>

            {/* Content */}
            <div className="flex flex-1 items-start justify-center px-4 pb-12">
                {children}
            </div>

            {/* Footer */}
            <footer className="py-4 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} TalentBridge. Tüm hakları saklıdır.
            </footer>
        </div>
    );
}
