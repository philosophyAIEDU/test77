import { UserProfile, UserProgress } from '../types/user';
import { VocabularyItem, LearningSession } from '../types/learning';

interface StorageData {
  apiKey?: string;
  userProfile?: UserProfile;
  vocabulary?: VocabularyItem[];
  progress?: UserProgress;
  learningHistory?: LearningSession[];
}

class StorageService {
  private readonly STORAGE_KEY = 'amobe-english';

  // 데이터 저장
  save<K extends keyof StorageData>(key: K, value: StorageData[K]): void {
    try {
      const data = this.loadAll();
      data[key] = value;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  // 데이터 로드
  load<K extends keyof StorageData>(key: K): StorageData[K] | null {
    try {
      const data = this.loadAll();
      return data[key] || null;
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      return null;
    }
  }

  // 전체 데이터 로드
  loadAll(): StorageData {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Failed to parse localStorage data:', error);
      return {};
    }
  }

  // 데이터 삭제
  remove<K extends keyof StorageData>(key: K): void {
    try {
      const data = this.loadAll();
      delete data[key];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  }

  // 전체 초기화
  clear(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }
}

export default new StorageService();
