/**
 * POST /api/chat
 *
 * The main chat endpoint. Works in two modes:
 *
 * MODE 1 – Normal Chat (no documents uploaded):
 *   Forwards the user's message to the n8n webhook and streams
 *   the response back directly. Identical experience to ChatGPT.
 *
 * MODE 2 – RAG-Enhanced Chat (user has uploaded documents):
 *   Before calling n8n, silently retrieves the most relevant
 *   chunks from Supabase, injects them as context into the
 *   message, then calls n8n. The AI answers using personal knowledge.
 *
 * The user never has to do anything differently. Same chat box, same UX.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { retrieveContext, formatContextForPrompt } from '@/utils/rag/retrieval';

export async function POST(req: NextRequest) {
    try {
        const webhookUrl = process.env.N8N_WEBHOOK_URL;
        if (!webhookUrl || webhookUrl === 'your-n8n-webhook-url-here') {
            return NextResponse.json(
                { error: 'N8N_WEBHOOK_URL is not configured yet. Add it to .env.local.' },
                { status: 503 }
            );
        }

        const { message, messages, skipRag } = await req.json();
        const userMessage: string = message || messages?.[messages.length - 1]?.content || '';

        if (!userMessage.trim()) {
            return NextResponse.json({ error: 'Empty message' }, { status: 400 });
        }

        // --- RAG Context Injection (skipped when innovation context is active) ---
        let ragContext = '';
        let userId: string | undefined;
        if (!skipRag) {
            const supabase = await createClient();
            const { data: { user } } = await supabase.auth.getUser();
            userId = user?.id;

            if (user) {
                const chunks = await retrieveContext(userMessage, user.id);
                ragContext = formatContextForPrompt(chunks);
                if (ragContext) {
                    console.log(`[RAG] Injecting ${chunks.length} relevant chunks into prompt`);
                }
            }
        }

        // Build the final message payload for n8n
        // The system context is prepended to the user message invisibly
        const enrichedMessage = ragContext
            ? `${ragContext}\n\nUser question: ${userMessage}`
            : userMessage;

        const sessionId = userId || 'anonymous';
        const n8nResponse = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: enrichedMessage,
                originalMessage: userMessage,
                history: messages || [],
                userId: sessionId,
                sessionId: sessionId,   // ← used by n8n Simple Memory node
                hasRagContext: !!ragContext,
            }),
        });

        if (!n8nResponse.ok) {
            const errText = await n8nResponse.text();
            throw new Error(`n8n webhook returned ${n8nResponse.status}: ${errText}`);
        }

        // Robustly parse whatever n8n sends back
        const responseText = await n8nResponse.text();
        console.log('[Chat API] n8n status:', n8nResponse.status);
        console.log('[Chat API] n8n raw response:', responseText.slice(0, 500));

        // Handle empty body (n8n sometimes sends nothing on first activation)
        if (!responseText || responseText.trim() === '') {
            return NextResponse.json({
                response: "I received your message but the AI workflow didn't send a response yet. Make sure your n8n workflow is active and the 'Respond to Webhook' node is configured.",
            });
        }

        // Try JSON parsing
        try {
            const json = JSON.parse(responseText);

            // n8n agent with "Respond to Webhook" → { response: "..." } or { output: "..." }
            // n8n agent default last-node output → [{ output: "..." }]
            let reply: any;
            if (Array.isArray(json)) {
                // n8n returns array of node outputs: grab the first output field
                reply = json[0]?.output || json[0]?.response || json[0]?.message || json[0] || '';
            } else {
                reply = json.response || json.output || json.message || json.text || json || responseText;
            }

            // If the reply itself is an object, take its output/response field
            if (typeof reply === 'object' && reply !== null) {
                reply = reply.output || reply.response || reply.message || JSON.stringify(reply);
            }

            // --- SELF-HEAL: If reply is a string that is ACTUALLY another stringified JSON object ---
            if (typeof reply === 'string' && reply.trim().startsWith('{')) {
                try {
                    const nested = JSON.parse(reply);
                    reply = nested.response || nested.output || nested.message || reply;
                } catch { /* not valid JSON, keep as-is */ }
            }

            // Safety: If n8n sends back the literal expression (e.g. {{ $json.output }})
            if (typeof reply === 'string' && reply.includes('{{')) {
                return NextResponse.json({
                    response: "The AI agent failed to generate a response. Please check the 'Your First AI Agent' node in n8n for errors (it might be missing a prompt or have an invalid API key).",
                });
            }

            return NextResponse.json({ response: typeof reply === 'string' ? reply : JSON.stringify(reply) });
        } catch {
            // n8n returned plain text — BUT check if it's stringified JSON (common in n8n Text-mode response)
            if (responseText.trim().startsWith('{')) {
                try {
                    const json = JSON.parse(responseText);
                    const finalReply = json.response || json.output || json.message || responseText;
                    return NextResponse.json({ response: finalReply });
                } catch { /* valid fall-through */ }
            }
            return NextResponse.json({ response: responseText });
        }
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.error('[Chat API]', message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
