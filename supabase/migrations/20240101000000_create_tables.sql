-- Create brands table
CREATE TABLE IF NOT EXISTS brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create brand_colors table
CREATE TABLE IF NOT EXISTS brand_colors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  hex_value TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('primary', 'secondary', 'accent', 'background'))
);

-- Create brand_typography table
CREATE TABLE IF NOT EXISTS brand_typography (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  font_family TEXT NOT NULL,
  font_weight TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('heading', 'body', 'accent'))
);

-- Create brand_tone table
CREATE TABLE IF NOT EXISTS brand_tone (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  style TEXT NOT NULL,
  key_phrases TEXT[] DEFAULT '{}',
  cta_examples TEXT[] DEFAULT '{}'
);

-- Create brand_assets table
CREATE TABLE IF NOT EXISTS brand_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('logo', 'guideline_pdf', 'imagery')),
  storage_path TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'
);

-- Create generated_banners table
CREATE TABLE IF NOT EXISTS generated_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  image_url TEXT NOT NULL,
  prompt TEXT NOT NULL,
  ai_provider TEXT NOT NULL CHECK (ai_provider IN ('gpt-4o', 'gemini-pro')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create customer_profiles table
CREATE TABLE IF NOT EXISTS customer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  segment_name TEXT NOT NULL,
  demographics JSONB DEFAULT '{}',
  behaviors JSONB DEFAULT '{}',
  preferences JSONB DEFAULT '{}',
  source TEXT NOT NULL CHECK (source IN ('upload', 'api')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create api_keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);

-- Enable Row Level Security (RLS)
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_typography ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_tone ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations for authenticated users (adjust as needed)
-- For development, allow all operations with anon key
CREATE POLICY "Allow all for anon" ON brands FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON brand_colors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON brand_typography FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON brand_tone FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON brand_assets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON generated_banners FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON customer_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON api_keys FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_brand_colors_brand_id ON brand_colors(brand_id);
CREATE INDEX IF NOT EXISTS idx_brand_typography_brand_id ON brand_typography(brand_id);
CREATE INDEX IF NOT EXISTS idx_brand_tone_brand_id ON brand_tone(brand_id);
CREATE INDEX IF NOT EXISTS idx_brand_assets_brand_id ON brand_assets(brand_id);
CREATE INDEX IF NOT EXISTS idx_generated_banners_brand_id ON generated_banners(brand_id);
CREATE INDEX IF NOT EXISTS idx_customer_profiles_brand_id ON customer_profiles(brand_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_brand_id ON api_keys(brand_id);
