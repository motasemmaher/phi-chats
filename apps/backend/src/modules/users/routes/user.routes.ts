import { Hono } from 'hono';
import { UserController } from '../controllers/user.controller';

const userRoutes = new Hono();

// Create a new user
userRoutes.post('/', UserController.createUser);

// Get all users
userRoutes.get('/', UserController.getUsers);

// Get user by ID
userRoutes.get('/:id', UserController.getUserById);

// Get user by identity
userRoutes.get('/identity/:identity', UserController.getUserByIdentity);

// Update user
userRoutes.put('/:id', UserController.updateUser);

// Delete user
userRoutes.delete('/:id', UserController.deleteUser);

// Update user online status
userRoutes.patch('/:id/online', UserController.updateOnlineStatus);



export default userRoutes; 