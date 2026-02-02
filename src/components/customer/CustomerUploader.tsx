'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function CustomerUploader() {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json'],
    },
    maxSize: 5 * 1024 * 1024,
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setIsUploading(true);

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/customer-data', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }

        setUploadedCount((prev) => prev + 1);
      }

      toast.success(`Successfully uploaded ${files.length} file(s)`);
      setFiles([]);
      setUploadedCount(0);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload customer data');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        {...getRootProps()}
        className={`
          flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
        `}
      >
        <input {...getInputProps()} />
        <Upload className="mb-4 h-10 w-10 text-muted-foreground" />
        {isDragActive ? (
          <p className="text-center text-muted-foreground">Drop the files here...</p>
        ) : (
          <div className="text-center">
            <p className="text-muted-foreground">
              Drag & drop customer data files here, or click to select
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Supports CSV and JSON files up to 5MB
            </p>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Selected Files</p>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border bg-card p-3"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(index)}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button onClick={handleUpload} disabled={isUploading} className="mt-4">
            {isUploading ? `Uploading (${uploadedCount}/${files.length})...` : 'Upload Files'}
          </Button>
        </div>
      )}

      <div className="rounded-lg border bg-muted/50 p-4">
        <h4 className="mb-2 font-medium">Expected Data Format</h4>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Your CSV or JSON should include the following fields:</p>
          <ul className="ml-4 list-disc space-y-1">
            <li><strong>segment_name</strong> - Name of the customer segment</li>
            <li><strong>demographics</strong> - Age, income, location, etc.</li>
            <li><strong>behaviors</strong> - Shopping habits, engagement levels</li>
            <li><strong>preferences</strong> - Communication channels, content types</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
