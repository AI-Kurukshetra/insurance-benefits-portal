import { z } from 'zod'

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('Invalid Supabase URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase anon key required'),
  // Service role should not be required for browser bundles; make optional here.
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_SUPPORT_PHONE: z.string().default('1-800-232-6227'),
})

// Validate environment variables. In server environments we throw on missing
// required values. For browser/client bundles we return a best-effort fallback
// to avoid crashing the app when server-only secrets are not available.
export const env = (() => {
  const result = schema.safeParse(process.env)
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors
    if (typeof window === 'undefined') {
      console.error('Invalid environment variables:', errors)
      throw new Error('Missing required environment variables. Check .env.local')
    }

    // Browser runtime: log a warning and return safe fallbacks using public vars
    console.warn('Environment validation failed in browser build:', errors)
    return {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      NEXT_PUBLIC_SUPPORT_PHONE: process.env.NEXT_PUBLIC_SUPPORT_PHONE || '1-800-232-6227',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    }
  }

  return result.data
})()

