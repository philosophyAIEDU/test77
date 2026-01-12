import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Key } from 'lucide-react';

interface ApiKeySetupProps {
  onApiKeySet: (apiKey: string) => void;
}

export const ApiKeySetup: React.FC<ApiKeySetupProps> = ({ onApiKeySet }) => {
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!apiKey.trim()) {
      setError('API Key를 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // API Key 유효성 검사 (간단한 테스트)
      // 실제 Gemini API 호출은 나중에 구현
      await new Promise(resolve => setTimeout(resolve, 1000)); // 시뮬레이션

      onApiKeySet(apiKey);
    } catch (err) {
      setError('API Key 연결에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-blue rounded-full mb-4">
            <Key className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-primary-blue mb-2">Amobe English</h1>
          <p className="text-text-gray">자연스럽게 배우는 영어 학습</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-text-dark mb-2">
              Google Gemini API Key
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              className="input-field"
              disabled={isLoading}
            />
            <p className="mt-2 text-xs text-text-gray">
              API Key는 로컬에 저장되며 외부로 전송되지 않습니다.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          {isLoading ? (
            <LoadingSpinner text="연결 중..." />
          ) : (
            <Button type="submit" variant="primary" className="w-full">
              시작하기
            </Button>
          )}
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-text-gray text-center">
            API Key가 없으신가요?{' '}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-blue hover:underline"
            >
              여기서 발급받기
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};
