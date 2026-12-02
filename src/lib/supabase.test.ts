import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { installFullClient, supabase, SUPABASE_KEY, SUPABASE_URL } from './supabase';

afterEach(() => vi.unstubAllGlobals());

const okFetch = () => {
  const fetch = vi.fn(async () => new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
};

// One file, one module instance: the visitor tests run before the full client is installed.
describe('supabase (visitor, before the admin loads)', () => {
  it('reads tables through the REST API with the visitor headers', async () => {
    const fetch = okFetch();
    const { error } = await supabase.from('services').select('id').eq('salon_id', 'elegance');
    expect(error).toBeNull();
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`${SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/services?select=id&salon_id=eq.elegance`);
    const headers = new Headers(init.headers);
    expect(headers.get('apikey')).toBe(SUPABASE_KEY);
    expect(headers.get('authorization')).toBe(`Bearer ${SUPABASE_KEY}`);
  });

  it('calls RPCs the same way', async () => {
    const fetch = okFetch();
    await supabase.rpc('salon_booking_open', { p_salon_id: 'elegance' });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/rest\/v1\/rpc\/salon_booking_open$/);
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ p_salon_id: 'elegance' }));
  });

  it('has no sign-in or storage until the admin installs its client', () => {
    expect(() => supabase.auth).toThrow(/admin client/);
    expect(() => supabase.storage).toThrow(/admin client/);
  });
});

describe('supabase (after the admin installs its client)', () => {
  it('routes every call through the signed-in client', () => {
    const full = { from: vi.fn(() => 'from'), rpc: vi.fn(() => 'rpc'), auth: 'auth', storage: 'storage' };
    installFullClient(full as unknown as SupabaseClient);
    expect(supabase.from('services')).toBe('from');
    expect(supabase.rpc('admin_stats', { p_from: 'x' })).toBe('rpc');
    expect(full.rpc).toHaveBeenCalledWith('admin_stats', { p_from: 'x' }, undefined);
    expect(supabase.auth).toBe('auth');
    expect(supabase.storage).toBe('storage');
  });
});
