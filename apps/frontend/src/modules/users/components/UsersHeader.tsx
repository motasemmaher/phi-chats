import { Users } from 'lucide-react';

export function UsersHeader() {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center">
        <Users className="h-6 w-6 mr-2" />
        Users
      </h1>
      <p className="text-gray-600 mt-1">
        Find other users and start 1-on-1 conversations
      </p>
    </div>
  );
} 