import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FilterBarProps {
    children: ReactNode;
    className?: string;
}

export function FilterBar({ children, className }: FilterBarProps) {
    return (
        <div className={cn('rounded-xl border bg-card/60 p-3 backdrop-blur-sm', className)}>
            <div className="flex flex-wrap items-end gap-3">{children}</div>
        </div>
    );
}
