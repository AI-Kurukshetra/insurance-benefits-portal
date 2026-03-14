const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })
const fetch = global.fetch || require('node-fetch')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

async function run() {
  const email = 'demo@beamcare.test'
  const password = 'Dark#3277448'

  try {
    console.log('Attempting REST admin create user:', email)
    const resp = await fetch(`${url.replace(/\/$/, '')}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: 'Demo User' },
      }),
    })

    const body = await resp.text()
    let parsed
    try { parsed = JSON.parse(body) } catch (e) { parsed = body }

    if (!resp.ok) {
      console.warn('REST create user failed:', resp.status, parsed)
      // attempt to list users and upsert profile if found
      const listResp = await fetch(`${url.replace(/\/$/, '')}/auth/v1/admin/users`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey },
      })
      const listBody = await listResp.json()
      const found = (listBody?.users || []).find(u => (u.email || '').toLowerCase() === email.toLowerCase())
      if (found) {
        console.log('Found existing auth user id via REST:', found.id)
        await upsertProfile(found.id, email, found.user_metadata?.full_name || 'Demo User')
      } else {
        console.error('User not found in auth list; cannot create or find existing user via REST')
      }
      process.exit(0)
    }

    const user = parsed
    console.log('REST created user id:', user.id)
    await upsertProfile(user.id, email, 'Demo User')
    console.log('Done.')
    process.exit(0)
  } catch (err) {
    console.error('Error in REST create-default-user:', err)
    process.exit(1)
  }
}

async function upsertProfile(id, email, full_name) {
  // upsert profile using Supabase REST (table row) via admin key
  try {
    const resp = await fetch(`${url.replace(/\/$/, '')}/rest/v1/profiles`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({ id, email, full_name, role: 'member', avatar_url: null }),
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
