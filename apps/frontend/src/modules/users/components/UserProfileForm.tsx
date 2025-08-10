import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getInitials } from '../../core/utils';
import { Button } from '../../ui/components/button';
import { Input } from '../../ui/components/input';
import { Avatar, AvatarFallback, AvatarImage } from '../../ui/components/avatar';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '../../ui/components/form';

const userProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name must be less than 50 characters'),
  avatarUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
});

type UserProfileFormData = z.infer<typeof userProfileSchema>;

interface UserProfileFormProps {
  onSubmit: (data: UserProfileFormData) => void;
  defaultValues?: Partial<UserProfileFormData>;
}

export function UserProfileForm({ onSubmit, defaultValues }: UserProfileFormProps) {
  const form = useForm<UserProfileFormData>({
    resolver: zodResolver(userProfileSchema),
    defaultValues,
  });

  const avatarUrl = form.watch('avatarUrl');
  const name = form.watch('name');



  return (
    <div className="w-full max-w-md mx-auto space-y-6 p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Phi Chats</h1>
        <p className="text-gray-600">Enter your name and profile picture to get started</p>
      </div>

      <Form onSubmit={form.handleSubmit(onSubmit)}>
        {/* Avatar Preview */}
        <div className="flex justify-center">
          <Avatar className="h-20 w-20">
            <AvatarImage src={avatarUrl} alt={name} />
            <AvatarFallback className="text-lg font-semibold bg-blue-100 text-blue-700">
              {name ? getInitials(name) : '?'}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Name Input */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter your full name"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Avatar URL Input */}
        <FormField
          control={form.control}
          name="avatarUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Profile Picture URL (optional)</FormLabel>
              <FormControl>
                <Input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  {...field}
                />
              </FormControl>
              <FormMessage />
              <p className="text-xs text-gray-500">
                Enter a URL to your profile picture, or leave empty for default avatar
              </p>
            </FormItem>
          )}
        />

        <Button 
          type="submit" 
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? 'Creating Profile...' : 'Continue to Chat'}
        </Button>
      </Form>
    </div>
  );
} 