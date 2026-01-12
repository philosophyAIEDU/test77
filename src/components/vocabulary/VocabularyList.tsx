import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { BookMarked, Plus, Trash2, Search } from 'lucide-react';
import storageService from '../../services/storageService';
import { VocabularyItem } from '../../types/learning';

export const VocabularyList: React.FC = () => {
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWord, setNewWord] = useState({
    word: '',
    meaning: '',
    example: '',
  });

  useEffect(() => {
    loadVocabulary();
  }, []);

  const loadVocabulary = () => {
    const saved = storageService.load('vocabulary') || [];
    setVocabulary(saved);
  };

  const saveVocabulary = (vocab: VocabularyItem[]) => {
    storageService.save('vocabulary', vocab);
    setVocabulary(vocab);
  };

  const addWord = () => {
    if (!newWord.word || !newWord.meaning) {
      alert('단어와 뜻을 입력해주세요.');
      return;
    }

    const item: VocabularyItem = {
      id: Date.now().toString(),
      word: newWord.word,
      meaning: newWord.meaning,
      example: newWord.example,
      level: 'beginner',
      addedDate: new Date().toISOString(),
      nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      reviewCount: 0,
      masteryLevel: 0,
    };

    saveVocabulary([...vocabulary, item]);
    setNewWord({ word: '', meaning: '', example: '' });
    setShowAddForm(false);
  };

  const deleteWord = (id: string) => {
    if (confirm('이 단어를 삭제하시겠습니까?')) {
      saveVocabulary(vocabulary.filter((v) => v.id !== id));
    }
  };

  const filteredVocabulary = vocabulary.filter(
    (v) =>
      v.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.meaning.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getMasteryColor = (level: number) => {
    if (level >= 4) return 'bg-primary-green';
    if (level >= 2) return 'bg-writing';
    return 'bg-gray-300';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary-purple mb-2">단어장</h1>
        <p className="text-text-gray">학습한 단어들을 복습하세요.</p>
      </div>

      <Card>
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-gray" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="단어 검색..."
              className="input-field pl-10"
            />
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} variant="primary">
            <Plus className="w-4 h-4 mr-2 inline" />
            단어 추가
          </Button>
        </div>

        {showAddForm && (
          <div className="bg-purple-50 p-4 rounded-lg mb-4 space-y-3">
            <input
              type="text"
              value={newWord.word}
              onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
              placeholder="영어 단어"
              className="input-field"
            />
            <input
              type="text"
              value={newWord.meaning}
              onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })}
              placeholder="한국어 뜻"
              className="input-field"
            />
            <input
              type="text"
              value={newWord.example}
              onChange={(e) => setNewWord({ ...newWord, example: e.target.value })}
              placeholder="예문 (선택사항)"
              className="input-field"
            />
            <div className="flex gap-2">
              <Button onClick={addWord} variant="primary">
                추가
              </Button>
              <Button onClick={() => setShowAddForm(false)} variant="secondary">
                취소
              </Button>
            </div>
          </div>
        )}

        <div className="text-sm text-text-gray mb-4">
          총 {vocabulary.length}개 단어 | 검색 결과: {filteredVocabulary.length}개
        </div>
      </Card>

      {filteredVocabulary.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <BookMarked className="w-16 h-16 text-text-gray mx-auto mb-4" />
            <p className="text-text-gray">
              {vocabulary.length === 0
                ? '저장된 단어가 없습니다. 단어를 추가해보세요!'
                : '검색 결과가 없습니다.'}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredVocabulary.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-xl font-bold text-text-dark">
                    {item.word}
                  </h3>
                  <p className="text-text-gray">{item.meaning}</p>
                </div>
                <button
                  onClick={() => deleteWord(item.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {item.example && (
                <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                  <span className="text-text-gray">예문:</span> {item.example}
                </div>
              )}

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-text-gray">숙달도:</span>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`w-3 h-3 rounded-full ${
                        level < item.masteryLevel
                          ? getMasteryColor(item.masteryLevel)
                          : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-2 text-xs text-text-gray">
                추가일: {new Date(item.addedDate).toLocaleDateString('ko-KR')}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
