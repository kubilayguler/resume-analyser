import * as React from 'react';
import { cn } from '@/lib/utils';
import { Label } from './label';
import { Input, type InputProps } from './input';

interface FormFieldProps extends InputProps {
    label: string;
    error?: string;
    hint?: string;
    wrapperClassName?: string;
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
    ({ label, error, hint, wrapperClassName, id, ...props }, ref) => {
        const fieldId = id ?? label.toLowerCase().replace(/\s+/g, '-');
        return (
            <div className={cn('space-y-1.5', wrapperClassName)}>
                <Label htmlFor={fieldId}>{label}</Label>
                <Input id={fieldId} ref={ref} {...props} />
                {error && <p className="text-xs text-destructive">{error}</p>}
                {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
        );
    },
);
FormField.displayName = 'FormField';

export { FormField };
