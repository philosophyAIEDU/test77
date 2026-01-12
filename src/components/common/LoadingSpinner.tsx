import React from 'react';

interface LoadingSpinnerProps {
  show?: boolean;
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  show = true,
  size = 'md',
  text = 'Loading...',
}) => {
  if (!show) return null;

  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div
        className={`${sizeClasses[size]} border-4 border-gray-200 border-t-primary-blue rounded-full animate-spin`}
      ></div>
      {text && <p className="mt-4 text-text-gray">{text}</p>}
    </div>
  );
};
