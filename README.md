# Phi Chats v2

A real-time chat application built with React, Node.js, and Twilio Conversations API. This project uses a monorepo structure with Nx for managing multiple applications.

## 🚀 Features

- Real-time messaging with Twilio Conversations
- User authentication and profiles
- Channel/Conversation management
- Typing indicators
- Message history
- Online/offline status
- Modern React UI with Tailwind CSS

## 📁 Project Structure

```
phi-chats-v2/
├── apps/
│   ├── backend/                 # Node.js API server
│   │   ├── src/
│   │   │   ├── main.ts         # Server entry point
│   │   │   ├── database.ts     # Database configuration
│   │   │   ├── modules/        # Feature modules
│   │   │   │   ├── channels/   # Channel management
│   │   │   │   ├── chats/      # Chat functionality
│   │   │   │   ├── messages/   # Message handling
│   │   │   │   └── users/      # User management
│   │   │   └── services/       # Business logic services
│   │   └── project.json        # Nx project configuration
│   └── frontend/               # React application
│       ├── src/
│       │   ├── main.tsx        # App entry point
│       │   ├── modules/        # Feature modules
│       │   │   ├── channels/   # Channel components & logic
│       │   │   ├── chat/       # Chat interface
│       │   │   ├── core/       # Core app components
│       │   │   ├── users/      # User management
│       │   │   └── ui/         # Reusable UI components
│       │   └── styles.css      # Global styles
│       └── project.json        # Nx project configuration
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── dev.db                 # SQLite database
├── generated/                 # Generated files (Prisma client)
├── package.json              # Root dependencies
├── nx.json                   # Nx workspace configuration
└── setup-twilio.js           # Twilio service setup script
```

## 🛠️ Tech Stack

### Backend
- **Node.js** with TypeScript
- **Hono** - Fast web framework
- **Prisma** - Database ORM
- **SQLite** - Database (development)
- **Twilio Conversations API** - Real-time messaging

### Frontend
- **React 19** with TypeScript
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible components
- **React Hook Form** - Form handling
- **Axios** - HTTP client

### Development Tools
- **Nx** - Monorepo build system
- **Vite** - Build tool
- **ESLint** - Code linting
- **TypeScript** - Type safety

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Twilio account (for messaging functionality)

## 🔧 Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd phi-chats-v2
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory for backend configuration:

```bash
# Database
DATABASE_URL="file:./prisma/dev.db"

# Twilio Configuration
TWILIO_API_KEY=XXX
TWILIO_API_SECRET=XXX
TWILIO_ACCOUNT_SID=XXX
TWILIO_AUTH_TOKEN=XXX
TWILIO_CONVERSATIONS_SERVICE_SID=XXX

# Server Configuration
PORT=3001
NODE_ENV=development
```

Create a `.env` file in the `apps/frontend` directory for frontend configuration:

```bash
# API Configuration
VITE_API_URL=http://localhost:3001
```

### 3. Setup Twilio Service

Run the Twilio setup script to create a Conversations service:

```bash
node setup-twilio.js
```

This will create a Twilio Conversations service and provide you with the service SID to add to your `.env` file.

### 4. Database Setup

Initialize the database and generate Prisma client:

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# (Optional) Open Prisma Studio to view/edit data
npx prisma studio
```

## 🚀 Running the Application

### Development Mode

Start both backend and frontend in development mode:

```bash
# Start backend server
nx serve backend

# In another terminal, start frontend
nx serve frontend
```

Or run both simultaneously:

## 🌐 API Endpoints

The backend provides the following main endpoints:

- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `GET /api/channels` - Get all channels
- `POST /api/channels` - Create channel
- `GET /api/channels/:id/messages` - Get channel messages
- `POST /api/channels/:id/messages` - Send message

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | Database connection string | Yes |
| `TWILIO_ACCOUNT_SID` | Twilio account identifier | Yes |
| `TWILIO_AUTH_TOKEN` | Twilio authentication token | Yes |
| `TWILIO_CONVERSATIONS_SERVICE_SID` | Twilio Conversations service SID | Yes |
| `PORT` | Server port (default: 3001) | No |
| `NODE_ENV` | Environment (development/production) | No |

### Frontend Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_URL` | Backend API URL | Yes |



## 📦 Deployment

### Backend Deployment
1. Build the backend: `nx build backend`
2. Set production environment variables
3. Deploy the `dist/apps/backend` directory

### Frontend Deployment
1. Build the frontend: `nx build frontend`
2. Deploy the `dist/apps/frontend` directory to a static hosting service

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **Database connection errors**: Ensure `DATABASE_URL` is set correctly
2. **Twilio errors**: Verify your Twilio credentials and service SID
3. **Build errors**: Clear Nx cache with `nx reset`
4. **Port conflicts**: Change the `PORT` environment variable

### Getting Help

- Check the [Nx documentation](https://nx.dev/)
- Review [Prisma documentation](https://www.prisma.io/docs/)
- Consult [Twilio Conversations API docs](https://www.twilio.com/docs/conversations)
# phi-chats
