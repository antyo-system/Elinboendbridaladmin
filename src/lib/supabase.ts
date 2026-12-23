import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const DEFAULT_SUPABASE_URL = 'https://atbnjwuuzylbalibqrwo.supabase.co'
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_6ouJdixMqgLdTIg8HEPINA_4oLwXjnD'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim()
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY
).trim()

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    supabaseUrl.startsWith('http')
)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const SUPABASE_NOT_CONFIGURED_MESSAGE =
  'Database is not connected. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then redeploy.'

/** Returns the Supabase client or throws a clear error when env vars are missing. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(SUPABASE_NOT_CONFIGURED_MESSAGE)
  }
  return supabase
}

const MEDIA_BUCKET = 'media'

/** Uploads a product or article media file to the shared public bucket. */
export async function uploadMediaFile(
  file: File,
  folder: 'products' | 'articles'
): Promise<string> {
  const client = requireSupabase()
  const namedExtension = file.name.match(/\.([a-z0-9]{1,8})$/i)?.[1]
  const mimeExtensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
  }
  const ext = (namedExtension || mimeExtensions[file.type] || 'bin').toLowerCase()
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`

  const { error } = await client.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { cacheControl: '31536000', upsert: false })

  if (error) {
    throw new Error(`Media upload failed: ${error.message}`)
  }

  return client.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}
