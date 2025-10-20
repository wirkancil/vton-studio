# Supabase Cloud Setup Guide

This guide explains how to set up your Supabase Cloud database for the VTON application.

## Prerequisites

- A Supabase Cloud account (sign up at https://supabase.com)
- Your Supabase project URL and anon key

## Step 1: Create a Supabase Project

1. Go to https://supabase.com and sign in to your account
2. Click "New Project"
3. Select your organization
4. Enter a project name (e.g., "vton-app")
5. Set a strong database password
6. Choose a region closest to your users
7. Click "Create new project"
8. Wait for the project to be set up (this may take a few minutes)

## Step 2: Update Environment Variables

1. In your Supabase project dashboard, go to Settings → API
2. Copy the Project URL and the anon public API key
3. Update your `.env.local` file with these values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 3: Set Up Database Schema

Since we're using Supabase Cloud (not local), you need to manually run the migration:

1. In your Supabase project dashboard, go to the SQL Editor
2. Click "New query"
3. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
4. Paste the SQL code into the editor
5. Click "Run" to execute the migration

This will create all the necessary tables and security policies.

## Step 4: Configure Authentication

1. In your Supabase project dashboard, go to Authentication → Settings
2. Configure your site URL (this should be your application URL)
3. Configure redirect URLs (include your development and production URLs)
4. Enable any authentication providers you want to use (Email, Google, GitHub, etc.)

## Step 5: Set Up Storage

1. In your Supabase project dashboard, go to Storage
2. Verify that the "vton-assets" bucket has been created
3. If not, create it manually with the following settings:
   - Name: vton-assets
   - Public: Yes
   - File size limit: 5MB (or as needed)

## Step 6: Test the Connection

Run your application and verify that it connects to Supabase Cloud:

```bash
npm run dev
```

Try to:
1. Create a new user account
2. Log in
3. Add a wardrobe item
4. Create a model
5. Generate a try-on

## Troubleshooting

### Connection Issues
- Verify your `.env.local` file has the correct URL and anon key
- Check that your Supabase project is active

### Authentication Issues
- Verify your authentication providers are enabled
- Check your site URL and redirect URLs are correctly configured

### Storage Issues
- Verify the storage bucket exists and has the correct policies
- Check that the storage policies allow users to upload files

### Database Issues
- Verify all tables were created successfully
- Check that the RLS policies are correctly configured

## Production Considerations

1. **Security**: Ensure you're using HTTPS in production
2. **Database Backups**: Enable automatic backups in Supabase
3. **Monitoring**: Set up alerts for database usage
4. **Rate Limiting**: Configure appropriate rate limits for your API
5. **Row Level Security**: Review and test all RLS policies

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Supabase Storage Guide](https://supabase.com/docs/guides/storage)