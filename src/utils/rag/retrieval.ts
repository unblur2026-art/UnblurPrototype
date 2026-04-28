/**
 * RAG Retrieval Utility
 * Given a user's query, fetches the most relevant document chunks
 * from Supabase using cosine similarity search (pgvector).
 */

import { createAdminClient } from '@/utils/supabase/admin';
import { generateEmbedding } from './embeddings';

export interface RetrievedChunk {
    id: string;
    document_id: string;
    content: string;
    similarity: number;
}

/**
 * Retrieve the top-K most relevant document chunks for a user's query.
 * Returns an empty array if no documents have been uploaded or embedded yet.
 */
export async function retrieveContext(
    query: string,
    userId: string,
    matchCount: number = 5,
    minSimilarity: number = 0.65
): Promise<RetrievedChunk[]> {
    try {
        const queryEmbedding = await generateEmbedding(query);
        const adminClient = createAdminClient();

        console.log(`[RAG] Searching for context (User: ${userId})`);
        const { data, error } = await adminClient.rpc('match_documents', {
            query_embedding: queryEmbedding,
            match_count: matchCount,
            filter_user_id: userId,
        });

        if (error) {
            console.error('[RAG] Supabase RPC Error:', error.message, error.details || '');
            return [];
        }

        if (!data || !Array.isArray(data)) {
            console.warn('[RAG] No data returned from match_documents');
            return [];
        }

        const filtered = (data as RetrievedChunk[]).filter(
            (chunk) => chunk.similarity >= minSimilarity
        );

        console.log(`[RAG] Vector search finished. Found ${data.length} total, ${filtered.length} above threshold (${minSimilarity})`);
        return filtered;
    } catch (err: any) {
        console.error('[RAG] Critical Retrieval Error:', err.message || err);
        return [];
    }
}

/**
 * Format retrieved chunks into a clean context block
 * to be injected into the AI prompt.
 */
export function formatContextForPrompt(chunks: RetrievedChunk[]): string {
    if (chunks.length === 0) return '';

    const contextBlock = chunks
        .map((chunk, i) => `[Source ${i + 1}]\n${chunk.content}`)
        .join('\n\n---\n\n');

    return `\n\n[PERSONAL VAULT CONTEXT — Only use the following if it directly answers the user's question. If it is not relevant, ignore it entirely and do NOT mention the vault, these sources, or that you searched any documents.]\n\n${contextBlock}\n\n`;
}
