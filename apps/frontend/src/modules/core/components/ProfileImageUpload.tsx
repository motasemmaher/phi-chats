import { useState } from 'react';
import { Camera, User } from 'lucide-react';
import { getInitials } from '../utils';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/components/avatar';
import { FormLabel } from '../../ui/components/form';

interface ProfileImageUploadProps {
  imagePreview: string;
  name: string;
  onImageUpload: (file: File) => void;
  onRemoveImage: () => void;
  className?: string;
}

export function ProfileImageUpload({
  imagePreview,
  name,
  onImageUpload,
  onRemoveImage,
  className = '',
}: ProfileImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleImageUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      alert('Image size must be less than 5MB');
      return;
    }

    onImageUpload(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  return (
    <div className={`mb-6 ${className}`}>
      <FormLabel className="text-sm font-medium text-gray-700 mb-3 block">
        Profile Picture
      </FormLabel>
      
      <div className="flex flex-col items-center space-y-4">
        <AvatarPreview
          imagePreview={imagePreview}
          name={name}
          onRemoveImage={onRemoveImage}
        />
        
        <ImageUploadArea
          isDragOver={isDragOver}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onFileSelect={handleFileSelect}
        />
      </div>
    </div>
  );
}

interface AvatarPreviewProps {
  imagePreview: string;
  name: string;
  onRemoveImage: () => void;
}

function AvatarPreview({ imagePreview, name, onRemoveImage }: AvatarPreviewProps) {
  return (
    <div className="relative">
      <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
        <AvatarImage src={imagePreview} alt={name} />
        <AvatarFallback className="text-xl font-semibold bg-gray-100 text-gray-600">
          {name ? getInitials(name) : <User className="h-8 w-8" />}
        </AvatarFallback>
      </Avatar>
      
      {imagePreview && (
        <button
          type="button"
          onClick={onRemoveImage}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
        >
          ×
        </button>
      )}
    </div>
  );
}

interface ImageUploadAreaProps {
  isDragOver: boolean;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function ImageUploadArea({
  isDragOver,
  onDrop,
  onDragOver,
  onDragLeave,
  onFileSelect,
}: ImageUploadAreaProps) {
  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-6 w-full text-center transition-colors ${
        isDragOver
          ? 'border-blue-400 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400'
      }`}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <input
        type="file"
        accept="image/*"
        onChange={onFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      
      <div className="flex flex-col items-center space-y-2">
        <div className="p-2 bg-gray-50 rounded-full">
          <Camera className="h-6 w-6 text-gray-400" />
        </div>
        <div className="text-sm">
          <span className="font-medium text-blue-600 hover:text-blue-500">
            Click to upload
          </span>
          <span className="text-gray-500"> or drag and drop</span>
        </div>
        <p className="text-xs text-gray-400">PNG, JPG up to 5MB</p>
      </div>
    </div>
  );
} 