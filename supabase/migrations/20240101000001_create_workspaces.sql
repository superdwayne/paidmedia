-- Migration: Create workspaces and related tables
-- Run this in your Supabase SQL Editor

-- Workspaces (brand wrapper with workspace metadata)
CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
CREATE TABLE IF NOT EXISTS html5_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
CREATE TABLE IF NOT EXISTS user_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
CREATE INDEX IF NOT EXISTS idx_workspaces_brand_id ON workspaces(brand_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_slug ON workspaces(slug);
CREATE INDEX IF NOT EXISTS idx_workspaces_is_default ON workspaces(is_default);
CREATE INDEX IF NOT EXISTS idx_html5_banners_brand_id ON html5_banners(brand_id);
CREATE INDEX IF NOT EXISTS idx_html5_banners_size ON html5_banners(size);
CREATE INDEX IF NOT EXISTS idx_user_templates_brand_id ON user_templates(brand_id);
CREATE INDEX IF NOT EXISTS idx_user_templates_type ON user_templates(template_type);
CREATE INDEX IF NOT EXISTS idx_user_templates_is_favorite ON user_templates(is_favorite);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_workspaces_updated_at ON workspaces;
CREATE TRIGGER update_workspaces_updated_at
  BEFORE UPDATE ON workspaces
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_html5_banners_updated_at ON html5_banners;
CREATE TRIGGER update_html5_banners_updated_at
  BEFORE UPDATE ON html5_banners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_templates_updated_at ON user_templates;
CREATE TRIGGER update_user_templates_updated_at
  BEFORE UPDATE ON user_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE html5_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_templates ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allow all for anon - adjust for production)
CREATE POLICY "Allow all for anon" ON workspaces FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON html5_banners FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON user_templates FOR ALL USING (true) WITH CHECK (true);

-- Ensure only one default workspace
CREATE UNIQUE INDEX IF NOT EXISTS idx_workspaces_single_default ON workspaces(is_default) WHERE is_default = TRUE;
