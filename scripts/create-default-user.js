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
    const email = 'demo@beamcare.test'
    const password = 'Dark#3277448'

    console.log('Creating demo auth user:', email)
    // create user via admin API
    const { data: userData, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Demo User' },
    })

    if (createError) {
      console.warn('Create user error:', createError.message || createError)
      // try to find the auth user via admin listUsers then upsert profile if needed
      try {
        const { data: list } = await supabase.auth.admin.listUsers()
        const found = (list?.users || []).find(u => (u.email || '').toLowerCase() === email.toLowerCase())
        if (found) {
          console.log('Found existing auth user id:', found.id)
          const profile = {
            id: found.id,
            email,
            full_name: found.user_metadata?.full_name || 'Demo User',
            role: 'member',
            avatar_url: null,
          }
          const { error: upsertErr } = await supabase.from('profiles').upsert(profile)
          if (upsertErr) console.error('Failed to upsert profile:', upsertErr.message || upsertErr)
          else console.log('Profile ensured for existing user:', found.id)
        } else {
          console.error('User not found in auth list; cannot create or find existing user')
        }
      } catch (e) {
        console.error('Error while searching for existing user:', e)
      }
    } else {
      const user = userData.user || userData
      console.log('Created user id:', user.id)
      // upsert profile
      const profile = {
        id: user.id,
        email: email,
        full_name: 'Demo User',
        role: 'member',
        avatar_url: null,
      }
      const { error: upsertErr } = await supabase.from('profiles').upsert(profile)
      if (upsertErr) {
        console.error('Failed to upsert profile:', upsertErr.message || upsertErr)
      } else {
        console.log('Profile upserted for user:', user.id)
      }
    }

    console.log('Done.')
    process.exit(0)
  } catch (err) {
    console.error('Error creating default user:', err)
    process.exit(1)
  }
}

run()
