import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Headphones, Book, PenTool, Mic, BookMarked, TrendingUp, Home } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: Home, label: '대시보드', color: 'text-primary-blue' },
    { path: '/listening', icon: Headphones, label: '듣기', color: 'text-listening' },
    { path: '/reading', icon: Book, label: '읽기', color: 'text-reading' },
    { path: '/writing', icon: PenTool, label: '쓰기', color: 'text-writing' },
    { path: '/speaking', icon: Mic, label: '말하기', color: 'text-speaking' },
    { path: '/vocabulary', icon: BookMarked, label: '단어장', color: 'text-primary-purple' },
    { path: '/progress', icon: TrendingUp, label: '진도', color: 'text-primary-green' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <li key={item.path}>
                <button
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-primary-blue font-medium'
                      : 'text-text-gray hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary-blue' : item.color}`} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};
