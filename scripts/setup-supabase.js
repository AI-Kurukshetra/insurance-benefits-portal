const path = require('path')
// load .env.local so this script can run directly
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })

const { createClient } = require('@supabase/supabase-js')

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

async function run() {
  try {
    console.log('Creating storage buckets (avatars, documents) if not exist...')
    const buckets = await supabase.storage.listBuckets()
    const names = (buckets.data || []).map(b => b.name)

    if (!names.includes('avatars')) {
      console.log('Creating avatars bucket (public)')
      await supabase.storage.createBucket('avatars', { public: true })
    } else {
      console.log('avatars bucket already exists')
    }

    if (!names.includes('documents')) {
      console.log('Creating documents bucket (private)')
      await supabase.storage.createBucket('documents', { public: false })
    } else {
      console.log('documents bucket already exists')
    }

    // ensure demo plans exist
    console.log('Checking plans table...')
    const { data: plansData, count, error: countError } = await supabase.from('plans').select('id', { count: 'exact' })
    if (countError) {
      console.warn('Could not read plans table:', countError.message || countError)
    }

    if (!count || count === 0) {
      console.log('Inserting demo plans...')
      const crypto = require('crypto')

      const demo = [
        {
          id: crypto.randomUUID(),
          name: 'Essential Care',
          slug: 'essential-care',
          tier: 'basic',
          type: 'dental',
          description: 'Affordable essential coverage for routine care and preventive visits.',
          short_description: 'Basic coverage for preventive and minor services.',
          premium_individual: 19.99,
          premium_family: 49.99,
          coverage_network: 'In-network',
          coverage_details: {},
          highlights: ['Preventive care', 'Low copays'],
          duration_months: 12,
          waiting_period_days: 0,
          deductible: 50,
          out_of_pocket_max: 1000,
          network_size: 1200,
          is_active: true,
          is_featured: true,
          sort_order: 1,
          tags: ['affordable', 'preventive'],
        },
        {
          id: crypto.randomUUID(),
          name: 'Premium Plus',
          slug: 'premium-plus',
          tier: 'premium',
          type: 'vision',
          description: 'Comprehensive coverage with extended network and benefits.',
          short_description: 'Full-service coverage with low out-of-pocket costs.',
          premium_individual: 59.99,
          premium_family: 149.99,
          coverage_network: 'Broad network',
          coverage_details: {},
          highlights: ['Large network', 'No waiting periods'],
          duration_months: 12,
          waiting_period_days: 0,
          deductible: 0,
          out_of_pocket_max: 500,
          network_size: 5000,
          is_active: true,
          is_featured: false,
          sort_order: 2,
          tags: ['comprehensive', 'premium'],
        },
      ]

      const { error: insertError } = await supabase.from('plans').insert(demo)
      if (insertError) {
        console.error('Failed to insert demo plans:', insertError.message || insertError)
      } else {
        console.log('Demo plans inserted.')
      }
    } else {
      console.log('Plans table already has rows:', count)
    }

    console.log('Done.')
    process.exit(0)
  } catch (err) {
    console.error('Error in setup-supabase:', err)
    process.exit(1)
  }
}

run()
