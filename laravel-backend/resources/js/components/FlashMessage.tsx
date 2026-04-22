import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import type { PageProps } from '@/types';
import { Toaster } from '@/components/ui/toaster';
import { toast } from 'sonner';

export default function FlashMessage() {
    const { flash } = usePage<PageProps>().props;
    const [prev, setPrev] = useState(flash);

    useEffect(() => {
        if (flash?.success && flash?.success !== prev?.success) {
            toast.success(flash.success);
        }
        if (flash?.error && flash?.error !== prev?.error) {
            toast.error(flash.error);
        }
        setPrev(flash);
    }, [flash]);

    return <Toaster />;
}