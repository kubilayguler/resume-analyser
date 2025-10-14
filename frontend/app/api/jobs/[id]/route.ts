import { NextRequest, NextResponse } from 'next/server';
import { buildBackendUrl } from '@/lib/api';

interface RouteParams {
    params: Promise<{
        id: string;
    }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
    const { id } = await params;
    const backendUrl = buildBackendUrl(`/jobs/${id}`);

    try {
        const response = await fetch(backendUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            cache: 'no-store',
        });

        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error(`Failed to fetch job ${id} from backend:`, error);
        return NextResponse.json({ message: 'Unable to fetch job details' }, { status: 500 });
    }
}
