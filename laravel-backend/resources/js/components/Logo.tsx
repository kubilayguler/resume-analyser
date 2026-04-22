import { Briefcase } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';

interface LogoProps {
    className?: string;
    href?: string;
}

export function Logo({ className, href = '/' }: LogoProps) {
    const Component = href ? Link : 'div';
    const props = href ? { href } : {};
    return (
        <Component {...props} className={cn('flex items-center gap-2 px-6 py-2 border-primary border-b-2 rounded-3xl hover:bg-muted/50 transition-colors', className)}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Briefcase className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">KUBICV</span>
        </Component>
    );
}
