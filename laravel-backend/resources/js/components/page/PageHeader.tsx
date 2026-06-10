import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
    title: string;
    description?: string;
    eyebrow?: string;
    icon?: ReactNode;
    actions?: ReactNode;
    className?: string;
}

export function PageHeader({
    title,
    description,
    eyebrow,
    icon,
    actions,
    className,
}: PageHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}>
            <div className="min-w-0 space-y-1">
                {eyebrow && (
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {eyebrow}
                    </p>
                )}

                <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground sm:text-3xl">
                    {icon}
                    <span className="truncate">{title}</span>
                </h1>

                {description && (
                    <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                        {description}
                    </p>
                )}
            </div>

            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
