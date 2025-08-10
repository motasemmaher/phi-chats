import { UserProvider } from '../contexts/UserContext';
import { ChatProvider } from '../contexts/ChatContext';
import { ToastProvider, useToast } from '../../ui/contexts/ToastContext';
import { ToastContainer } from '../../ui/components/toast';
import { AppContent } from '../components/AppContent';

function AppWithToasts() {
  const { toasts, removeToast } = useToast();

  return (
    <>
      <AppContent />
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </>
  );
}

export function App() {
  return (
    <ToastProvider>
      <UserProvider>
        <ChatProvider>
          <AppWithToasts />
        </ChatProvider>
      </UserProvider>
    </ToastProvider>
  );
}

export default App;
