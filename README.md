# Phi Chats v2

A modern chat application with 1-on-1 messaging and Twilio integration.

## Features

### 1-on-1 Chat Management
- **Private 1-on-1 chats**: All 1-on-1 conversations are private by default
- **Smart user ordering**: Chats are sorted by last message date, then by creation date
- **Automatic chat creation**: Get or create 1-on-1 chats between users seamlessly
- **User identification**: Easily identify the other participant in 1-on-1 chats

### Twilio Integration
- **Real-time messaging**: Send and receive messages via Twilio Conversations API
- **Message synchronization**: Sync messages between local database and Twilio
- **User management**: Automatic user creation and synchronization with Twilio
- **Conversation management**: Create and manage conversations in Twilio

## API Endpoints

### Chat Management

#### Create a new chat
```http
POST /api/chats
Content-Type: application/json

{
  "participantIds": ["user1", "user2"],
  "isPublic": false,
  "attributes": "{}"
}
```

#### Get or create 1v1 chat between two users
```http
POST /api/chats/1v1
Content-Type: application/json

{
  "userId1": "user1",
  "userId2": "user2"
}
```

#### Ensure channel exists between two users (creates if doesn't exist)
```http
POST /api/chats/ensure-channel
Content-Type: application/json

{
  "userId1": "user1",
  "userId2": "user2"
}
```

#### Get chats for a user (sorted by last message date)
```http
GET /api/chats/user/:userId
```

#### Get specific chat by ID
```http
GET /api/chats/:chatId
```

#### Get users for a chat (excluding current user)
```http
GET /api/chats/:chatId/users/:userId
```

### Message Management

#### Create a message
```http
POST /api/messages
Content-Type: application/json

{
  "body": "Hello!",
  "conversationId": "chat123",
  "participantId": "participant123",
  "attributes": "{}",
  "media": null
}
```

#### Get messages for a conversation
```http
GET /api/messages/conversation/:conversationId?limit=50&offset=0
```

#### Sync messages from Twilio
```http
POST /api/messages/conversation/:conversationId/sync-twilio
```

## Environment Variables

### Twilio Configuration
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_API_KEY=your_api_key
TWILIO_API_SECRET=your_api_secret
TWILIO_CONVERSATIONS_SERVICE_SID=your_service_sid
```

### Database
```env
DATABASE_URL="file:./dev.db"
```

## Key Features Explained

### 1. Private 1-on-1 Chats
- All 1-on-1 chats are created with `isPublic: false` by default
- Chats are identified by a unique name format: `1v1_user1_user2`
- Only the two participants can access the chat

### 2. Smart User Ordering
The `getChatsByUser` endpoint returns chats sorted by:
1. **Last message date** (most recent first)
2. **Creation date** (if no messages or same message time)

This ensures users see their most active conversations first.

### 3. Twilio Integration
- **Automatic conversation creation**: When creating a chat, it's automatically created in Twilio
- **Message synchronization**: Messages are sent to Twilio and synced back to local database
- **User management**: Users are automatically created in Twilio when needed
- **Error handling**: The system continues to work even if Twilio is unavailable

### 4. Enhanced Chat Response
When getting chats for a user, the response includes:
- Chat details
- Other participant information (for 1-on-1 chats)
- Last message information
- Proper sorting by activity

## Usage Examples

### Starting a 1-on-1 Chat
```javascript
// Get or create a 1-on-1 chat between two users
const response = await fetch('/api/chats/1v1', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId1: 'user123',
    userId2: 'user456'
  })
});

const chat = await response.json();
// Returns existing chat if found, or creates new one
```

### Ensuring a Channel Exists (Recommended)
```javascript
// This is the recommended way to start conversations
const response = await fetch('/api/chats/ensure-channel', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId1: 'user123',
    userId2: 'user456'
  })
});

const result = await response.json();
if (result.success) {
  console.log('Channel created or found:', result.chat);
} else {
  console.error('Failed to create channel:', result.error);
}
```

### Getting User's Chats (Sorted)
```javascript
// Get all 1-on-1 chats for a user, sorted by activity
const response = await fetch('/api/chats/user/user123');
const { chats } = await response.json();

// Each chat includes:
// - chat details
// - otherParticipant (for 1-on-1 chats)
// - last message information
// - sorted by last message date, then creation date
```

### Sending a Message with Twilio Integration
```javascript
// Send a message (automatically sent to Twilio if configured)
const response = await fetch('/api/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    body: 'Hello from the app!',
    conversationId: 'chat123',
    participantId: 'participant123'
  })
});

const message = await response.json();
// Message is created locally and sent to Twilio
```

## Development

### Running the Backend
```bash
cd apps/backend
npm install
npm run dev
```

### Running the Frontend
```bash
cd apps/frontend
npm install
npm run dev
```

### Database Setup
```bash
npx prisma generate
npx prisma db push
```

### Testing the API
```bash
# Test the channel creation API
node test-channel-api.js

# Make sure your backend is running on port 3001 first
```

## Architecture

The application uses a modular architecture with:
- **Backend**: Node.js with Hono framework
- **Database**: SQLite with Prisma ORM
- **Twilio Integration**: Conversations API for real-time messaging
- **Frontend**: React with TypeScript

The system is designed to work both with and without Twilio, ensuring reliability and flexibility.
# phi-chats
