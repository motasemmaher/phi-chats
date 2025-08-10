import { useState } from 'react';
import { ChannelHeader, CreateChannelForm, ChannelsList } from '../components';
import { useChannels } from '../hooks';
import { LoadingSpinner } from '../../core/components';

interface CreateChannelFormData {
  name: string;
  description?: string;
}

export function ChannelsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const {
    channels,
    loading,
    error,
    joiningChannel,
    createChannel,
    joinChannel,
    isUserParticipant,
  } = useChannels();

  const handleCreateChannel = async (data: CreateChannelFormData) => {
    try {
      await createChannel(data);
      setShowCreateForm(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create channel');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading channels..." />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="text-blue-500 hover:text-blue-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <ChannelHeader onCreateChannel={() => setShowCreateForm(!showCreateForm)} />

      {showCreateForm && (
        <CreateChannelForm
          onSubmit={handleCreateChannel}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      <ChannelsList
        channels={channels}
        joiningChannel={joiningChannel}
        isUserParticipant={isUserParticipant}
        onJoinChannel={joinChannel}
        onCreateChannel={() => setShowCreateForm(true)}
      />
    </div>
  );
} 