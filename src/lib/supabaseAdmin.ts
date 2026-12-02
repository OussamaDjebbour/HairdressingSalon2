/**
 * The admin's Supabase client (sign-in, session, photo storage). Imported only by admin code
 * (AdminShell, auth), so the client page never downloads supabase-js; importing it routes every
 * data call through the signed-in client (src/lib/supabase.ts).
 */
import { createClient } from '@supabase/supabase-js';
import { installFullClient, SUPABASE_KEY, SUPABASE_URL } from './supabase';

export const adminClient = createClient(SUPABASE_URL, SUPABASE_KEY);
installFullClient(adminClient);
