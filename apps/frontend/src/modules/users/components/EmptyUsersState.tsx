import { Users } from 'lucide-react';

export function EmptyUsersState() {
  return (
    <div className="text-center py-12">
      <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">No other users yet</h3>
      <p className="text-gray-500">
        You're the first user! More users will appear here as they join the chat.
      </p>
    </div>
  );
} 