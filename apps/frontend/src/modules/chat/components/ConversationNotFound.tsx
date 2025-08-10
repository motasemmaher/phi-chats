import { useNavigate } from 'react-router-dom';
import { Button } from '../../ui/components/button';

export function ConversationNotFound() {
  const navigate = useNavigate();

  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-foreground mb-2">Conversation not found</h2>
        <p className="text-muted-foreground mb-4">This conversation may have been deleted or you don't have access to it.</p>
        <Button onClick={() => navigate('/channels')} variant="outline">
          Back to Channels
        </Button>
      </div>
    </div>
  );
} 