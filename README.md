# BannerAI - Paid Media Banner Generator

AI-powered paid media banner generation based on brand guidelines. Upload your brand guidelines, let AI extract colors, typography, and tone, then generate on-brand banners in all standard ad sizes.

## Features

- **Brand Configuration**: Upload brand guidelines (PDF/images) and auto-extract brand elements
- **AI Extraction**: Uses GPT-4o, Claude, or Gemini Pro to analyze brand guidelines
- **Banner Generation**: Generate banners using GPT-4o or Gemini Pro image generation
- **Standard Ad Sizes**: All common display, social, and story formats
- **Customer Data**: Upload customer segments or push via webhook API
- **Refresh/Regenerate**: One-click to generate new design variations

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **UI**: shadcn/ui + Tailwind CSS
- **Database**: Supabase (PostgreSQL + Storage)
- **AI Providers**: OpenAI GPT-4o, Anthropic Claude, Google Gemini Pro
- **State**: Zustand

## Getting Started

### 1. Clone and Install

```bash
cd paid-media
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the schema SQL in `supabase/schema.sql` via the SQL Editor
3. Create storage buckets: `brand-assets` and `generated-banners`

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

Required variables:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_GEMINI_API_KEY=AIza...
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage

### 1. Configure Your Brand

1. Go to **Brand Config**
2. Enter a brand name
3. Upload brand guidelines (PDF or images)
4. Select AI provider for extraction
5. Click **Extract Brand Elements**
6. Review and edit extracted colors, typography, and tone
7. Save configuration

### 2. Generate Banners

1. Go to **Generator**
2. Select AI provider (GPT-4o or Gemini Pro)
3. Optionally enter headline and subheadline
4. Select banner sizes
5. Click **Generate Banners**
6. Download or refresh for new variations

### 3. Customer Data (Optional)

Upload customer segments via:
- **UI Upload**: CSV/JSON files in the Customers section
- **Webhook API**: POST to `/api/webhooks/customer-data` with API key

## API Reference

### Webhook: Push Customer Data

```bash
POST /api/webhooks/customer-data
Headers:
  Content-Type: application/json
  x-api-key: your-api-key

Body:
{
  "segments": [
    {
      "segment_name": "Young Professionals",
      "demographics": { "age_range": "25-34" },
      "behaviors": { "online_shopping": "High" },
      "preferences": { "communication": "Email" }
    }
  ]
}
```

## Supported Ad Sizes

### Display
- 300×250 (Medium Rectangle)
- 336×280 (Large Rectangle)
- 728×90 (Leaderboard)
- 300×600 (Half Page)
- 320×50 (Mobile Banner)
- 160×600 (Wide Skyscraper)
- 970×250 (Billboard)

### Social
- 1200×628 (Facebook Feed)
- 1080×1080 (Instagram Square)
- 1200×675 (LinkedIn Feed)

### Stories
- 1080×1920 (Instagram/Facebook Stories)

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── brand-config/         # Brand configuration
│   ├── generator/            # Banner generation
│   ├── customers/            # Customer data
│   ├── api-keys/             # API key management
│   ├── settings/             # Settings
│   └── api/                  # API routes
├── components/
│   ├── ui/                   # shadcn components
│   ├── brand/                # Brand config components
│   ├── generator/            # Generator components
│   ├── customer/             # Customer components
│   └── layout/               # Layout components
└── lib/
    ├── ai/                   # AI provider integrations
    ├── supabase/             # Database client & queries
    ├── store.ts              # Zustand stores
    ├── types.ts              # TypeScript types
    └── constants.ts          # Ad sizes, templates
```

## License

MIT
