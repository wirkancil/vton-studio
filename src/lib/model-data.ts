'use client'

import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'

type Model = Database['public']['Tables']['models']['Row']

export async function getModels(userId: string): Promise<Model[]> {
  const supabase = createClient()
  
  try {
    const { data, error } = await supabase
      .from('models')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching models:', error)
      return []
    }
    
    return data || []
  } catch (error) {
    console.error('Error fetching models:', error)
    return []
  }
}

export async function addModel(model: Omit<Model, 'id' | 'created_at' | 'updated_at'>): Promise<Model | null> {
  const supabase = createClient()
  
  try {
    const { data, error } = await supabase
      .from('models')
      .insert(model)
      .select()
      .single()
    
    if (error) {
      console.error('Error adding model:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error adding model:', error)
    return null
  }
}

export async function updateModel(id: string, updates: Partial<Omit<Model, 'id' | 'user_id' | 'created_at'>>): Promise<Model | null> {
  const supabase = createClient()
  
  try {
    const { data, error } = await supabase
      .from('models')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) {
      console.error('Error updating model:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error updating model:', error)
    return null
  }
}

export async function deleteModel(id: string): Promise<boolean> {
  const supabase = createClient()
  
  try {
    // First get the model to get the image URL for storage deletion
    const { data: model } = await supabase
      .from('models')
      .select('image_url')
      .eq('id', id)
      .single()
    
    // Delete the model record
    const { error } = await supabase
      .from('models')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting model:', error)
      return false
    }
    
    // Delete the image from storage if it exists
    if (model?.image_url) {
      try {
        // Extract the file path from the URL
        const url = new URL(model.image_url)
        const pathParts = url.pathname.split('/')
        // Find the 'models' folder in the path and get everything after it
        const modelsIndex = pathParts.findIndex(part => part === 'models')
        if (modelsIndex !== -1) {
          const filePath = pathParts.slice(modelsIndex).join('/')
          await supabase.storage.from('models').remove([filePath])
        }
      } catch (storageError) {
        console.error('Error deleting model image from storage:', storageError)
        // Continue even if storage deletion fails
      }
    }
    
    return true
  } catch (error) {
    console.error('Error deleting model:', error)
    return false
  }
}

export async function getModelById(id: string): Promise<Model | null> {
  const supabase = createClient()
  
  try {
    const { data, error } = await supabase
      .from('models')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) {
      console.error('Error fetching model:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error fetching model:', error)
    return null
  }
}

export async function searchModels(userId: string, query: string): Promise<Model[]> {
  const supabase = createClient()
  
  try {
    const { data, error } = await supabase
      .from('models')
      .select('*')
      .eq('user_id', userId)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error searching models:', error)
      return []
    }
    
    return data || []
  } catch (error) {
    console.error('Error searching models:', error)
    return []
  }
}