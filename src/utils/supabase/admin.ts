import { createClient } from '@supabase/supabase-js';

/**
 * Admin Client (Server-side ONLY)
 * Uses the SUPABASE_SERVICE_ROLE_KEY to bypass RLS.
 * Use this only for automated ingestion/indexing tasks where
 * you need to manage global data or high-privilege operations.
 */
export function createAdminClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
        throw new Error('Missing Supabase Admin environment variables (URL or Service Role Key)');
    }

    return createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}
