import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
  hasApiKey: boolean;
  onSettingsClick: () => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  hasApiKey,
  onSettingsClick,
}) => {
  return (
    <div className="min-h-screen bg-bg-light">
      <Header hasApiKey={hasApiKey} onSettingsClick={onSettingsClick} />

      <div className="flex">
        <Sidebar />

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
