import { Badge } from '@/components/ui/badge';

type StatusToken =
    | 'active'
    | 'inactive'
    | 'applied'
    | 'reviewed'
    | 'shortlisted'
    | 'rejected'
    | 'hired'
    | 'pending'
    | 'analyzed'
    | 'interview'
    | 'assessment'
    | 'open-to-work';

interface StatusBadgeProps {
    status: StatusToken | string;
    label?: string;
    className?: string;
}

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' | 'info' | 'outline' }> = {
    active: { label: 'Active', variant: 'success' },
    inactive: { label: 'Inactive', variant: 'outline' },
    applied: { label: 'Applied', variant: 'secondary' },
    reviewed: { label: 'Reviewed', variant: 'info' },
    shortlisted: { label: 'Shortlisted', variant: 'success' },
    rejected: { label: 'Rejected', variant: 'destructive' },
    hired: { label: 'Hired', variant: 'success' },
    pending: { label: 'Pending', variant: 'warning' },
    analyzed: { label: 'Analyzed', variant: 'success' },
    interview: { label: 'Interview', variant: 'info' },
    assessment: { label: 'Assessment', variant: 'warning' },
    'open-to-work': { label: 'Open to Work', variant: 'info' },
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    const config = statusConfig[status] || { label: status || 'Unknown', variant: 'outline' };

    return (
        <Badge variant={config.variant} className={className}>
            {label ?? config.label}
        </Badge>
    );
}
