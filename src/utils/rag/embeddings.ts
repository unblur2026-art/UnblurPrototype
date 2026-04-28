/**
 * Embeddings Utility — powered by Google Gemini gemini-embedding-001
 *
 * Uses outputDimensionality: 768 to stay compatible with the existing
 * Supabase pgvector schema (vector(768)).
 *
 * Setup: add GEMINI_API_KEY to .env.local (free key at https://aistudio.google.com/apikey)
 */

export const EMBEDDING_DIMENSION = 768;

const GEMINI_EMBEDDING_URL =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent';

/**
 * Generate a 768-dim vector embedding for a text string using Gemini.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your-gemini-api-key-here') {
        throw new Error(
            'GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey and add it to .env.local'
        );
    }

    const response = await fetch(`${GEMINI_EMBEDDING_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: 'models/gemini-embedding-001',
            content: {
                parts: [{ text: text.slice(0, 10000) }],
            },
            outputDimensionality: 768,
        }),
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Gemini Embeddings API error: ${err}`);
    }

    const data = await response.json();
    return data.embedding.values as number[];
}

/**
 * Split a large text document into overlapping chunks for embedding.
 * - chunkSize: approx characters per chunk
 * - overlap: characters of overlap between adjacent chunks (context continuity)
 */
export function chunkText(
    text: string,
    chunkSize: number = 1500,
    overlap: number = 200
): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
        const end = Math.min(start + chunkSize, text.length);
        const chunk = text.slice(start, end).trim();
        if (chunk.length > 50) {
            chunks.push(chunk);
        }
        start += chunkSize - overlap;
    }

    return chunks;
}
