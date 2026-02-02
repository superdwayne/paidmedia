-- Fix RLS policies for workspaces table
-- Run this in Supabase SQL Editor

-- First, check if table exists and RLS status
DO $$
BEGIN
  -- Drop existing policies if they exist (to avoid conflicts)
  DROP POLICY IF EXISTS "Allow all for anon" ON workspaces;
  DROP POLICY IF EXISTS "Enable all for anon" ON workspaces;
  DROP POLICY IF EXISTS "workspaces_allow_all" ON workspaces;
END $$;

-- Disable RLS temporarily to allow operations
ALTER TABLE workspaces DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- Create permissive policy for all operations
CREATE POLICY "workspaces_allow_all" ON workspaces
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Also fix html5_banners and user_templates if they exist
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'html5_banners') THEN
    DROP POLICY IF EXISTS "Allow all for anon" ON html5_banners;
    DROP POLICY IF EXISTS "html5_banners_allow_all" ON html5_banners;
    ALTER TABLE html5_banners DISABLE ROW LEVEL SECURITY;
    ALTER TABLE html5_banners ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "html5_banners_allow_all" ON html5_banners FOR ALL USING (true) WITH CHECK (true);
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_templates') THEN
    DROP POLICY IF EXISTS "Allow all for anon" ON user_templates;
    DROP POLICY IF EXISTS "user_templates_allow_all" ON user_templates;
    ALTER TABLE user_templates DISABLE ROW LEVEL SECURITY;
    ALTER TABLE user_templates ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "user_templates_allow_all" ON user_templates FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Verify the policy was created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename IN ('workspaces', 'html5_banners', 'user_templates');
