/**
 * POST /api/rag/upload
 *
 * Accepts a text file or PDF content from the Resource Vault.
 * Chunks the text, generates embeddings, and stores them in Supabase.
 *
 * Request body (multipart/form-data):
 *   - file: File (text/plain, application/pdf)
 *   - name: string (display name)
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { generateEmbedding, chunkText } from '@/utils/rag/embeddings';

export async function POST(req: NextRequest) {
    try {
        const supabase = await createClient();
        const adminClient = createAdminClient();
        // pdf-parse v1 — simple buffer API
        const pdf = require('pdf-parse');

        // Get the authenticated user (via session client)
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get('file') as File;
        const name = formData.get('name') as string || file?.name || 'Untitled';

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        let text = '';
        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
            console.log(`[RAG] Parsing PDF: ${file.name}`);
            const buffer = Buffer.from(await file.arrayBuffer());
            const pdfData = await pdf(buffer);
            text = pdfData.text;
        } else {
            text = await file.text();
        }

        // Sanitize: remove null bytes and invalid Unicode escape sequences
        // that cause Supabase/PostgreSQL JSON insertion to fail
        text = text
            .replace(/\0/g, '')
            .replace(/[\uFFFD]/g, '')
            .replace(/\\u[0-9a-fA-F]{0,3}(?![0-9a-fA-F])/g, '')
            .replace(/[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD]/g, ' ')
            .trim();

        if (!text || text.trim().length < 10) {
            return NextResponse.json({ error: 'File appears empty or unreadable after parsing' }, { status: 400 });
        }

        // 1. Create the document record in Supabase (using Admin to ensure success)
        const { data: document, error: docError } = await adminClient
            .from('documents')
            .insert({
                user_id: user.id,
                name,
                size: file.size,
                type: file.type,
            })
            .select()
            .single();

        if (docError || !document) {
            throw new Error(`Failed to create document record: ${docError?.message}`);
        }

        // 2. Chunk the text
        const chunks = chunkText(text);
        console.log(`[RAG] Document "${name}" extracted → ${chunks.length} chunks`);

        // 3. Embed all chunks in parallel and save to Supabase
        const embeddings = await Promise.all(chunks.map(chunk => generateEmbedding(chunk)));
        const chunkInserts = chunks.map((content, i) => ({
            document_id: document.id,
            user_id: user.id,
            content,
            embedding: embeddings[i],
            chunk_index: i,
        }));

        const { error: chunkError } = await adminClient
            .from('document_chunks')
            .insert(chunkInserts);

        if (chunkError) {
            throw new Error(`Failed to store chunks: ${chunkError.message}`);
        }

        return NextResponse.json({
            success: true,
            document_id: document.id,
            chunks_created: chunks.length,
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.error('[RAG Upload Error]', message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
