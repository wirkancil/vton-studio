#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupSupabase() {
  console.log('\n=== Supabase Cloud Setup Script ===\n');
  console.log('This script will help you configure your VTON application to use Supabase Cloud instead of mock data.\n');
  
  try {
    // Get Supabase credentials from user
    const supabaseUrl = await question('Enter your Supabase URL (e.g., https://your-project-id.supabase.co): ');
    const supabaseAnonKey = await question('Enter your Supabase Anon Key: ');
    const supabaseServiceKey = await question('Enter your Supabase Service Role Key: ');
    
    // Update .env.local file
    const envPath = path.join(__dirname, '../.env.local');
    
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    
    // Update or add Supabase variables
    const newEnvVars = `
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}
SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey}
`;
    
    // Check if Supabase variables already exist
    if (envContent.includes('NEXT_PUBLIC_SUPABASE_URL')) {
      // Replace existing variables
      envContent = envContent.replace(
        /# Supabase Configuration[\s\S]*?(?=\n\n|\n#|$)/g,
        newEnvVars.trim()
      );
    } else {
      // Add new variables
      envContent += newEnvVars;
    }
    
    fs.writeFileSync(envPath, envContent);
    console.log('\n✅ Environment variables updated successfully!');
    
    // Update supabase client configuration
    const clientPath = path.join(__dirname, '../src/lib/supabase.ts');
    
    if (fs.existsSync(clientPath)) {
      console.log('\n✅ Supabase client already configured.');
    } else {
      console.log('\n⚠️ Supabase client not found. Creating new client configuration...');
      
      const clientContent = `
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
`;
      
      fs.writeFileSync(clientPath, clientContent);
      console.log('✅ Supabase client created successfully!');
    }
    
    // Ask about OAuth setup
    const setupOAuth = await question('\nDo you want to set up OAuth providers now? (y/n): ');
    
    if (setupOAuth.toLowerCase() === 'y') {
      console.log('\n📖 Please refer to the documentation/supabase_oauth_setup.md file for detailed OAuth setup instructions.');
      console.log('After setting up OAuth in your Supabase dashboard, your application will be ready to use real authentication.');
    }
    
    console.log('\n🎉 Setup completed! Your application is now configured to use Supabase Cloud.');
    console.log('\nNext steps:');
    console.log('1. Set up OAuth providers in your Supabase dashboard (if not done already)');
    console.log('2. Run `npm run dev` to start your application');
    console.log('3. Test the authentication flow');
    
  } catch (error) {
    console.error('\n❌ Error during setup:', error.message);
  } finally {
    rl.close();
  }
}

setupSupabase();