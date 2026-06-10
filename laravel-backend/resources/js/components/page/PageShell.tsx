import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageWidth = 'full' | 'wide' | 'default' | 'narrow';

interface PageShellProps {
    children: ReactNode;
    className?: string;
    width?: PageWidth;
}

const widthClasses: Record<PageWidth, string> = {
    full: '',
    wide: 'mx-auto max-w-6xl',
    default: 'mx-auto max-w-5xl',
    narrow: 'mx-auto max-w-3xl',
};

export function PageShell({ children, className, width = 'full' }: PageShellProps) {
    return (
        <section className={cn('space-y-6', widthClasses[width], className)}>
            {children}
        </section>
    );
}
