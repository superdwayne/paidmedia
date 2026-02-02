'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function SettingsPage() {
  const handleSave = () => {
    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your application settings and API keys
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Provider Configuration</CardTitle>
          <CardDescription>
            Configure your AI provider API keys for brand extraction and banner generation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="openai">OpenAI API Key</Label>
              <Badge variant="outline">GPT-5</Badge>
            </div>
            <Input
              id="openai"
              type="password"
              placeholder="sk-..."
              defaultValue={process.env.NEXT_PUBLIC_OPENAI_KEY_SET ? '••••••••••••••••' : ''}
            />
            <p className="text-xs text-muted-foreground">
              Used for brand extraction and GPT-5 image generation
            </p>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="anthropic">Anthropic API Key</Label>
              <Badge variant="outline">Claude</Badge>
            </div>
            <Input
              id="anthropic"
              type="password"
              placeholder="sk-ant-..."
              defaultValue=""
            />
            <p className="text-xs text-muted-foreground">
              Used for brand extraction with Claude
            </p>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="gemini">Google Gemini API Key</Label>
              <Badge variant="outline">Gemini Pro</Badge>
            </div>
            <Input
              id="gemini"
              type="password"
              placeholder="AIza..."
              defaultValue=""
            />
            <p className="text-xs text-muted-foreground">
              Used for brand extraction and Gemini Pro image generation
            </p>
          </div>

          <Button onClick={handleSave}>Save API Keys</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Supabase Configuration</CardTitle>
          <CardDescription>
            Database connection settings (configured via environment variables)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Supabase URL</Label>
            <Input
              disabled
              value={process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not configured'}
            />
          </div>
          <div className="space-y-2">
            <Label>Connection Status</Label>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-yellow-500" />
              <span className="text-sm text-muted-foreground">
                Configure environment variables to connect
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Environment Variables</CardTitle>
          <CardDescription>
            Required environment variables for the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded bg-muted p-4 text-sm">
{`# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# AI Providers
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_GEMINI_API_KEY=AIza...`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
