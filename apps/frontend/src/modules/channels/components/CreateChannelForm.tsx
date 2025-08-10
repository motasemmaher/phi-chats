import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../ui/components/button';
import { Input } from '../../ui/components/input';
import { Label } from '../../ui/components/label';

const createChannelSchema = z.object({
  name: z.string().min(1, 'Channel name is required').max(50, 'Channel name must be less than 50 characters'),
  description: z.string().max(200, 'Description must be less than 200 characters').optional(),
});

type CreateChannelFormData = z.infer<typeof createChannelSchema>;

interface CreateChannelFormProps {
  onSubmit: (data: CreateChannelFormData) => Promise<void>;
  onCancel: () => void;
}

export function CreateChannelForm({ onSubmit, onCancel }: CreateChannelFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateChannelFormData>({
    resolver: zodResolver(createChannelSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const handleFormSubmit = async (data: CreateChannelFormData) => {
    await onSubmit(data);
    reset();
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Channel</h3>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Channel Name *</Label>
          <Input
            id="name"
            type="text"
            placeholder="Enter channel name (e.g., General Discussion)"
            {...register('name')}
            className={errors.name ? 'border-red-500' : ''}
            autoFocus
          />
          {errors.name && (
            <p className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description (optional)</Label>
          <Input
            id="description"
            type="text"
            placeholder="What's this channel about?"
            {...register('description')}
            className={errors.description ? 'border-red-500' : ''}
          />
          {errors.description && (
            <p className="text-sm text-red-500">{errors.description.message}</p>
          )}
        </div>

        <div className="flex space-x-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Channel'}
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleCancel}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
} 