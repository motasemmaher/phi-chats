// eslint-disable-next-line @nx/enforce-module-boundaries
import { PrismaClient } from '../../../generated/prisma';

export const db = new PrismaClient({
  log: ['error'],
});

// Database connection management
export async function connectDB() {
  try {
    await db.$connect();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

export async function disconnectDB() {
  try {
    await db.$disconnect();
    console.log('📴 Database disconnected');
  } catch (error) {
    console.error('❌ Database disconnection failed:', error);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  await disconnectDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectDB();
  process.exit(0);
}); 