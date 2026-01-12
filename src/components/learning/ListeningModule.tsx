import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Play, Pause, RotateCcw, Volume2 } from 'lucide-react';
import { GeminiService } from '../../services/geminiService';
import audioService from '../../services/audioService';
import storageService from '../../services/storageService';
import { ListeningContent } from '../../types/learning';

const LISTENING_SYSTEM_INSTRUCTION = `
당신은 Amobe English의 듣기 전문 코치입니다.
사용자의 듣기 능력을 향상시키는 것이 목표입니다.

역할:
1. 레벨별 듣기 콘텐츠 추천
2. 받아쓰기 정답 체크 및 피드백
3. 듣기 전략 안내

응답 스타일:
- 격려하고 친근한 톤
- 한국어로 설명
- 구체적인 피드백 제공
`;

export const ListeningModule: React.FC = () => {
  const [content, setContent] = useState<ListeningContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);

  const apiKey = storageService.load('apiKey');
  const geminiService = apiKey ? new GeminiService(apiKey) : null;

  const generateContent = async () => {
    if (!geminiService) return;

    setIsLoading(true);
    setFeedback('');

    try {
      const userProfile = storageService.load('userProfile');
      const level = userProfile?.level || 'beginner';

      const prompt = `레벨: ${level}에 맞는 듣기 연습 콘텐츠를 생성해주세요.

응답 형식 (JSON):
{
  "text": "영어 문장 (2-3문장)",
  "level": "${level}",
  "translation": "한국어 번역"
}`;

      const result = await geminiService.generateStructuredOutput<{
        text: string;
        level: string;
        translation: string;
      }>(prompt, LISTENING_SYSTEM_INSTRUCTION);

      setContent({
        id: Date.now().toString(),
        text: result.text,
        level: result.level as any,
      });
    } catch (error) {
      console.error('Content generation error:', error);
      alert('콘텐츠 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const playAudio = async () => {
    if (!content) return;

    setIsPlaying(true);

    try {
      await audioService.speakText(content.text, 'en-US', playbackRate);
    } catch (error) {
      console.error('Audio playback error:', error);
      alert('음성 재생 중 오류가 발생했습니다.');
    } finally {
      setIsPlaying(false);
    }
  };

  const stopAudio = () => {
    audioService.stopSpeaking();
    setIsPlaying(false);
  };

  const checkAnswer = async () => {
    if (!geminiService || !content) return;

    setIsLoading(true);

    try {
      const prompt = `사용자가 들은 내용을 받아 적었습니다. 정답과 비교하여 피드백을 주세요.

정답: ${content.text}
사용자 입력: ${userInput}

응답 형식 (JSON):
{
  "accuracy": 95,
  "feedback": "피드백 내용 (한국어)",
  "mistakes": ["틀린 부분들"]
}`;

      const result = await geminiService.generateStructuredOutput<{
        accuracy: number;
        feedback: string;
        mistakes: string[];
      }>(prompt, LISTENING_SYSTEM_INSTRUCTION);

      setFeedback(
        `정확도: ${result.accuracy}%\n\n${result.feedback}\n\n${
          result.mistakes.length > 0
            ? `틀린 부분:\n${result.mistakes.map((m) => `- ${m}`).join('\n')}`
            : '완벽합니다! 🎉'
        }`
      );
    } catch (error) {
      console.error('Check answer error:', error);
      alert('답변 확인 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-listening mb-2">듣기 (Listening)</h1>
        <p className="text-text-gray">음성을 듣고 받아쓰기 연습을 해보세요.</p>
      </div>

      {!content ? (
        <Card>
          <div className="text-center py-8">
            <Volume2 className="w-16 h-16 text-listening mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">듣기 연습 시작하기</h3>
            <p className="text-text-gray mb-6">
              레벨에 맞는 듣기 콘텐츠를 생성합니다.
            </p>
            <Button onClick={generateContent} disabled={isLoading}>
              {isLoading ? '생성 중...' : '콘텐츠 생성하기'}
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <h3 className="text-lg font-semibold mb-4">오디오 재생</h3>

            <div className="flex items-center gap-4 mb-4">
              <Button
                onClick={isPlaying ? stopAudio : playAudio}
                variant="primary"
                disabled={isLoading}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 mr-2 inline" />
                    일시정지
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2 inline" />
                    재생
                  </>
                )}
              </Button>

              <Button onClick={() => setIsPlaying(false)} variant="secondary">
                <RotateCcw className="w-4 h-4 mr-2 inline" />
                처음부터
              </Button>

              <div className="flex items-center gap-2">
                <span className="text-sm text-text-gray">속도:</span>
                <select
                  value={playbackRate}
                  onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                  className="px-2 py-1 border border-gray-300 rounded"
                >
                  <option value="0.75">0.75x</option>
                  <option value="1.0">1.0x</option>
                  <option value="1.25">1.25x</option>
                </select>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-text-gray">
                레벨: <span className="font-medium">{content.level}</span>
              </p>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold mb-4">받아쓰기</h3>
            <p className="text-sm text-text-gray mb-4">
              음성을 듣고 아래에 받아 적어보세요.
            </p>

            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="여기에 받아 적으세요..."
              className="input-field min-h-[120px] mb-4"
              disabled={isLoading}
            />

            <Button onClick={checkAnswer} disabled={isLoading || !userInput}>
              {isLoading ? '확인 중...' : '제출하기'}
            </Button>
          </Card>

          {feedback && (
            <Card>
              <h3 className="text-lg font-semibold mb-4">피드백</h3>
              <div className="bg-blue-50 p-4 rounded-lg whitespace-pre-line">
                {feedback}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="font-medium mb-2">정답:</h4>
                <p className="text-text-dark">{content.text}</p>
              </div>

              <div className="mt-4 flex gap-2">
                <Button onClick={() => {
                  setContent(null);
                  setUserInput('');
                  setFeedback('');
                }} variant="primary">
                  다시 시작
                </Button>
                <Button onClick={generateContent} variant="secondary">
                  새 콘텐츠
                </Button>
              </div>
            </Card>
          )}
        </>
      )}

      {isLoading && <LoadingSpinner />}
    </div>
  );
};
