const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })
const fetch = global.fetch || require('node-fetch')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !anonKey || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

async function run() {
  const email = 'demo@beamcare.test'
  const password = 'Dark#3277448'

  try {
    console.log('Attempting public signup for:', email)
    const signupResp = await fetch(`${url.replace(/\/$/, '')}/auth/v1/signup`, {
      method: 'POST',
      headers: { apikey: anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const signupBody = await signupResp.text()
    let signupParsed
    try { signupParsed = JSON.parse(signupBody) } catch (e) { signupParsed = signupBody }

    if (!signupResp.ok) {
      console.warn('Signup response not OK:', signupResp.status, signupParsed)
    } else {
      console.log('Signup response OK:', signupParsed)
    }

    // Poll admin list for user
    const maxAttempts = 10
    for (let i = 0; i < maxAttempts; i++) {
      console.log('Checking admin user list (attempt', i + 1, 'of', maxAttempts + ')')
      const listResp = await fetch(`${url.replace(/\/$/, '')}/auth/v1/admin/users`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey },
      })
      if (listResp.ok) {
        const listBody = await listResp.json()
        const found = (listBody?.users || []).find(u => (u.email || '').toLowerCase() === email.toLowerCase())
        if (found) {
          console.log('Found user via admin list:', found.id)
          await upsertProfile(found.id, email)
          process.exit(0)
        }
      } else {
        const txt = await listResp.text()
        console.warn('Admin list failed:', listResp.status, txt)
      }
      await new Promise(r => setTimeout(r, 1000))
    }

    console.error('User not found after polling admin list')
    process.exit(1)
  } catch (err) {
    console.error('Error in signup flow:', err)
    process.exit(1)
  }
}

async function upsertProfile(id, email) {
  try {
    const resp = await fetch(`${url.replace(/\/$/, '')}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({ id, email, full_name: 'Demo User', role: 'member', avatar_url: null }),
    })
    if (!resp.ok) {
      const txt = await resp.text()
      console.error('Failed to upsert profile via REST:', resp.status, txt)
    } else {
      console.log('Profile upserted via REST for user:', id)
    }
  } catch (e) {
    console.error('Error upserting profile via REST:', e)
  }
}

run()
