import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase client (frontend).
 *
 * Uses only the public/publishable key. Never use or expose the service_role
 * (secret) key in this app — it bypasses Row Level Security.
 *
 * When the env vars are missing we return `null` so the rest of the app can
 * keep working as a local preview and show an honest "not connected" state.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.',
    )
  }
  return supabase
}
