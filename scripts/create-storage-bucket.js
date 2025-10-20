// Script to create the storage bucket for VTON assets
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables. Please check your .env.local file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createStorageBucket() {
  try {
    console.log('Creating storage bucket vton-assets...');
    
    const { data, error } = await supabase.storage.createBucket('vton-assets', {
      public: true,
      allowedMimeTypes: ['image/*'],
      fileSizeLimit: 10485760 // 10MB
    });
    
    if (error) {
      if (error.message.includes('already exists')) {
        console.log('✅ Storage bucket already exists');
      } else {
        console.error('Error creating storage bucket:', error);
        process.exit(1);
      }
    } else {
      console.log('✅ Storage bucket created successfully');
    }
    
    // Verify the bucket exists
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('Error listing buckets:', listError);
      process.exit(1);
    }
    
    const bucketExists = buckets.some(bucket => bucket.name === 'vton-assets');
    
    if (bucketExists) {
      console.log('✅ Storage bucket vton-assets is ready to use');
    } else {
      console.error('❌ Storage bucket vton-assets was not created successfully');
      process.exit(1);
    }
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

createStorageBucket();