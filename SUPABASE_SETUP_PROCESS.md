# Supabase Setup Process

This document outlines the complete process we went through to set up the Supabase database and storage bucket for the VTON project.

## Initial Setup

1. We started by checking if the `db push` command was available in the Supabase CLI.
2. We confirmed that the command was available and could be used to push migrations to the database.
3. We checked the existing migration files in the `supabase/migrations` directory.

## Migration Issues

When we tried to run `npx supabase db push`, we encountered errors related to existing database objects:

```
SQLSTATE 42710: relation "users" already exists
SQLSTATE 42710: relation "profiles" already exists
SQLSTATE 42710: policy "Users can view own profile" already exists
```

## Resolution Attempts

1. We tried various flags with the `db push` command (`--include-all`, `--yes`) but continued to encounter the same errors.
2. We created a new migration file `003_fix_rls_policies.sql` with `DROP POLICY IF EXISTS` statements before `CREATE POLICY` statements to handle existing policies.
3. We created another migration file `004_create_storage_bucket.sql` to ensure the storage bucket was created.

## Storage Bucket Issues

After resolving the database table issues, we discovered that the storage bucket was not being found:

1. The `test-supabase.js` script was looking for a bucket named 'vton-images', but our migration files were creating a bucket named 'vton-assets'.
2. We corrected the bucket name in the `test-supabase.js` script.
3. We found that the `test-supabase.js` script was using the anon key, which didn't have permission to access the storage bucket.
4. We modified the `test-supabase.js` script to use the service role key instead.
5. We created a standalone script `create-storage-bucket.js` to create the storage bucket directly using the Supabase client.

## Final Resolution

After implementing all these changes:

1. All database tables were successfully created and accessible.
2. The storage bucket 'vton-assets' was successfully created and accessible.
3. The `test-supabase.js` script now passes all checks.

## Key Learnings

1. When dealing with existing database objects, use `DROP IF EXISTS` or similar approaches to avoid conflicts.
2. Storage bucket access requires the service role key, not the anon key.
3. Ensure consistency in naming conventions between different parts of the application.
4. Creating standalone scripts for specific tasks (like creating a storage bucket) can be helpful for troubleshooting.

## Updated Setup Process

Based on our experience, the recommended setup process is now:

1. Run `npm run setup-supabase` to configure environment variables.
2. Run `npm run migrate-db` to set up the database schema.
3. Run `npm run complete-supabase-setup` to check if everything is configured correctly.
4. Run `node test-supabase.js` for detailed testing of the connection and tables.
5. If the storage bucket wasn't created during migration, run `node create-storage-bucket.js`.
6. Run `node test-supabase.js` again to verify everything is working.
7. Start the application with `npm run dev`.

This process ensures that all components of the Supabase setup are properly configured and accessible before starting the application.