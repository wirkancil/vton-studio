# Supabase OAuth Setup Guide

This guide will help you set up OAuth providers (Google, GitHub, etc.) in your Supabase Cloud project for authentication instead of using mock data.

## Prerequisites

- A Supabase Cloud account and project
- Admin access to the Supabase dashboard
- Access to your project's environment variables

## Setting Up Google OAuth

### 1. Create Google OAuth Credentials

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Configure the OAuth consent screen if prompted:
   - User Type: External
   - App name: Your VTON App Name
   - User support email: Your email
   - Developer contact information: Your email
6. Select "Web application" as the application type
7. Add authorized redirect URIs:
   - `https://[YOUR-SUPABASE-PROJECT-ID].supabase.co/auth/v1/callback`
   - Replace `[YOUR-SUPABASE-PROJECT-ID]` with your actual Supabase project ID
8. Click "Create" to generate your Client ID and Client Secret

### 2. Configure Google OAuth in Supabase

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to "Authentication" > "Providers"
4. Find and enable "Google" provider
5. Enter your Google Client ID and Client Secret
6. Make sure "Enable sign in with Google" is toggled on
7. Save your configuration

## Setting Up GitHub OAuth (Optional)

### 1. Create GitHub OAuth App

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Click "New OAuth App"
3. Fill in the application details:
   - Application name: Your VTON App Name
   - Homepage URL: `https://[YOUR-DOMAIN]`
   - Authorization callback URL: `https://[YOUR-SUPABASE-PROJECT-ID].supabase.co/auth/v1/callback`
4. Click "Register application"
5. Note down your Client ID and generate a new Client Secret

### 2. Configure GitHub OAuth in Supabase

1. In your Supabase Dashboard, go to "Authentication" > "Providers"
2. Find and enable "GitHub" provider
3. Enter your GitHub Client ID and Client Secret
4. Save your configuration

## Updating Your Application Code

### 1. Update Environment Variables

Make sure your `.env.local` file contains the Supabase URL and keys:

```
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR-SUPABASE-PROJECT-ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 2. Ensure OAuth Implementation in Your Code

Your application already has OAuth implementation in the sign-up page. Verify that the following code exists in `/src/app/auth/signup/page.tsx`:

```javascript
// This should already be in your code
const handleGoogleSignIn = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`
    }
  })
  
  if (error) {
    alert(`Error: ${error.message}`)
  }
}
```

### 3. Verify Callback Handler

Ensure your `/src/app/auth/callback/page.tsx` handles the OAuth callback correctly:

```javascript
// This should already be in your code
useEffect(() => {
  const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    
    if (session) {
      router.push('/dashboard')
    } else {
      router.push('/auth/signin')
    }
    setLoading(false)
  }
  
  getSession()
}, [router])
```

## Testing OAuth Implementation

1. Start your application: `npm run dev`
2. Navigate to `/auth/signup`
3. Click the "Sign in with Google" button
4. Complete the OAuth flow in the popup
5. Verify you're redirected to your dashboard after successful authentication

## Troubleshooting

### Common Issues

1. **Redirect URI Mismatch**: Ensure the redirect URI in your OAuth provider settings exactly matches the one in Supabase
2. **Environment Variables**: Verify all Supabase environment variables are correctly set
3. **CORS Issues**: Make sure your domain is added to the allowed origins in Supabase settings
4. **Provider Not Enabled**: Double-check that the OAuth provider is enabled in your Supabase Authentication settings

### Debug Steps

1. Check browser console for error messages
2. Verify the URL parameters in the redirect after OAuth attempt
3. Check the Supabase logs in your dashboard for authentication attempts
4. Ensure your callback URL is accessible and functioning properly

## Next Steps

After successfully configuring OAuth:

1. Consider adding additional providers (GitHub, Twitter, etc.)
2. Implement user profile management
3. Set up Row Level Security (RLS) policies in Supabase
4. Configure custom claims or user metadata for your application needs

## Security Considerations

1. Never expose your service role key on the client side
2. Use HTTPS in production
3. Implement proper session management
4. Consider implementing additional security measures like 2FA
5. Regularly rotate your OAuth secrets

For more information, refer to the [Supabase Auth Documentation](https://supabase.com/docs/guides/auth).