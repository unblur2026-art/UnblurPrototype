import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';

export async function GET(req: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const adminClient = createAdminClient();
        const { data, error } = await adminClient
            .from('documents')
            .select('id, name, size, type, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) throw new Error(error.message);

        // Attach chunk counts
        const docsWithCounts = await Promise.all(
            (data || []).map(async (doc) => {
                const { count } = await adminClient
                    .from('document_chunks')
                    .select('id', { count: 'exact', head: true })
                    .eq('document_id', doc.id);
                return { ...doc, chunks: count ?? 0 };
            })
        );

        return NextResponse.json({ documents: docsWithCounts });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
