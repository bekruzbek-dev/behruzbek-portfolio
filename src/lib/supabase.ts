import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const hasSupabase = Boolean(url && key && !url.includes('YOUR_PROJECT') && !key.includes('YOUR_SUPABASE'))
export const supabase = hasSupabase ? createClient(url!, key!) : null

export type Project = {
  id: string
  title: string
  slug: string
  category: string
  description: string
  image_url: string | null
  tech_stack: string[]
  github_url: string | null
  live_url: string | null
  featured: boolean
  sort_order: number
}
