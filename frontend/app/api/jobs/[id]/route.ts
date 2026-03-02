import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

interface RouteParams {
    params: Promise<{
        id: string;
    }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
    const { id } = await params;
    const backendUrl = `${BACKEND_URL}/jobs/${id}`;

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

export async function PUT(request: NextRequest, { params }: RouteParams) {
    const { id } = await params;
    try {
        const authHeader = request.headers.get('Authorization');
        const body = await request.json();
        const response = await fetch(`${BACKEND_URL}/jobs/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': authHeader || '',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('Fetch error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
