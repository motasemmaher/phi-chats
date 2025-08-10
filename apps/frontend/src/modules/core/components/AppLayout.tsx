import { Outlet } from 'react-router-dom';
import { AppHeader } from './AppHeader';

interface AppLayoutProps {
  className?: string;
}

export function AppLayout({ className = '' }: AppLayoutProps) {
  return (
    <div className={`h-[100dvh] w-[100dvw] flex flex-col bg-white overflow-auto ${className}`}>
      <AppHeader />
      <AppMainContent />
    </div>
  );
}

function AppMainContent() {
  return (
    <main className="py-6 sm:px-6 lg:px-8 flex-1">
      <div className="px-4 py-6 sm:px-0 h-full overflow-auto">
        <Outlet />
      </div>
    </main>
  );
} 