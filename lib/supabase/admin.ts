import { createClient } from '@supabase/supabase-js'
import { env } from '../env'

const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY
if (!serviceKey && typeof window === 'undefined') {
  throw new Error('SUPABASE_SERVICE_ROLE_KEY is required on the server. Set it in .env.local or your environment.')
}

export const supabaseAdmin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, serviceKey as string, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export default supabaseAdmin
