import React from 'react';
import { Settings } from 'lucide-react';

interface HeaderProps {
  hasApiKey: boolean;
  onSettingsClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ hasApiKey, onSettingsClick }) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-primary-blue">Amobe English</h1>
            <span className="ml-3 text-sm text-text-gray">자연스럽게 배우는 영어</span>
          </div>

          <div className="flex items-center gap-4">
            {hasApiKey && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-green rounded-full"></div>
                <span className="text-sm text-text-gray">API Connected</span>
              </div>
            )}
            <button
              onClick={onSettingsClick}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="설정"
            >
              <Settings className="w-5 h-5 text-text-gray" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
