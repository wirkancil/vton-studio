import { createClient } from './supabase/client'

const supabase = createClient()

// Define types for our data
export interface WardrobeItem {
  id: string
  user_id: string
  name: string
  description: string
  image_url: string
  category: string
  color: string
  size: string
  brand: string
  is_favorite: boolean
  created_at: string
  updated_at: string
}

// Get all wardrobe items for a user
export async function getWardrobeItems(userId: string): Promise<WardrobeItem[]> {
  try {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching wardrobe items:', error)
      return []
    }
    
    return data || []
  } catch (error) {
    console.error('Error fetching wardrobe items:', error)
    return []
  }
}

// Add a new wardrobe item
export async function addWardrobeItem(item: Partial<WardrobeItem>): Promise<WardrobeItem | null> {
  try {
    const newItem = {
      user_id: item.user_id,
      name: item.name,
      description: item.description || '',
      image_url: item.image_url,
      category: item.category || 'Other',
      color: item.color || 'Unknown',
      size: item.size || 'One Size',
      brand: item.brand || 'Unknown',
      is_favorite: item.is_favorite || false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('wardrobe_items')
      .insert(newItem)
      .select()
      .single()
    
    if (error) {
      console.error('Error adding wardrobe item:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error adding wardrobe item:', error)
    return null
  }
}

// Update a wardrobe item
export async function updateWardrobeItem(item: Partial<WardrobeItem>): Promise<WardrobeItem | null> {
  try {
    const updatedItem = {
      name: item.name,
      description: item.description,
      category: item.category,
      color: item.color,
      size: item.size,
      brand: item.brand,
      is_favorite: item.is_favorite,
      updated_at: new Date().toISOString()
    }
    
    const { data, error } = await supabase
      .from('wardrobe_items')
      .update(updatedItem)
      .eq('id', item.id)
      .select()
      .single()
    
    if (error) {
      console.error('Error updating wardrobe item:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error updating wardrobe item:', error)
    return null
  }
}

// Delete a wardrobe item
export async function deleteWardrobeItem(itemId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('wardrobe_items')
      .delete()
      .eq('id', itemId)
    
    if (error) {
      console.error('Error deleting wardrobe item:', error)
      return false
    }
    
    return true
  } catch (error) {
    console.error('Error deleting wardrobe item:', error)
    return false
  }
}

// Toggle favorite status
export async function toggleFavorite(itemId: string, isFavorite: boolean): Promise<WardrobeItem | null> {
  try {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .update({ is_favorite: !isFavorite, updated_at: new Date().toISOString() })
      .eq('id', itemId)
      .select()
      .single()
    
    if (error) {
      console.error('Error toggling favorite status:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error toggling favorite status:', error)
    return null
  }
}

// Get favorite items
export async function getFavoriteItems(userId: string): Promise<WardrobeItem[]> {
  try {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .eq('user_id', userId)
      .eq('is_favorite', true)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching favorite items:', error)
      return []
    }
    
    return data || []
  } catch (error) {
    console.error('Error fetching favorite items:', error)
    return []
  }
}

// Get items by category
export async function getItemsByCategory(userId: string, category: string): Promise<WardrobeItem[]> {
  try {
    const { data, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .eq('user_id', userId)
      .eq('category', category)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching items by category:', error)
      return []
    }
    
    return data || []
  } catch (error) {
    console.error('Error fetching items by category:', error)
    return []
  }
}