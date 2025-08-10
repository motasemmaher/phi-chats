import { StrictMode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import * as ReactDOM from 'react-dom/client';
import App from './modules/core/pages/app';
import { ChannelsPage } from './modules/channels/pages/ChannelsPage';
import { UsersPage } from './modules/users/pages/UsersPage';
import { ChatPage } from './modules/chat/pages/ChatPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: '/',
        element: <Navigate to="/channels" replace />,
      },
      {
        path: 'channels',
        element: <ChannelsPage />,
      },
      {
        path: 'users',
        element: <UsersPage />,
      },
      {
        path: 'chat/:conversationId',
        element: <ChatPage />,
      },
      {
        path: 'chat',
        element: <ChatPage />,
      },
    ],
  },
]);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
