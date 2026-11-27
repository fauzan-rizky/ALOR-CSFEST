import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

/**
 * Normalizes a Supabase URL to its origin (strips accidental /rest/v1 or trailing paths).
 * @param {string} value
 * @returns {string}
 */
function normalizeSupabaseUrl(value) {
	if (!value) return '';
	try {
		return new URL(value).origin;
	} catch {
		return value;
	}
}

const supabaseUrl = normalizeSupabaseUrl(rawSupabaseUrl);

export const isSupabaseConfigured = Boolean(
	supabaseUrl &&
		supabaseAnonKey &&
		!supabaseUrl.includes('your-project-id') &&
		!supabaseAnonKey.includes('your-supabase-anon-key')
);

/**
 * Shared Supabase client for browser Auth and PostgREST queries.
 * Falls back to placeholder values when unconfigured so the UI can show
 * a friendly setup notice instead of crashing on module evaluation.
 */
export const supabase = createClient(
	supabaseUrl || 'https://placeholder.supabase.co',
	supabaseAnonKey || 'placeholder-anon-key',
	{
		auth: {
			persistSession: true,
			autoRefreshToken: true,
			detectSessionInUrl: true
		}
	}
);
