import { NextResponse } from 'next/server';

export async function GET() {
    const webhookUrl = process.env.N8N_INNOVATIONS_WEBHOOK_URL;
    if (!webhookUrl) {
        return NextResponse.json({ error: 'N8N_INNOVATIONS_WEBHOOK_URL not set' }, { status: 500 });
    }

    try {
        const res = await fetch(webhookUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error(`n8n returned ${res.status}`);
        const data = await res.json();
        return NextResponse.json(data);
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.error('[Innovations API]', message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
