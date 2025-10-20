import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'
import { supabase } from '@/lib/supabase'

// Create a Supabase client with service role key for server-side operations
const serviceRoleClient = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const { modelId, garmentId, userId } = await request.json()

    // Validate input
    if (!modelId || !garmentId || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: modelId, garmentId, userId' },
        { status: 400 }
      )
    }

    // Check if user has enough credits
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single() as { data: { credits: number } | null, error: { message: string } | null }

    if (profileError || !userProfile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      )
    }

    if (userProfile.credits <= 0) {
      return NextResponse.json(
        { error: 'Insufficient credits' },
        { status: 402 }
      )
    }

    // Get model and garment URLs
    const { data: model, error: modelError } = await supabase
      .from('models')
      .select('image_url')
      .eq('id', modelId)
      .single() as { data: { image_url: string } | null, error: { message: string } | null }

    const { data: garment, error: garmentError } = await supabase
      .from('wardrobe_items')
      .select('image_url')
      .eq('id', garmentId)
      .eq('user_id', userId)
      .single() as { data: { image_url: string } | null, error: { message: string } | null }

    if (modelError || !model || garmentError || !garment) {
      return NextResponse.json(
        { error: 'Model or garment not found' },
        { status: 404 }
      )
    }

    // Create a generation record
    const generationData: Database['public']['Tables']['generations']['Insert'] = {
      user_id: userId,
      model_id: modelId,
      wardrobe_item_id: garmentId,
      person_image_url: model.image_url,
      garment_image_url: garment.image_url,
      status: 'processing'
    }
    
    const { data: generation, error: generationError } = await (serviceRoleClient as unknown as {
        from: (table: string) => ({
          insert: (data: unknown) => ({
            select: () => ({
              single: () => Promise<{
                data: Database['public']['Tables']['generations']['Row'] | null;
                error: { message: string; details?: Record<string, unknown> } | null;
              }>;
            });
          });
        });
      })
      .from('generations')
      .insert(generationData)
      .select()
      .single()

    if (generationError || !generation) {
      return NextResponse.json(
        { error: 'Failed to create generation record' },
        { status: 500 }
      )
    }

    // Deduct one credit
    const { error: creditError } = await (supabase as unknown as {
        from: (table: string) => ({
          update: (data: unknown) => ({
            eq: (column: string, value: string) => Promise<{
              error: { message: string; details?: Record<string, unknown> } | null;
            }>;
          });
        });
      })
      .from('profiles')
      .update({ credits: userProfile.credits - 1 })
      .eq('id', userId)

    if (creditError) {
      return NextResponse.json(
        { error: 'Failed to deduct credits' },
        { status: 500 }
      )
    }

    // Record credit usage
    await (supabase as unknown as {
        from: (table: string) => ({
          insert: (data: unknown) => Promise<{
            error: { message: string; details?: Record<string, unknown> } | null;
          }>;
        });
      })
      .from('generation_credits')
      .insert({
        user_id: userId,
        amount: 1
      })

    try {
      // Call Pixelcut API to generate try-on
      const pixelcutResponse = await fetch(`${process.env.PIXELCUT_API_URL}/generate-try-on`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.PIXELCUT_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model_image: model.image_url,
          garment_image: garment.image_url
        })
      })

      if (!pixelcutResponse.ok) {
        throw new Error(`Pixelcut API error: ${pixelcutResponse.statusText}`)
      }

      const pixelcutData = await pixelcutResponse.json()
      
      // Update generation record with result
      const { data: updatedGeneration, error: updateError } = await (supabase as unknown as {
        from: (table: string) => ({
          update: (data: unknown) => ({
            eq: (column: string, value: string) => ({
              select: () => ({
                single: () => Promise<{
                  data: Database['public']['Tables']['generations']['Row'] | null;
                  error: { message: string; details?: Record<string, unknown> } | null;
                }>;
              });
            });
          });
        });
      })
        .from('generations')
        .update({
          result_image_url: pixelcutData.result_url,
          status: 'completed',
          updated_at: new Date().toISOString()
        })
        .eq('id', generation.id)
        .select()
        .single()

      if (updateError || !updatedGeneration) {
        return NextResponse.json(
          { error: 'Failed to update generation record' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        generation: updatedGeneration
      })
    } catch (apiError) {
      console.error('Pixelcut API error:', apiError)
      
      // Update generation record with error status
      await (supabase as unknown as {
        from: (table: string) => ({
          update: (data: unknown) => ({
            eq: (column: string, value: string) => Promise<{
              error: { message: string; details?: Record<string, unknown> } | null;
            }>;
          });
        });
      })
        .from('generations')
        .update({
          status: 'failed',
          updated_at: new Date().toISOString()
        })
        .eq('id', generation.id)

      // Refund the credit
      await (supabase as unknown as {
        from: (table: string) => ({
          update: (data: unknown) => ({
            eq: (column: string, value: string) => Promise<{
              error: { message: string; details?: Record<string, unknown> } | null;
            }>;
          });
        });
      })
        .from('profiles')
        .update({ credits: userProfile.credits })
        .eq('id', userId)

      return NextResponse.json(
        { error: 'Failed to generate try-on image' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Generate try-on error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const userId = searchParams.get('userId')
  const status = searchParams.get('status')
  
  if (!userId) {
    return NextResponse.json(
      { error: 'userId parameter is required' },
      { status: 400 }
    )
  }

  try {
    let query = supabase
      .from('generations')
      .select(`
        *,
        models(id, name, image_url),
        wardrobe_items(id, name, image_url)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (status) {
      query = query.eq('status', status)
    }
    
    const { data: generations, error } = await query
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch generations' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({ generations })
  } catch (error) {
    console.error('Get generations error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}