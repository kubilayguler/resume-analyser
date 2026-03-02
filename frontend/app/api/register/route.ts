import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('Register request body:', body);
        const response = await fetch(`${BACKEND_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        console.log('Backend response:', response.status, data);
        return NextResponse.json(data);
    } catch (error) {
        console.error('Fetch error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}