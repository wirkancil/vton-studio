# Setup Files and Scripts Summary

This document provides an overview of all the setup files and scripts created to help you configure the VTON project with Supabase.

## Setup Scripts

### 1. `scripts/setup-supabase.js`

**Purpose**: Interactive script to configure Supabase environment variables.

**Usage**: `npm run setup-supabase`

**What it does**:
- Prompts for Supabase URL, anon key, and service role key
- Prompts for Pixelcut API key
- Updates `.env.local` file with these variables
- Creates a backup of existing `.env.local` if it exists

### 2. `scripts/migrate-db.js`

**Purpose**: Sets up the database schema in Supabase.

**Usage**: `npm run migrate-db`

**What it does**:
- Creates migration files if they don't exist
- Attempts to run migrations automatically
- Provides manual SQL instructions if automatic migration fails
- Creates tables: `users`, `profiles`, `wardrobe_items`, `models`, `generations`, `generation_credits`
- Creates storage bucket: `vton-assets`
- Sets up Row Level Security (RLS) policies

### 3. `scripts/complete-supabase-setup.js`

**Purpose**: Verifies the Supabase setup and identifies missing components.

**Usage**: `npm run complete-supabase-setup`

**What it does**:
- Checks if environment variables are set
- Tests connection to Supabase
- Checks if all required tables exist
- Checks if storage bucket exists
- Provides clear instructions for any missing components

### 4. `test-supabase.js`

**Purpose**: Tests the Supabase connection and table access.

**Usage**: `node test-supabase.js`

**What it does**:
- Tests connection to Supabase
- Checks if all required tables exist and are accessible
- Checks if storage bucket exists
- Provides detailed output for troubleshooting

### 5. `create-storage-bucket.js`

**Purpose**: Creates the storage bucket for VTON assets.

**Usage**: `node create-storage-bucket.js`

**What it does**:
- Creates the 'vton-assets' storage bucket if it doesn't exist
- Uses the service role key for proper permissions
- Provides feedback on bucket creation status

## Migration Files

### 1. `supabase/migrations/001_initial_schema.sql`

**Purpose**: Initial database schema.

**Contains**:
- Table definitions for `users`, `profiles`, `wardrobe_items`, `models`, `generations`, `generation_credits`
- Storage bucket definition for `vton-assets`
- Row Level Security (RLS) policies for all tables and the storage bucket

### 2. `supabase/migrations/002_missing_tables.sql`

**Purpose**: SQL for creating tables that might be missing after initial setup.

**Contains**:
- Table definitions for `models` and `generation_credits`
- Storage bucket definition for `vton-assets`
- RLS policies for these tables and bucket

### 3. `supabase/migrations/003_fix_rls_policies.sql`

**Purpose**: Fixes issues with Row Level Security (RLS) policies that already exist.

**Contains**:
- DROP POLICY IF EXISTS statements for existing policies
- CREATE POLICY statements to recreate the policies
- Addresses conflicts when policies already exist in the database

### 4. `supabase/migrations/004_create_storage_bucket.sql`

**Purpose**: Creates the storage bucket if it wasn't created during initial migration.

**Contains**:
- INSERT INTO storage.buckets statement to create the 'vton-assets' bucket
- Uses ON CONFLICT (id) DO NOTHING to avoid errors if the bucket already exists

## Documentation Files

### 1. `SETUP_GUIDE.md`

**Purpose**: Comprehensive setup guide for the entire project.

**Contains**:
- Prerequisites
- Quick setup instructions
- Manual setup instructions
- Troubleshooting guide
- Project structure overview

### 2. `README-SUPABASE.md`

**Purpose**: Supabase-specific setup guide.

**Contains**:
- Detailed Supabase configuration instructions
- Environment variable explanations
- Database setup instructions
- Authentication configuration

### 3. `SUPABASE_MANUAL_SETUP.md`

**Purpose**: Manual database setup instructions.

**Contains**:
- Step-by-step SQL commands
- Table creation instructions
- Storage bucket setup
- RLS policy configuration

### 4. `SUPABASE_SETUP.md`

**Purpose**: General Supabase setup guide.

**Contains**:
- Creating a Supabase project
- Configuring environment variables
- Setting up authentication
- Creating storage buckets

## Recommended Setup Flow

1. **Initial Setup**: Run `npm run setup-supabase` to configure environment variables
2. **Database Setup**: Run `npm run migrate-db` to set up the database schema
3. **Verification**: Run `npm run complete-supabase-setup` to check if everything is configured correctly
4. **Testing**: Run `node test-supabase.js` for detailed testing of the connection and tables
5. **Storage Bucket**: If the storage bucket wasn't created during migration, run `node create-storage-bucket.js`
6. **Manual Fixes**: If needed, follow the instructions in `SUPABASE_MANUAL_SETUP.md`
7. **Start Application**: Run `npm run dev` to start the application

## Troubleshooting

If you encounter issues:

1. Check the output of `npm run complete-supabase-setup` for specific issues
2. Run `node test-supabase.js` for more detailed information
3. Follow the manual setup instructions in `SUPABASE_MANUAL_SETUP.md`
4. Check the troubleshooting section in `SETUP_GUIDE.md`

### Storage Bucket Issues

If you encounter issues with the storage bucket not being found:

1. Make sure you're using the service role key when checking for the bucket
2. Run `node create-storage-bucket.js` to create the bucket manually
3. Verify the bucket name is 'vton-assets' (not 'vton-images')
4. Check that the bucket exists in your Supabase dashboard

## Environment Variables

The setup scripts configure the following environment variables in `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Pixelcut API Configuration
PIXELCUT_API_KEY=your_pixelcut_api_key
PIXELCUT_API_URL=https://api.pixelcut.ai/v1/try-on

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Package.json Scripts

The following scripts have been added to `package.json`:

```json
{
  "scripts": {
    "setup-supabase": "node scripts/setup-supabase.js",
    "migrate-db": "node scripts/migrate-db.js",
    "complete-supabase-setup": "node scripts/complete-supabase-setup.js"
  }
}
```