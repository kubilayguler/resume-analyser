import React, { type ReactNode, useEffect } from 'react';
import { usePage, router } from '@inertiajs/react';
import Navbar from '@/components/Navbar';
import FlashMessage from '@/components/FlashMessage';
import { useEchoNotification } from '@laravel/echo-react';
import { toast } from 'sonner';
import type { PageProps } from '@/types';

interface AppLayoutProps {
    children: ReactNode;
    title?: string;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const { auth } = usePage<PageProps>().props;

    useEchoNotification(
        auth.user ? `App.Models.User.${auth.user.id}` : '',
        (notification) => {
            if (notification && auth.user) {
                toast.info(`${notification.title} - ${notification.message}`);
                // Refresh unread count or page data
                router.reload({ only: ['notifications_unread'] });
            }
        }
    );

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Navbar />
            <FlashMessage />
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
