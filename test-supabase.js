// Test script to verify Supabase connection and database setup
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration. Please check your .env file.');
  process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

async function testSupabaseConnection() {
  console.log('🔍 Testing Supabase connection...');
  
  try {
    // Test basic connection
    const { data, error } = await supabase.from('profiles').select('count', { count: 'exact' });
    
    if (error) {
      console.error('❌ Error connecting to Supabase:', error.message);
      return false;
    }
    
    console.log('✅ Successfully connected to Supabase!');
    
    // Test if tables exist
    const tables = ['profiles', 'wardrobe_items', 'models', 'generations', 'generation_credits'];
    let allTablesExist = true;
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase.from(table).select('count', { count: 'exact' });
        
        if (error) {
          console.error(`❌ Table '${table}' does not exist or is not accessible:`, error.message);
          allTablesExist = false;
        } else {
          console.log(`✅ Table '${table}' exists and is accessible`);
        }
      } catch (err) {
        console.error(`❌ Error checking table '${table}':`, err.message);
        allTablesExist = false;
      }
    }
    
    if (allTablesExist) {
      console.log('✅ All required tables exist and are accessible!');
    } else {
      console.log('⚠️ Some tables are missing. Please run the database migration.');
    }
    
    // Test storage bucket
    try {
      const { data, error } = await supabase.storage.getBucket('vton-assets');
      
      if (error) {
        console.error('❌ Storage bucket does not exist:', error.message);
        console.log('💡 You may need to create the storage bucket manually in your Supabase dashboard.');
      } else {
        console.log('✅ Storage bucket exists and is accessible');
      }
    } catch (err) {
      console.error('❌ Error checking storage bucket:', err.message);
    }
    
    return allTablesExist;
  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
    return false;
  }
}

// Run the test
testSupabaseConnection().then(success => {
  if (success) {
    console.log('\n🎉 Supabase setup appears to be correct! You can now start the application.');
    console.log('   Run: npm start');
  } else {
    console.log('\n❌ There are issues with your Supabase setup. Please check the errors above.');
    console.log('   Refer to README-SUPABASE.md for troubleshooting steps.');
  }
});