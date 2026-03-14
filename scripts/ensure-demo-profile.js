const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })
const { createClient } = require('@supabase/supabase-js')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

async function run() {
  try {
    const profile = {
      id: '00000000-0000-0000-0000-000000000001',
      email: 'demo@beamcare.test',
      full_name: 'Demo User',
      role: 'member',
      avatar_url: null,
    }

    const { error } = await supabase.from('profiles').upsert(profile)
    if (error) {
      console.error('Failed to upsert demo profile:', error)
      process.exit(1)
    }

    console.log('Demo profile ensured')
    process.exit(0)
  } catch (e) {
    console.error('Error ensuring demo profile:', e)
    process.exit(1)
  }
}

run()
