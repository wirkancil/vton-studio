import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/database'

// Initialize Supabase client
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const { userId, fileType, fileName, fileSize } = await request.json()

    // Validate input
    if (!userId || !fileType || !fileName) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, fileType, fileName' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['model', 'garment', 'avatar']
    if (!allowedTypes.includes(fileType)) {
      return NextResponse.json(
        { error: 'Invalid file type. Must be "model", "garment", or "avatar"' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB in bytes
    if (fileSize > maxSize) {
      return NextResponse.json(
        { error: 'File size exceeds maximum limit of 10MB' },
        { status: 400 }
      )
    }

    // Validate file extension
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp']
    const fileExtension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase()
    
    if (!allowedExtensions.includes(fileExtension)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPG, PNG, and WebP images are allowed' },
        { status: 400 }
      )
    }

    // Check if user exists
    const { data: user, error: userError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Generate unique file path
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const filePath = `${fileType}s/${userId}/${timestamp}-${randomString}${fileExtension}`

    // Generate signed URL for upload
    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from('vton-assets')
      .createSignedUrl(filePath, 60 * 5) // 5 minutes expiry

    if (signedUrlError || !signedUrlData) {
      console.error('Error creating signed URL:', signedUrlError)
      return NextResponse.json(
        { error: 'Failed to generate upload URL' },
        { status: 500 }
      )
    }

    // Generate public URL for later access
    const { data: publicUrlData } = supabase.storage
      .from('vton-assets')
      .getPublicUrl(filePath)

    // Return the signed URL and public URL
    return NextResponse.json({
      signedUrl: signedUrlData.signedUrl,
      publicUrl: publicUrlData.publicUrl,
      filePath,
      expiresIn: 300 // 5 minutes in seconds
    })
  } catch (error) {
    console.error('Upload URL generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId, filePath, fileType, name } = await request.json()

    // Validate input
    if (!userId || !filePath || !fileType || !name) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, filePath, fileType, name' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['model', 'garment', 'avatar']
    if (!allowedTypes.includes(fileType)) {
      return NextResponse.json(
        { error: 'Invalid file type. Must be "model", "garment", or "avatar"' },
        { status: 400 }
      )
    }

    // Get public URL for the file
    const { data: publicUrlData } = supabase.storage
      .from('vton-assets')
      .getPublicUrl(filePath)

    // Create record in the appropriate table
    let record
    if (fileType === 'model') {
      const { data: modelData, error: modelError } = await (supabase as unknown as {
        from: (table: string) => ({
          insert: (data: unknown) => ({
            select: () => ({
              single: () => Promise<{
                data: Database['public']['Tables']['models']['Row'] | null;
                error: { message: string; details?: Record<string, unknown> } | null;
              }>;
            });
          });
        });
      })
        .from('models')
        .insert({
          user_id: userId,
          name,
          description: null,
          image_url: publicUrlData.publicUrl,
          gender: 'other'
        })
        .select()
        .single()

      if (modelError || !modelData) {
        return NextResponse.json(
          { error: 'Failed to create model record' },
          { status: 500 }
        )
      }
      record = modelData
    } else if (fileType === 'garment') {
      const { data: garmentData, error: garmentError } = await (supabase as unknown as {
        from: (table: string) => ({
          insert: (data: unknown) => ({
            select: () => ({
              single: () => Promise<{
                data: Database['public']['Tables']['wardrobe_items']['Row'] | null;
                error: { message: string; details?: Record<string, unknown> } | null;
              }>;
            });
          });
        });
      })
        .from('wardrobe_items')
        .insert({
          user_id: userId,
          name,
          description: null,
          image_url: publicUrlData.publicUrl,
          category: 'other',
          brand: null,
          size: null,
          color: null
        })
        .select()
        .single()

      if (garmentError || !garmentData) {
        return NextResponse.json(
          { error: 'Failed to create garment record' },
          { status: 500 }
        )
      }
      record = garmentData
    } else if (fileType === 'avatar') {
      // Update avatar_url in profiles table
      const { data: profileData, error: profileError } = await (supabase as unknown as {
        from: (table: string) => ({
          update: (data: unknown) => ({
            eq: (column: string, value: string) => ({
              select: () => ({
                single: () => Promise<{
                  data: Database['public']['Tables']['profiles']['Row'] | null;
                  error: { message: string; details?: Record<string, unknown> } | null;
                }>;
              });
            });
          });
        });
      })
        .from('profiles')
        .update({ avatar_url: publicUrlData.publicUrl })
        .eq('id', userId)
        .select()
        .single()

      if (profileError || !profileData) {
        return NextResponse.json(
          { error: 'Failed to update profile avatar' },
          { status: 500 }
        )
      }
      record = profileData
    }

    return NextResponse.json({
      success: true,
      record
    })
  } catch (error) {
    console.error('File record creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}