'use client';

import { Suspense } from 'react';
import GeneratorPage from '@/app/generator/page';

// Re-export the generator page for workspace context
export default function WorkspaceGeneratorPage() {
  return <GeneratorPage />;
}
