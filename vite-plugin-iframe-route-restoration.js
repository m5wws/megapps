
import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Film, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function BackgroundUpload({ currentBackground, onBackgroundChange }) {
  const { toast } = useToast();
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(currentBackground);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an image (JPG, PNG) or video (MP4).",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (50MB)
    // Note: LocalStorage has a limit of ~5-10MB. Large files will fail to save.
    // We'll warn the user if it's likely to fail, but allow the attempt for smaller files.
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "File must be less than 50MB.",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
       toast({
        title: "Warning: Large File",
        description: "Large files may not save to local storage. Consider using an external URL for files > 3MB.",
        variant: "warning"
      });
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target.result;
      setPreviewUrl(result);
      onBackgroundChange(result);
      toast({
        title: "Background Updated",
        description: "New background loaded successfully."
      });
    };
    reader.onerror = () => {
      toast({
        title: "Upload Failed",
        description: "Failed to read the file.",
        variant: "destructive"
      });
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const clearBackground = () => {
    setPreviewUrl(null);
    onBackgroundChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isVideo = (url) => {
    if (!url) return false;
    return url.startsWith('data:video') || url.match(/\.(mp4|webm)$/i);
  };

  return (
    <div className="space-y-4">
      <div 
        className={`relative border-2 border-dashed rounded-xl p-6 transition-all duration-200 ${
          isDragging 
            ? 'border-purple-500 bg-purple-500/10' 
            : 'border-gray-700 hover:border-gray-500 bg-gray-800/50'
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/png, image/jpeg, image/gif, video/mp4, video/webm"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        <div className="flex flex-col items-center justify-center gap-4 text-center">
          {previewUrl ? (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black/50 border border-gray-700">
              {isVideo(previewUrl) ? (
                <video 
                  src={previewUrl} 
                  className="w-full h-full object-cover"
                  autoPlay 
                  muted 
                  loop 
                  playsInline
                />
              ) : (
                <img 
                  src={previewUrl} 
                  alt="Background Preview" 
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={clearBackground}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div 
              className="flex flex-col items-center gap-2 cursor-pointer py-8"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="p-4 rounded-full bg-gray-800 border border-gray-700">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200">
                  Click or drag to upload
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  JPG, PNG, GIF or MP4 (Max 50MB)
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs text-yellow-500/80 bg-yellow-500/10 p-3 rounded-lg">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <p>
          Note: Large video files may exceed browser storage limits. For best results, use short, compressed videos or small images.
        </p>
      </div>
    </div>
  );
}
