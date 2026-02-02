'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, Key, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import crypto from 'crypto';

interface ApiKeyDisplay {
  id: string;
  key: string;
  created_at: string;
  last_used_at: string | null;
  visible: boolean;
}

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKeyDisplay[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateApiKey = () => {
    setIsGenerating(true);
    
    const newKey = `pmb_${crypto.randomBytes(24).toString('hex')}`;
    
    const keyDisplay: ApiKeyDisplay = {
      id: crypto.randomUUID(),
      key: newKey,
      created_at: new Date().toISOString(),
      last_used_at: null,
      visible: true,
    };
    
    setApiKeys((prev) => [...prev, keyDisplay]);
    setIsGenerating(false);
    
    toast.success('API key generated. Copy it now - it won\'t be shown again in full.');
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast.success('API key copied to clipboard');
  };

  const toggleVisibility = (id: string) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, visible: !k.visible } : k))
    );
  };

  const deleteKey = (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
    toast.success('API key deleted');
  };

  const maskKey = (key: string) => {
    return key.substring(0, 8) + '...' + key.substring(key.length - 4);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
          <p className="text-muted-foreground">
            Manage API keys for webhook integrations
          </p>
        </div>
        <Button onClick={generateApiKey} disabled={isGenerating}>
          <Plus className="mr-2 h-4 w-4" />
          Generate New Key
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your API Keys</CardTitle>
          <CardDescription>
            Use these keys to authenticate webhook requests to push customer data
          </CardDescription>
        </CardHeader>
        <CardContent>
          {apiKeys.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed">
              <div className="text-center">
                <Key className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-muted-foreground">No API keys yet</p>
                <Button variant="link" onClick={generateApiKey} className="mt-2">
                  Generate your first key
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {apiKeys.map((apiKey) => (
                <div
                  key={apiKey.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-4">
                    <Key className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="flex items-center gap-2">
                        <code className="rounded bg-muted px-2 py-1 text-sm">
                          {apiKey.visible ? apiKey.key : maskKey(apiKey.key)}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleVisibility(apiKey.id)}
                        >
                          {apiKey.visible ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyKey(apiKey.key)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Created: {new Date(apiKey.created_at).toLocaleDateString()}</span>
                        {apiKey.last_used_at && (
                          <>
                            <span>•</span>
                            <span>Last used: {new Date(apiKey.last_used_at).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteKey(apiKey.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Webhook Usage</CardTitle>
          <CardDescription>
            How to use your API key to push customer data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Endpoint</Label>
            <div className="mt-1 flex items-center gap-2">
              <code className="flex-1 rounded bg-muted px-3 py-2 text-sm">
                POST /api/webhooks/customer-data
              </code>
              <Badge>POST</Badge>
            </div>
          </div>

          <div>
            <Label>Headers</Label>
            <pre className="mt-1 overflow-x-auto rounded bg-muted p-3 text-sm">
{`{
  "Content-Type": "application/json",
  "x-api-key": "your-api-key-here"
}`}
            </pre>
          </div>

          <div>
            <Label>Request Body</Label>
            <pre className="mt-1 overflow-x-auto rounded bg-muted p-3 text-sm">
{`{
  "segments": [
    {
      "segment_name": "Young Professionals",
      "demographics": {
        "age_range": "25-34",
        "income": "$50k-$100k"
      },
      "behaviors": {
        "online_shopping": "High"
      },
      "preferences": {
        "communication": "Email, Social"
      }
    }
  ]
}`}
            </pre>
          </div>

          <div>
            <Label>Example cURL</Label>
            <pre className="mt-1 overflow-x-auto rounded bg-muted p-3 text-sm">
{`curl -X POST \\
  https://your-domain.com/api/webhooks/customer-data \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: your-api-key-here" \\
  -d '{"segments": [...]}'`}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
