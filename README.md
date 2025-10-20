# VTON - Virtual Try-On Application

A Next.js application that allows users to try on clothing virtually using AI-powered image generation.

## Features

- User authentication with Supabase
- Upload and manage wardrobe items
- Create and manage user models
- AI-powered virtual try-on using Pixelcut API
- Generation history and credit management

## Quick Start

For detailed setup instructions, please refer to the [Setup Guide](./SETUP_GUIDE.md).

### Prerequisites

- Node.js 18+
- Supabase account
- Pixelcut API key

### Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure Supabase:
   ```bash
   npm run setup-supabase
   ```

3. Set up database:
   ```bash
   npm run migrate-db
   ```

4. Verify setup:
   ```bash
   npm run complete-supabase-setup
   ```

5. Start the application:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Documentation

- [Setup Guide](./SETUP_GUIDE.md) - Complete setup instructions
- [Supabase Setup](./README-SUPABASE.md) - Supabase-specific setup guide
- [Manual Setup](./SUPABASE_MANUAL_SETUP.md) - Manual database setup instructions
- [OAuth Configuration](./documentation/supabase_oauth_setup.md) - Setting up OAuth providers

## Project Structure

```
vton-GLM/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # User dashboard
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   ├── lib/                   # Utility libraries
│   └── types/                 # TypeScript type definitions
├── scripts/                   # Setup and utility scripts
├── supabase/                  # Supabase migration files
└── documentation/             # Project documentation
```

## Technology Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Image Generation**: Pixelcut API

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Supabase Documentation](https://supabase.com/docs) - learn about Supabase features
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) - learn about Tailwind CSS

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
