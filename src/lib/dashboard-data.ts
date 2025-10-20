import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/supabase'

// Get user profile data
export async function getUserProfile(userId: string): Promise<Database['public']['Tables']['profiles']['Row'] | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error fetching user profile:', error)
    // If profile doesn't exist, try to create it
    if (error.code === 'PGRST116' || error.message.includes('not found')) {
      // Get current user data from auth
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        // Try to create profile with default credits
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            avatar_url: user.user_metadata?.avatar_url || null,
            credits: 10, // Default credits for new users
            subscription_plan: 'basic',
            subscription_status: 'active'
          })
          .select()
          .single()

        if (createError) {
          console.error('Error creating profile:', createError)
          return null
        }

        console.log('✅ Created new profile with default credits')
        return newProfile
      }
    }

    console.error('Error fetching user profile:', error)
    return null
  }

  return data
}

// Get statistics for dashboard
export async function getDashboardStats(userId: string) {
  const supabase = createClient()
  
  // Get total generations
  const { count: totalGenerations, error: genError } = await supabase
    .from('generations')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('status', 'completed')
    
  if (genError) {
    console.error('Error fetching total generations:', genError)
  }

  // Get this month's generations
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).toISOString()

  const { count: thisMonthGenerations, error: monthGenError } = await supabase
    .from('generations')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('status', 'completed')
    .gte('created_at', firstDayOfMonth)

  if (monthGenError) {
    console.error('Error fetching this month generations:', monthGenError)
  }

  // Get wardrobe items count
  const { count: wardrobeItems, error: wardrobeError } = await supabase
    .from('wardrobe_items')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (wardrobeError) {
    console.error('Error fetching wardrobe items:', wardrobeError)
  }

  // Get models count
  const { count: models, error: modelsError } = await supabase
    .from('models')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  if (modelsError) {
    console.error('Error fetching models:', modelsError)
  }
  
  return {
    totalGenerations: totalGenerations || 0,
    thisMonthGenerations: thisMonthGenerations || 0,
    wardrobeItems: wardrobeItems || 0,
    models: models || 0
  }
}

// Get recent generations for activity feed
export async function getRecentGenerations(userId: string, limit = 5) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('generations')
    .select(`
      id,
      status,
      created_at,
      models(name, image_url),
      wardrobe_items(name, image_url)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
    
  if (error) {
    console.error('Error fetching recent generations:', error)
    return []
  }
  
  return data || []
}

// Get recent wardrobe items
export async function getRecentWardrobeItems(userId: string, limit = 3) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('wardrobe_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
    
  if (error) {
    console.error('Error fetching recent wardrobe items:', error)
    return []
  }
  
  return data || []
}

// Get recent models
export async function getRecentModels(userId: string, limit = 3) {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('models')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
    
  if (error) {
    console.error('Error fetching recent models:', error)
    return []
  }
  
  return data || []
}