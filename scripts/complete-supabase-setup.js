#!/usr/bin/env node

// This script helps complete the Supabase setup process
// It checks what's missing and provides clear instructions

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

// ANSI color codes for better output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function colorLog(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function checkSupabaseSetup() {
  colorLog('\n🔍 Checking your Supabase setup...', 'bright');
  
  // Check if environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    colorLog('❌ Missing Supabase environment variables!', 'red');
    colorLog('Please run "npm run setup-supabase" first to configure your environment.', 'yellow');
    return false;
  }
  
  // Create Supabase client
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  try {
    // Test connection
    const { data, error } = await supabase.from('profiles').select('count');
    if (error && error.code !== 'PGRST116') {
      throw error;
    }
    
    colorLog('✅ Successfully connected to Supabase!', 'green');
    
    // Check what tables exist
    const tables = ['profiles', 'wardrobe_items', 'models', 'generations', 'generation_credits'];
    const missingTables = [];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase.from(table).select('count', { count: 'exact', head: true });
        if (error) {
          missingTables.push(table);
        } else {
          colorLog(`✅ Table '${table}' exists and is accessible`, 'green');
        }
      } catch (err) {
        missingTables.push(table);
      }
    }
    
    // Check storage bucket
    try {
      const { data, error } = await supabase.storage.getBucket('vton-assets');
      if (error) {
        colorLog('❌ Storage bucket does not exist: ' + error.message, 'red');
      } else {
        colorLog('✅ Storage bucket exists and is accessible', 'green');
      }
    } catch (err) {
      colorLog('❌ Storage bucket does not exist: ' + err.message, 'red');
    }
    
    if (missingTables.length > 0) {
      colorLog(`\n❌ The following tables are missing: ${missingTables.join(', ')}`, 'red');
      colorLog('\n📋 To complete your setup:', 'yellow');
      colorLog('1. Open your Supabase dashboard', 'cyan');
      colorLog('2. Navigate to the SQL Editor', 'cyan');
      colorLog('3. Copy and paste the SQL from supabase/migrations/002_missing_tables.sql', 'cyan');
      colorLog('4. Run the SQL script', 'cyan');
      colorLog('\nOr follow the detailed guide in SUPABASE_MANUAL_SETUP.md', 'cyan');
      
      return false;
    } else {
      colorLog('\n✅ All tests passed! Your Supabase setup is complete.', 'green');
      colorLog('\n🎉 You can now start your application with "npm run dev"', 'green');
      return true;
    }
  } catch (error) {
    colorLog(`❌ Error connecting to Supabase: ${error.message}`, 'red');
    return false;
  }
}

// Run the check
checkSupabaseSetup().then(isComplete => {
  if (!isComplete) {
    process.exit(1);
  } else {
    process.exit(0);
  }
});