import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('Login request body:', body);
        const response = await fetch('http://localhost:5000/login', {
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