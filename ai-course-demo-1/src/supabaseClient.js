import { createClient } from '@supabase/supabase-js'

// These come from .env.local. Only the PUBLIC project URL and PUBLISHABLE key
// belong here: everything in a VITE_ variable is visible to website visitors.
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// If the key hasn't been added yet, supabase stays null and the site
// simply uses the local demo data instead.
export const supabase = url && publishableKey ? createClient(url, publishableKey) : null

// Reads the FAQ cards from the "faqs" table (see supabase/setup.sql).
export async function loadFaqsFromSupabase() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('faqs')
    .select('id, category, question, answer')
    .order('sort_order')
  if (error) {
    console.warn('Supabase: could not load FAQs, using local demo data.', error.message)
    return null
  }
  return data.length ? data : null
}
