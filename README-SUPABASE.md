# Supabase Cloud Setup Guide

This guide will help you connect your Virtual Try-On (VTON) project to Supabase Cloud for production use.

## Prerequisites

1. Create a Supabase account at [supabase.com](https://supabase.com)
2. Create a new project in your Supabase dashboard
3. Install the Supabase CLI (optional, for advanced usage)

## Quick Setup

1. Run the setup script:
   ```bash
   npm run setup-supabase
   ```
   This will guide you through the process of entering your Supabase credentials.

2. Follow the prompts to enter:
   - Your Supabase project URL
   - Your Supabase anon key
   - Your Supabase service role key

3. The script will update your `.env.local` file with the required environment variables.

## Manual Setup

If you prefer to set up manually:

1. Create a `.env.local` file in your project root (if it doesn't exist)

2. Add the following environment variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

3. Replace the placeholder values with your actual Supabase credentials:
   - Get your project URL from your Supabase project dashboard
   - Get your anon key from Settings > API in your Supabase dashboard
   - Get your service role key from Settings > API in your Supabase dashboard

## Database Setup

After connecting to Supabase, you need to set up your database tables:

1. Run the database migration script:
   ```bash
   npm run migrate-db
   ```

2. If the script doesn't work automatically, you can manually run the SQL in your Supabase dashboard:
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
   - Click "Run" to execute the migration

The migration will create the following tables:
- `profiles` - User profiles with additional information
- `wardrobe_items` - Clothing items in a user's wardrobe
- `models` - User models for virtual try-on
- `generations` - Results from virtual try-on generations
- `generation_credits` - User credits for generation requests

It will also set up:
- Row Level Security (RLS) policies to ensure users can only access their own data
- Storage bucket for images with appropriate access policies

### Manual Setup for Missing Tables

If some tables are missing after running the migration script, you can:

1. Follow the detailed instructions in `SUPABASE_MANUAL_SETUP.md`
2. Or run the simplified SQL script `supabase/migrations/002_missing_tables.sql` in your Supabase SQL Editor

### Verify Setup

To verify your Supabase setup, run:

```bash
node test-supabase.js
```

This will check your database connection and verify that all required tables exist.

## Running the Application

Once you've set up your Supabase connection:

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (server-side only) | Yes |

## Troubleshooting

### Connection Issues
- Verify your Supabase URL and keys are correct
- Check that your `.env.local` file is in the project root
- Ensure your environment variables are properly formatted

### Database Issues
- Check that your database tables exist
- Verify your RLS (Row Level Security) policies are correctly configured
- Make sure your storage bucket exists if you're using file uploads

### Authentication Issues
- Ensure your auth providers are configured in Supabase
- Check that your redirect URLs are properly set in Supabase auth settings

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Next.js with Supabase Guide](https://supabase.com/docs/guides/with-nextjs)

## Security Notes

- Never commit your `.env.local` file to version control
- Use environment variables for all sensitive data
- Consider using Supabase's Row Level Security (RLS) for additional data protection
- Regularly rotate your service role keys