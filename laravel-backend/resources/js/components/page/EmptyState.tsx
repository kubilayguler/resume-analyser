import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div
            className={cn(
                'rounded-xl border border-dashed px-6 py-14 text-center text-muted-foreground',
                className,
            )}
        >
            {icon && <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">{icon}</div>}
            <p className="text-lg font-semibold text-foreground">{title}</p>
            {description && <p className="mx-auto mt-1 max-w-xl text-sm">{description}</p>}
            {action && <div className="mt-5 flex items-center justify-center">{action}</div>}
        </div>
    );
}
