-- Paid Media Banner Generator - Supabase Schema
-- Run this in your Supabase SQL Editor to create the required tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Brands table
CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Brand colors
CREATE TABLE brand_colors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  hex_value TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('primary', 'secondary', 'accent', 'background')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Brand typography
CREATE TABLE brand_typography (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  font_family TEXT NOT NULL,
  font_weight TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('heading', 'body', 'accent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Brand assets (logos, guidelines PDFs, imagery)
CREATE TABLE brand_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('logo', 'guideline_pdf', 'imagery')),
  storage_path TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Brand tone of voice
CREATE TABLE brand_tone (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  style TEXT,
  key_phrases TEXT[] DEFAULT '{}',
  cta_examples TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generated banners
CREATE TABLE generated_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  image_url TEXT NOT NULL,
  prompt TEXT,
  ai_provider TEXT NOT NULL CHECK (ai_provider IN ('gpt-4o', 'gemini-pro')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customer profiles
CREATE TABLE customer_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  segment_name TEXT NOT NULL,
  demographics JSONB DEFAULT '{}',
  behaviors JSONB DEFAULT '{}',
  preferences JSONB DEFAULT '{}',
  source TEXT NOT NULL CHECK (source IN ('upload', 'api')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- API keys for webhook authentication
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_used_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for better query performance
CREATE INDEX idx_brand_colors_brand_id ON brand_colors(brand_id);
CREATE INDEX idx_brand_typography_brand_id ON brand_typography(brand_id);
CREATE INDEX idx_brand_assets_brand_id ON brand_assets(brand_id);
CREATE INDEX idx_brand_tone_brand_id ON brand_tone(brand_id);
CREATE INDEX idx_generated_banners_brand_id ON generated_banners(brand_id);
CREATE INDEX idx_customer_profiles_brand_id ON customer_profiles(brand_id);
CREATE INDEX idx_api_keys_brand_id ON api_keys(brand_id);
CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);

-- Storage buckets (run these in Supabase Dashboard > Storage)
-- 1. Create a bucket called 'brand-assets' for logos and guidelines
-- 2. Create a bucket called 'generated-banners' for generated images
-- 3. Set both buckets to public if you want direct URL access

-- Row Level Security (RLS) - Enable for production
-- For single-user MVP, you can leave RLS disabled
-- ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE brand_colors ENABLE ROW LEVEL SECURITY;
-- etc.

-- =====================================================
-- WORKSPACE & HTML5 BANNER ENHANCEMENT TABLES
-- =====================================================

-- Workspaces (brand wrapper with workspace metadata)
CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  icon_emoji TEXT DEFAULT '🏢',
  theme_color TEXT DEFAULT '#6366f1',
  is_default BOOLEAN DEFAULT FALSE,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- HTML5 Banners
CREATE TABLE html5_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT,
  size VARCHAR(20) NOT NULL,
  layers JSONB NOT NULL,
  animation_config JSONB NOT NULL,
  export_settings JSONB NOT NULL DEFAULT '{}',
  html_content TEXT,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Templates (user-saved templates)
CREATE TABLE user_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  template_type TEXT NOT NULL CHECK (template_type IN ('industry', 'layout', 'animation', 'composite')),
  template_data JSONB NOT NULL,
  thumbnail_url TEXT,
  is_favorite BOOLEAN DEFAULT FALSE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for new tables
CREATE INDEX idx_workspaces_brand_id ON workspaces(brand_id);
CREATE INDEX idx_workspaces_slug ON workspaces(slug);
CREATE INDEX idx_workspaces_is_default ON workspaces(is_default);
CREATE INDEX idx_html5_banners_brand_id ON html5_banners(brand_id);
CREATE INDEX idx_html5_banners_size ON html5_banners(size);
CREATE INDEX idx_user_templates_brand_id ON user_templates(brand_id);
CREATE INDEX idx_user_templates_type ON user_templates(template_type);
CREATE INDEX idx_user_templates_is_favorite ON user_templates(is_favorite);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_workspaces_updated_at
  BEFORE UPDATE ON workspaces
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_html5_banners_updated_at
  BEFORE UPDATE ON html5_banners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_templates_updated_at
  BEFORE UPDATE ON user_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate slug from display name
CREATE OR REPLACE FUNCTION generate_workspace_slug(name TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN LOWER(REGEXP_REPLACE(REGEXP_REPLACE(name, '[^a-zA-Z0-9\s-]', '', 'g'), '\s+', '-', 'g'));
END;
$$ LANGUAGE plpgsql;

-- Ensure only one default workspace per user (for future multi-user support)
CREATE UNIQUE INDEX idx_workspaces_single_default ON workspaces(is_default) WHERE is_default = TRUE;
