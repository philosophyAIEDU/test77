import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { TrendingUp, Clock, Target, Flame } from 'lucide-react';
import storageService from '../../services/storageService';
import { UserProgress } from '../../types/user';

export const ProgressTracker: React.FC = () => {
  const [progress, setProgress] = useState<UserProgress>({
    totalMinutes: 0,
    streakDays: 0,
    moduleStats: {
      listening: { count: 0, minutes: 0 },
      reading: { count: 0, minutes: 0 },
      writing: { count: 0, minutes: 0 },
      speaking: { count: 0, minutes: 0 },
    },
    currentLevel: 'beginner',
    levelProgress: 0,
  });

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = () => {
    const saved = storageService.load('progress');
    if (saved) {
      setProgress(saved);
    }
  };

  const getModuleColor = (module: string) => {
    switch (module) {
      case 'listening':
        return 'bg-listening';
      case 'reading':
        return 'bg-reading';
      case 'writing':
        return 'bg-writing';
      case 'speaking':
        return 'bg-speaking';
      default:
        return 'bg-gray-400';
    }
  };

  const getModuleName = (module: string) => {
    switch (module) {
      case 'listening':
        return '듣기';
      case 'reading':
        return '읽기';
      case 'writing':
        return '쓰기';
      case 'speaking':
        return '말하기';
      default:
        return module;
    }
  };

  const totalSessions =
    progress.moduleStats.listening.count +
    progress.moduleStats.reading.count +
    progress.moduleStats.writing.count +
    progress.moduleStats.speaking.count;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary-green mb-2">학습 진도</h1>
        <p className="text-text-gray">학습 통계와 진행 상황을 확인하세요.</p>
      </div>

      {/* 전체 통계 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Clock className="w-6 h-6 text-primary-blue" />
            </div>
            <div>
              <div className="text-2xl font-bold text-text-dark">
                {progress.totalMinutes}
              </div>
              <div className="text-sm text-text-gray">총 학습 시간 (분)</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-50 rounded-lg">
              <Flame className="w-6 h-6 text-writing" />
            </div>
            <div>
              <div className="text-2xl font-bold text-text-dark">
                {progress.streakDays}
              </div>
              <div className="text-sm text-text-gray">연속 학습 일수</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-50 rounded-lg">
              <Target className="w-6 h-6 text-primary-green" />
            </div>
            <div>
              <div className="text-2xl font-bold text-text-dark">
                {totalSessions}
              </div>
              <div className="text-sm text-text-gray">완료한 세션</div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-primary-purple" />
            </div>
            <div>
              <div className="text-2xl font-bold text-text-dark capitalize">
                {progress.currentLevel}
              </div>
              <div className="text-sm text-text-gray">현재 레벨</div>
            </div>
          </div>
        </Card>
      </div>

      {/* 레벨 진행도 */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">레벨 진행도</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium capitalize">
              {progress.currentLevel}
            </span>
            <span className="text-text-gray">{progress.levelProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-primary-green h-4 rounded-full transition-all duration-300"
              style={{ width: `${progress.levelProgress}%` }}
            />
          </div>
        </div>
      </Card>

      {/* 모듈별 통계 */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">모듈별 학습 통계</h3>
        <div className="space-y-4">
          {Object.entries(progress.moduleStats).map(([module, stats]) => (
            <div key={module}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${getModuleColor(module)}`}
                  />
                  <span className="font-medium">{getModuleName(module)}</span>
                </div>
                <div className="text-sm text-text-gray">
                  {stats.count}회 · {stats.minutes}분
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${getModuleColor(module)}`}
                  style={{
                    width: `${
                      totalSessions > 0
                        ? (stats.count / totalSessions) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 최근 활동 */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">최근 활동</h3>
        {progress.lastStudyDate ? (
          <div className="text-center py-4">
            <p className="text-text-gray">
              마지막 학습:{' '}
              {new Date(progress.lastStudyDate).toLocaleString('ko-KR')}
            </p>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-text-gray">아직 학습 기록이 없습니다.</p>
            <p className="text-sm text-text-gray mt-2">
              학습을 시작하면 여기에 기록이 표시됩니다.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};
