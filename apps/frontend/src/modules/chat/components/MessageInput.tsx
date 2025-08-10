import { useState, useRef, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { formatFileSize } from '../../core/utils';
import { Button } from '../../ui/components/button';
import { Input } from '../../ui/components/input';
import { Send, Paperclip, Image, Video } from 'lucide-react';
import { useChat } from '../../core/contexts/ChatContext';

const messageSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(1000, 'Message too long'),
});

type MessageFormData = z.infer<typeof messageSchema>;

interface MessageInputProps {
  disabled?: boolean;
  placeholder?: string;
}

export function MessageInput({ disabled = false, placeholder = "Type a message..." }: MessageInputProps) {
  const { sendMessage, setTyping } = useChat();
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const form = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      message: '',
    },
  });

  const handleSendMessage = async (data: MessageFormData) => {
    if (disabled) return;
    
    try {
      setIsUploading(true);
      
      // Clear typing indicator
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      setIsTyping(false);
      
      // Send message with or without media
      await sendMessage(data.message.trim(), attachedFiles.length > 0 ? attachedFiles : undefined);
      
      // Reset form and attachments
      form.reset();
      setAttachedFiles([]);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.handleSubmit(handleSendMessage)();
    }
  };

  // Debounced typing indicator
  const handleTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      setTyping();
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to stop typing indicator after 3 seconds
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 3000);
  }, [isTyping, setTyping]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);


  const handleFileSelect = (files: FileList | null, type: 'image' | 'video' | 'file') => {
    if (!files) return;
    
    const validFiles: File[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Validate file type
      if (type === 'image' && !file.type.startsWith('image/')) {
        alert(`${file.name} is not an image file`);
        continue;
      }
      
      if (type === 'video' && !file.type.startsWith('video/')) {
        alert(`${file.name} is not a video file`);
        continue;
      }
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        alert(`${file.name} is too large. Maximum size is 10MB`);
        continue;
      }
      
      validFiles.push(file);
    }
    
    if (validFiles.length > 0) {
      setAttachedFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const openImagePicker = () => {
    fileInputRef.current?.click();
  };

  const openVideoPicker = () => {
    videoInputRef.current?.click();
  };



  return (
    <div className="border-t border-border bg-background p-4">
      {/* File attachments preview */}
      {attachedFiles.length > 0 && (
        <div className="mb-3 space-y-2">
          {attachedFiles.map((file, index) => (
            <div key={index} className="flex items-center space-x-3 p-2 bg-muted rounded-md">
              <div className="flex-shrink-0">
                {file.type.startsWith('image/') ? (
                  <Image className="h-4 w-4 text-muted-foreground" />
                ) : file.type.startsWith('video/') ? (
                  <Video className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Paperclip className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{file.name}</div>
                <div className="text-xs text-muted-foreground">{formatFileSize(file.size)}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeAttachment(index)}
                className="text-destructive hover:bg-destructive/10"
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      )}
      
      <form onSubmit={form.handleSubmit(handleSendMessage)} className="flex items-end space-x-2">
        {/* Attachment buttons */}
        <div className="flex space-x-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={openImagePicker}
            disabled={disabled || isUploading}
            className="p-2"
          >
            <Image className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={openVideoPicker}
            disabled={disabled || isUploading}
            className="p-2"
          >
            <Video className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Message input */}
        <div className="flex-1">
          <Input
            {...form.register('message')}
            placeholder={placeholder}
            disabled={disabled || isUploading}
            onKeyPress={handleKeyPress}
            onChange={(e) => {
              form.setValue('message', e.target.value);
              handleTyping();
            }}
            className="resize-none"
          />
        </div>
        
        {/* Send button */}
        <Button
          type="submit"
          disabled={disabled || isUploading || (!form.watch('message')?.trim() && attachedFiles.length === 0)}
          size="sm"
          className="px-3"
        >
          {isUploading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
      
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFileSelect(e.target.files, 'image')}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        onChange={(e) => handleFileSelect(e.target.files, 'video')}
        className="hidden"
      />
    </div>
  );
} 