# VTON Project Setup Guide

This guide will walk you through setting up the VTON (Virtual Try-On) project with Supabase backend.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier is sufficient)
- A Pixelcut API key (for image generation)

## Quick Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd vton-GLM
npm install
```

### 2. Configure Supabase

```bash
npm run setup-supabase
```

This script will:
- Prompt you for your Supabase URL and keys
- Update your `.env.local` file with the necessary environment variables
- Create a Supabase client configuration if needed

### 3. Set Up Database

```bash
npm run migrate-db
```

This will create the necessary tables in your Supabase database. If the automatic migration fails, follow the manual setup instructions below.

### 4. Complete Setup Verification

```bash
npm run complete-supabase-setup
```

This script will check your Supabase setup and provide instructions if anything is missing.

### 5. Start the Application

```bash
npm run dev
```

Your application should now be running at `http://localhost:3000`.

## Manual Setup

If the automated scripts don't work for you, follow these manual steps:

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign in with your GitHub account
4. Create a new organization (if needed)
5. Create a new project:
   - Choose a name for your project
   - Set a strong database password
   - Select a region close to you
   - Click "Create new project"

### 2. Configure Environment Variables

Create a `.env.local` file in your project root with the following variables:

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

You can get these values from your Supabase project settings:
- Project URL: Settings → General → Project URL
- API Keys: Settings → API → Project API keys

### 3. Set Up Database Schema

1. In your Supabase dashboard, navigate to the SQL Editor
2. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Click "Run" to execute the SQL

If some tables are still missing, also run the SQL from `supabase/migrations/002_missing_tables.sql`.

### 4. Configure Authentication

1. In your Supabase dashboard, navigate to Authentication → Providers
2. Enable Google and/or GitHub OAuth
3. Follow the instructions in `documentation/supabase_oauth_setup.md` to configure the providers

### 5. Set Up Storage Bucket

1. In your Supabase dashboard, navigate to Storage
2. Click "Create a new bucket"
3. Name it `vton-assets`
4. Make it public
5. Click "Save"

## Troubleshooting

### Database Connection Issues

If you're having trouble connecting to your database:

1. Verify your environment variables are correct
2. Check that your Supabase project is active
3. Run `npm run complete-supabase-setup` to diagnose issues

### Missing Tables

If some tables are missing after migration:

1. Run the SQL from `supabase/migrations/002_missing_tables.sql` in your Supabase SQL Editor
2. Follow the detailed instructions in `SUPABASE_MANUAL_SETUP.md`

### Authentication Issues

If authentication isn't working:

1. Verify your OAuth providers are configured correctly
2. Check that your redirect URLs are set properly in Supabase
3. Ensure your `NEXT_PUBLIC_APP_URL` environment variable is correct

### Storage Issues

If image uploads aren't working:

1. Verify the `vton-assets` bucket exists
2. Check that the bucket is public
3. Verify the storage policies are correctly configured

## Project Structure

```
vton-GLM/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   │   ├── generate-try-on/
│   │   │   └── upload-url/
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # User dashboard
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   ├── lib/                   # Utility libraries
│   │   └── supabase.ts        # Supabase client configuration
│   └── types/                 # TypeScript type definitions
│       └── database.ts        # Database type definitions
├── scripts/                   # Setup and utility scripts
│   ├── setup-supabase.js      # Supabase configuration script
│   ├── complete-supabase-setup.js  # Setup verification script
│   └── migrate-db.js          # Database migration script
├── supabase/                  # Supabase migration files
│   └── migrations/            # SQL migration files
├── documentation/             # Project documentation
└── .env.local                 # Environment variables (not in version control)
```

## Next Steps

Once your setup is complete:

1. Test the user registration and login functionality
2. Try uploading a model image and a clothing item
3. Test the virtual try-on feature
4. Explore the dashboard to view your generation history

## Support

If you encounter any issues not covered in this guide:

1. Check the existing documentation in the `documentation/` folder
2. Review the Supabase documentation at [supabase.com/docs](https://supabase.com/docs)
3. Create an issue in the project repository