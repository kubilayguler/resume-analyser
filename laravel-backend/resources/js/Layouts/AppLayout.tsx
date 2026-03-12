import React, { type ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import FlashMessage from '@/components/FlashMessage';

interface AppLayoutProps {
    children: ReactNode;
    title?: string;
}

export default function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <FlashMessage />
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
