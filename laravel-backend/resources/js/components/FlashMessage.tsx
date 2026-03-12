import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';
import { CheckCircle, AlertCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function FlashMessage() {
    const { flash } = usePage<PageProps>().props;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setVisible(true);
            const timer = setTimeout(() => setVisible(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    if (!visible || (!flash?.success && !flash?.error)) return null;

    const isSuccess = !!flash.success;

    return (
        <div className="fixed top-20 right-4 z-50 w-80 animate-in slide-in-from-right">
            <div
                className={cn(
                    'flex items-start gap-3 rounded-lg border p-4 shadow-lg',
                    isSuccess
                        ? 'border-green-200 bg-green-50 text-green-800'
                        : 'border-red-200 bg-red-50 text-red-800',
                )}
            >
                {isSuccess
                    ? <CheckCircle className="h-5 w-5 flex-shrink-0 text-green-500" />
                    : <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-500" />}
                <p className="flex-1 text-sm">{flash.success ?? flash.error}</p>
                <button
                    onClick={() => setVisible(false)}
                    className="text-current opacity-60 hover:opacity-100"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
