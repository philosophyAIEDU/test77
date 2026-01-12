import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../common/Card';
import { Headphones, Book, PenTool, Mic } from 'lucide-react';

export const LearningDashboard: React.FC = () => {
  const navigate = useNavigate();

  const modules = [
    {
      id: 'listening',
      title: '듣기 (Listening)',
      description: '음성을 듣고 이해하는 연습',
      icon: Headphones,
      color: 'text-listening',
      bgColor: 'bg-blue-50',
      path: '/listening',
    },
    {
      id: 'reading',
      title: '읽기 (Reading)',
      description: '글을 읽고 이해하는 연습',
      icon: Book,
      color: 'text-reading',
      bgColor: 'bg-green-50',
      path: '/reading',
    },
    {
      id: 'writing',
      title: '쓰기 (Writing)',
      description: '영어로 글을 작성하는 연습',
      icon: PenTool,
      color: 'text-writing',
      bgColor: 'bg-orange-50',
      path: '/writing',
    },
    {
      id: 'speaking',
      title: '말하기 (Speaking)',
      description: 'AI와 대화하며 말하기 연습',
      icon: Mic,
      color: 'text-speaking',
      bgColor: 'bg-red-50',
      path: '/speaking',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text-dark mb-2">학습 대시보드</h1>
        <p className="text-text-gray">
          오늘도 자연스럽게 영어를 배워볼까요? 원하는 모듈을 선택하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Card
              key={module.id}
              onClick={() => navigate(module.path)}
              className="hover:scale-105 transition-transform"
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${module.bgColor}`}>
                  <Icon className={`w-8 h-8 ${module.color}`} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-text-dark mb-1">
                    {module.title}
                  </h3>
                  <p className="text-text-gray">{module.description}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-text-dark mb-4">오늘의 학습 팁</h3>
        <p className="text-text-gray">
          아이가 모국어를 배우듯이, 자연스러운 순서로 학습하세요:
          <br />
          <strong>듣기 → 읽기 → 쓰기 → 말하기</strong>
        </p>
      </Card>
    </div>
  );
};
