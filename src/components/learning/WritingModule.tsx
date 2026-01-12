import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { PenTool, FileText } from 'lucide-react';
import { GeminiService } from '../../services/geminiService';
import storageService from '../../services/storageService';
import { WritingFeedback, WritingPrompt } from '../../types/learning';

const WRITING_SYSTEM_INSTRUCTION = `
당신은 Amobe English의 쓰기 전문 코치입니다.

역할:
1. 문법 오류 검사
2. 더 자연스러운 표현 제안
3. 구체적인 교정 이유 설명

교정 형식:
{
  "errors": [
    {
      "type": "grammar | expression | spelling",
      "original": "틀린 부분",
      "suggestion": "수정안",
      "explanation": "설명 (한국어)"
    }
  ]
}

응답 스타일:
- 긍정적이고 건설적인 피드백
- 한국어로 설명
`;

export const WritingModule: React.FC = () => {
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  const [userText, setUserText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<WritingFeedback | null>(null);
  const [wordCount, setWordCount] = useState(0);

  const apiKey = storageService.load('apiKey');
  const geminiService = apiKey ? new GeminiService(apiKey) : null;

  useEffect(() => {
    // 단어 수 계산
    const words = userText.trim().split(/\s+/).filter((w) => w.length > 0);
    setWordCount(words.length);
  }, [userText]);

  const generatePrompt = async () => {
    if (!geminiService) return;

    setIsLoading(true);

    try {
      const userProfile = storageService.load('userProfile');
      const level = userProfile?.level || 'beginner';

      const promptText = `레벨: ${level}에 맞는 글쓰기 주제를 생성해주세요.

응답 형식 (JSON):
{
  "title": "주제 제목",
  "prompt": "글쓰기 프롬프트 (한국어)",
  "type": "diary | email | essay",
  "level": "${level}",
  "guidelines": ["가이드라인1", "가이드라인2"]
}`;

      const result = await geminiService.generateStructuredOutput<any>(
        promptText,
        WRITING_SYSTEM_INSTRUCTION
      );

      setPrompt({
        id: Date.now().toString(),
        ...result,
      });
      setUserText('');
      setFeedback(null);
    } catch (error) {
      console.error('Prompt generation error:', error);
      alert('주제 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const getCorrection = async () => {
    if (!geminiService || !userText.trim()) return;

    setIsLoading(true);

    try {
      const correctionPrompt = `다음 영어 글을 첨삭해주세요.

원문:
${userText}

응답 형식 (JSON):
{
  "original": "${userText.replace(/"/g, '\\"')}",
  "corrected": "수정된 글 전체",
  "errors": [
    {
      "type": "grammar | expression | spelling",
      "original": "틀린 부분",
      "suggestion": "수정안",
      "explanation": "설명 (한국어)"
    }
  ],
  "overallFeedback": "전체적인 평가 (한국어)"
}`;

      const result = await geminiService.generateStructuredOutput<any>(
        correctionPrompt,
        WRITING_SYSTEM_INSTRUCTION
      );

      setFeedback(result);
    } catch (error) {
      console.error('Correction error:', error);
      alert('첨삭 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'grammar':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'expression':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      case 'spelling':
        return 'bg-orange-50 border-orange-200 text-orange-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'grammar':
        return '문법';
      case 'expression':
        return '표현';
      case 'spelling':
        return '철자';
      default:
        return '기타';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-writing mb-2">쓰기 (Writing)</h1>
        <p className="text-text-gray">영어로 글을 작성하고 첨삭을 받아보세요.</p>
      </div>

      {!prompt ? (
        <Card>
          <div className="text-center py-8">
            <FileText className="w-16 h-16 text-writing mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">글쓰기 연습 시작하기</h3>
            <p className="text-text-gray mb-6">
              레벨에 맞는 글쓰기 주제를 생성합니다.
            </p>
            <Button onClick={generatePrompt} disabled={isLoading}>
              {isLoading ? '생성 중...' : '주제 생성하기'}
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <PenTool className="w-5 h-5 text-writing" />
              <h2 className="text-2xl font-bold text-text-dark">
                {prompt.title}
              </h2>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg mb-4">
              <p className="text-text-dark mb-2">{prompt.prompt}</p>
              {prompt.guidelines && prompt.guidelines.length > 0 && (
                <div className="mt-3 pt-3 border-t border-orange-200">
                  <p className="text-sm font-medium mb-2">가이드라인:</p>
                  <ul className="text-sm space-y-1">
                    {prompt.guidelines.map((guide: string, index: number) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-writing">•</span>
                        <span>{guide}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-sm text-text-gray">
              <span>유형: {prompt.type}</span>
              <span>레벨: {prompt.level}</span>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">작성하기</h3>
              <span className="text-sm text-text-gray">
                {wordCount} 단어
              </span>
            </div>

            <textarea
              value={userText}
              onChange={(e) => setUserText(e.target.value)}
              placeholder="여기에 영어로 작성하세요..."
              className="input-field min-h-[300px] font-mono"
              disabled={isLoading}
            />

            <div className="mt-4 flex gap-2">
              <Button
                onClick={getCorrection}
                disabled={isLoading || !userText.trim()}
                variant="primary"
              >
                {isLoading ? '첨삭 중...' : '첨삭 받기'}
              </Button>
              <Button
                onClick={() => setUserText('')}
                variant="secondary"
                disabled={isLoading}
              >
                지우기
              </Button>
            </div>
          </Card>

          {feedback && (
            <>
              <Card>
                <h3 className="text-lg font-semibold mb-4">첨삭 결과</h3>

                {feedback.errors.length === 0 ? (
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <p className="text-lg font-semibold text-primary-green mb-2">
                      완벽합니다! 🎉
                    </p>
                    <p className="text-text-gray">
                      문법적으로 완벽한 글입니다.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {feedback.errors.map((error, index) => (
                      <div
                        key={index}
                        className={`p-4 border rounded-lg ${getTypeColor(
                          error.type
                        )}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-semibold px-2 py-1 bg-white rounded">
                            {getTypeLabel(error.type)}
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <span className="text-sm font-medium">원문: </span>
                            <span className="line-through">{error.original}</span>
                          </div>
                          <div>
                            <span className="text-sm font-medium">수정: </span>
                            <span className="font-semibold">
                              {error.suggestion}
                            </span>
                          </div>
                          <div className="text-sm pt-2 border-t border-current border-opacity-20">
                            {error.explanation}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card>
                <h3 className="text-lg font-semibold mb-4">수정된 글</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="whitespace-pre-line font-mono">
                    {feedback.corrected}
                  </p>
                </div>

                {feedback.overallFeedback && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold mb-2">전체 평가:</h4>
                    <p className="text-text-dark">{feedback.overallFeedback}</p>
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <Button
                    onClick={() => {
                      setPrompt(null);
                      setUserText('');
                      setFeedback(null);
                    }}
                    variant="primary"
                  >
                    다시 시작
                  </Button>
                  <Button onClick={generatePrompt} variant="secondary">
                    새 주제
                  </Button>
                </div>
              </Card>
            </>
          )}
        </>
      )}

      {isLoading && <LoadingSpinner />}
    </div>
  );
};
