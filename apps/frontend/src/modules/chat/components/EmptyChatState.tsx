export function EmptyChatState() {
  return (
    <div className="h-full flex items-center justify-center bg-muted/30">
      <div className="text-center">
        <div className="text-6xl mb-4">💬</div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Welcome to Phi Chats</h2>
        <p className="text-muted-foreground">Select a conversation to start chatting</p>
      </div>
    </div>
  );
} 