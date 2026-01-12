import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { ApiKeySetup } from './components/auth/ApiKeySetup';
import { LearningDashboard } from './components/learning/LearningDashboard';
import { ListeningModule } from './components/learning/ListeningModule';
import { ReadingModule } from './components/learning/ReadingModule';
import { WritingModule } from './components/learning/WritingModule';
import { SpeakingModule } from './components/learning/SpeakingModule';
import { VocabularyList } from './components/vocabulary/VocabularyList';
import { ProgressTracker } from './components/progress/ProgressTracker';
import storageService from './services/storageService';

function App() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Load API key from storage
    const savedApiKey = storageService.load('apiKey');
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  const handleApiKeySet = (key: string) => {
    storageService.save('apiKey', key);
    setApiKey(key);
  };

  const handleSettingsClick = () => {
    setShowSettings(true);
  };

  const handleSettingsClose = () => {
    setShowSettings(false);
  };

  // Show API Key setup if no key is saved
  if (!apiKey || showSettings) {
    return (
      <div>
        <ApiKeySetup onApiKeySet={handleApiKeySet} />
        {showSettings && (
          <button
            onClick={handleSettingsClose}
            className="fixed top-4 right-4 px-4 py-2 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            취소
          </button>
        )}
      </div>
    );
  }

  return (
    <BrowserRouter>
      <MainLayout hasApiKey={!!apiKey} onSettingsClick={handleSettingsClick}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<LearningDashboard />} />
          <Route path="/listening" element={<ListeningModule />} />
          <Route path="/reading" element={<ReadingModule />} />
          <Route path="/writing" element={<WritingModule />} />
          <Route path="/speaking" element={<SpeakingModule />} />
          <Route path="/vocabulary" element={<VocabularyList />} />
          <Route path="/progress" element={<ProgressTracker />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
