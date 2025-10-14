import { NextRequest, NextResponse } from 'next/server';
import { buildBackendUrl } from '@/lib/api';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const backendUrl = new URL(buildBackendUrl('/jobs'));

    searchParams.forEach((value, key) => {
        backendUrl.searchParams.append(key, value);
    });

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
        console.error('Failed to fetch jobs from backend:', error);
        return NextResponse.json({ message: 'Unable to fetch jobs' }, { status: 500 });
    }
}
