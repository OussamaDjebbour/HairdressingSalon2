import { PostgrestClient } from '@supabase/postgrest-js';
import type { SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error(
    'Missing Supabase env vars. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env (see .env.example).'
  );
}

/**
 * The client page only reads tables and calls RPCs as a visitor, so it talks to the REST API with
 * PostgREST's own client (~5 KB gzip) instead of supabase-js (~55 KB: auth, storage, realtime).
 * Same headers supabase-js sends for a visitor (apikey + the key as bearer).
 */
const visitor = new PostgrestClient(`${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1`, {
  headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  // Looked up at each call (PostgREST would keep the one present when the page loaded).
  fetch: (input, init) => fetch(input, init),
});

/** The full client, installed by the admin (src/lib/supabaseAdmin.ts) when it loads. */
let full: SupabaseClient | null = null;

/** Called once by src/lib/supabaseAdmin.ts: from then on every call goes through the signed-in client. */
export function installFullClient(client: SupabaseClient): void {
  full = client;
}

function fullClient(): SupabaseClient {
  if (!full) throw new Error('Sign-in and storage need the admin client: import src/lib/supabaseAdmin.ts first');
  return full;
}

type Client = Pick<SupabaseClient, 'from' | 'rpc' | 'auth' | 'storage'>;

/**
 * One handle for every data module: `from` and `rpc` go through the admin's signed-in client once
 * it is installed (so staff read what RLS gives staff), otherwise through the visitor client.
 * `auth` and `storage` only exist in the admin.
 */
export const supabase: Client = {
  // supabase-js's `from` is PostgREST's own (same package instance), so the visitor client can stand in.
  from: ((relation: string) => (full ?? (visitor as unknown as SupabaseClient)).from(relation)) as Client['from'],
  rpc: ((fn: string, args?: object, options?: object) =>
    (full ?? (visitor as unknown as SupabaseClient)).rpc(fn, args, options)) as Client['rpc'],
  get auth() {
    return fullClient().auth;
  },
  get storage() {
    return fullClient().storage;
  },
};
