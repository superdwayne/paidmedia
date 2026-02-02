'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CustomerUploader } from '@/components/customer/CustomerUploader';
import { CustomerProfiles } from '@/components/customer/CustomerProfiles';
import { Upload, Users } from 'lucide-react';

const DUMMY_CUSTOMERS = [
  {
    id: '1',
    segment_name: 'Young Professionals',
    demographics: {
      age_range: '25-34',
      income: '$50k-$100k',
      education: 'College+',
      location: 'Urban',
    },
    behaviors: {
      online_shopping: 'High',
      social_media: 'Very Active',
      brand_loyalty: 'Medium',
    },
    preferences: {
      communication: 'Email, Social',
      content_type: 'Video, Interactive',
      purchase_drivers: 'Quality, Reviews',
    },
  },
  {
    id: '2',
    segment_name: 'Family Focused',
    demographics: {
      age_range: '35-44',
      income: '$75k-$150k',
      education: 'College+',
      location: 'Suburban',
    },
    behaviors: {
      online_shopping: 'Medium',
      social_media: 'Active',
      brand_loyalty: 'High',
    },
    preferences: {
      communication: 'Email',
      content_type: 'Educational, Reviews',
      purchase_drivers: 'Value, Safety',
    },
  },
  {
    id: '3',
    segment_name: 'Tech Enthusiasts',
    demographics: {
      age_range: '18-34',
      income: '$40k-$120k',
      education: 'Varies',
      location: 'Urban/Suburban',
    },
    behaviors: {
      online_shopping: 'Very High',
      social_media: 'Very Active',
      brand_loyalty: 'Low',
    },
    preferences: {
      communication: 'Push, Social',
      content_type: 'Video, Tech Specs',
      purchase_drivers: 'Innovation, Features',
    },
  },
];

export default function CustomersPage() {
  const [activeTab, setActiveTab] = useState('profiles');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Customer Data</h1>
          <p className="text-muted-foreground">
            Manage customer segments and profiles for targeted banner generation
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="profiles" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Customer Profiles
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profiles" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Segments</CardTitle>
              <CardDescription>
                View and manage your customer segments. These are currently demo segments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CustomerProfiles profiles={DUMMY_CUSTOMERS} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Customer Data</CardTitle>
              <CardDescription>
                Upload CSV or JSON files containing customer segment data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CustomerUploader />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
