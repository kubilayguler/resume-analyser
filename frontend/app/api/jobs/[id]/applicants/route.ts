import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    const searchParams = request.nextUrl.searchParams;
    const backendUrl = new URL(`${BACKEND_URL}/jobs/${params.id}/applicants`);

    searchParams.forEach((value, key) => {
        backendUrl.searchParams.append(key, value);
    });

    try {
        const authHeader = request.headers.get('Authorization');
        const response = await fetch(backendUrl.toString(), {
            headers: {
                'Authorization': authHeader || '',
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('Fetch error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
