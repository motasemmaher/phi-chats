import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Button } from '../../ui/components/button';
import { Input } from '../../ui/components/input';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '../../ui/components/form';
import { ProfileImageUpload } from './ProfileImageUpload';
import { useProfileSetup } from '../hooks/useProfileSetup';
import { ProfileSetupFooter } from './ProfileSetupFooter';

const profileSetupSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name must be less than 50 characters'),
  profileImage: z.string().optional(),
});

type ProfileSetupFormData = z.infer<typeof profileSetupSchema>;

interface ProfileSetupFormProps {
  className?: string;
}

export function ProfileSetupForm({ className = '' }: ProfileSetupFormProps) {
  const { loading, handleProfileSubmit } = useProfileSetup();
  
  const form = useForm<ProfileSetupFormData>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      name: '',
      profileImage: '',
    },
  });

  const name = form.watch('name');
  const [imagePreview, setImagePreview] = useState<string>('');

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64String = e.target?.result as string;
      setImagePreview(base64String);
      form.setValue('profileImage', base64String);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview('');
    form.setValue('profileImage', '');
  };

  const onSubmit = (data: ProfileSetupFormData) => {
    handleProfileSubmit({
      name: data.name,
      profileImage: data.profileImage || undefined,
    });
  };

  return (
    <Form onSubmit={form.handleSubmit(onSubmit)} className={className}>
      <ProfileImageUpload
        imagePreview={imagePreview}
        name={name}
        onImageUpload={handleImageUpload}
        onRemoveImage={removeImage}
      />

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel className="text-sm font-medium text-gray-700">
              Full Name *
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Enter your full name"
                className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <SubmitButton loading={loading} isSubmitting={form.formState.isSubmitting} />
      <ProfileSetupFooter />
    </Form>
  );
}

interface SubmitButtonProps {
  loading: boolean;
  isSubmitting: boolean;
}

function SubmitButton({ loading, isSubmitting }: SubmitButtonProps) {
  return (
    <Button 
      type="submit" 
      className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
      disabled={isSubmitting || loading}
    >
      {isSubmitting || loading ? (
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
          <span>Setting up...</span>
        </div>
      ) : (
        'Continue to Chat'
      )}
    </Button>
  );
} 