# Frontend Module Architecture

This frontend has been restructured into a modular architecture for better organization, maintainability, and scalability.

## Module Structure

### 📁 Core Module (`modules/core/`)
Contains shared functionality used across all modules:
- **pages**: App.tsx (main wrapper), ProfileSetupPage.tsx
- **services**: axios.config.ts, api.ts (shared API service)
- **contexts**: UserContext.tsx, ChatContext.tsx
- **types**: Shared types (ApiUser, ApiConversation, User, etc.)
- **utils**: Common utilities (getInitials, formatDate, etc.)

### 💬 Chat Module (`modules/chat/`)
Contains all chat-related functionality:
- **pages**: ChatPage.tsx
- **components**: MessageBubble.tsx, MessageInput.tsx
- **services**: twilio.ts (chat-specific service)
- **types**: Chat-specific types (ChatMessage, ChatConversation, ChatParticipant)
- **utils**: Message formatting utilities

### 📢 Channels Module (`modules/channels/`)
Contains channel management functionality:
- **pages**: ChannelsPage.tsx
- **components**: ChannelList, ChannelCard, CreateChannelForm
- **services**: Channel-specific API calls
- **types**: Channel-specific types
- **utils**: Channel formatting utilities

### 👥 Users Module (`modules/users/`)
Contains user management functionality:
- **pages**: UsersPage.tsx
- **components**: UserList, UserCard, UserProfileForm.tsx
- **services**: User-specific API calls
- **types**: User-specific types
- **utils**: User formatting utilities

### 🎨 UI Module (`modules/ui/`)
Contains reusable UI components:
- **components**: Button, Input, Avatar, Label, Form
- **types**: UI component prop types
- **utils**: UI utilities (cn function for class merging)

## Benefits

1. **Modularity**: Each feature is self-contained
2. **Scalability**: Easy to add new modules
3. **Maintainability**: Clear separation of concerns
4. **Reusability**: Components and utilities are organized by domain
5. **Testing**: Easier to test individual modules

## Usage

### Importing from modules:
```typescript
// Import from specific modules
import { ChatPage } from './modules/chat/pages/ChatPage';
import { Button } from './modules/ui/components/button';
import { useUser } from './modules/core/contexts/UserContext';

// Or use the main modules index
import { ChatPage, Button, useUser } from './modules';
```

### Adding new modules:
1. Create a new directory under `modules/`
2. Follow the standard structure (pages, components, services, etc.)
3. Create an `index.ts` file for exports
4. Update the main `modules/index.ts` to include the new module

## File Organization Rules

- **pages**: Should contain page-level components that wrap other components
- **components**: Should contain simple, reusable components
- **services**: Should contain API calls and business logic
- **contexts**: Should contain React contexts (if needed)
- **hooks**: Should contain custom React hooks (if needed)
- **utils**: Should contain utility functions (if needed)
- **types**: Should contain TypeScript type definitions

## Migration Notes

The frontend has been successfully migrated from a flat structure to a modular architecture. All imports have been updated to use the new module paths, and the build process has been verified to work correctly. 