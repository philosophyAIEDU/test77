import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Book, BookOpen } from 'lucide-react';
import { GeminiService } from '../../services/geminiService';
import storageService from '../../services/storageService';
import { ReadingContent } from '../../types/learning';

const READING_SYSTEM_INSTRUCTION = `
당신은 Amobe English의 읽기 전문 튜터입니다.

역할:
1. 레벨별 읽기 자료 제공
2. 어휘 설명 (한국어)
3. 독해 질문 생성 및 채점
4. 텍스트 난이도 분석

응답 스타일:
- 명확하고 교육적인 톤
- 한국어로 설명
- 예문 제공
`;

export const ReadingModule: React.FC = () => {
  const [content, setContent] = useState<ReadingContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [feedback, setFeedback] = useState<string>('');

  const apiKey = storageService.load('apiKey');
  const geminiService = apiKey ? new GeminiService(apiKey) : null;

  const generateContent = async () => {
    if (!geminiService) return;

    setIsLoading(true);
    setFeedback('');
    setAnswers({});

    try {
      const userProfile = storageService.load('userProfile');
      const level = userProfile?.level || 'beginner';

      const prompt = `레벨: ${level}에 맞는 읽기 연습 콘텐츠를 생성해주세요.

응답 형식 (JSON):
{
  "title": "제목",
  "content": "본문 (5-7문장)",
  "level": "${level}",
  "vocabulary": [
    {
      "word": "단어",
      "meaning": "뜻 (한국어)",
      "example": "예문"
    }
  ],
  "questions": [
    {
      "id": "q1",
      "question": "질문",
      "type": "multiple",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
      "answer": "정답"
    }
  ]
}`;

      const result = await geminiService.generateStructuredOutput<any>(
        prompt,
        READING_SYSTEM_INSTRUCTION
      );

      setContent({
        id: Date.now().toString(),
        ...result,
      });
    } catch (error) {
      console.error('Content generation error:', error);
      alert('콘텐츠 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const checkAnswers = async () => {
    if (!geminiService || !content) return;

    setIsLoading(true);

    try {
      const prompt = `사용자의 답변을 채점해주세요.

질문과 정답:
${content.questions
  .map((q) => `Q: ${q.question}\n정답: ${q.answer}\n사용자 답변: ${answers[q.id] || '답변 없음'}`)
  .join('\n\n')}

응답 형식 (JSON):
{
  "score": 80,
  "totalQuestions": ${content.questions.length},
  "feedback": "전체 피드백 (한국어)",
  "details": [
    {
      "question": "질문",
      "correct": true,
      "explanation": "설명"
    }
  ]
}`;

      const result = await geminiService.generateStructuredOutput<any>(
        prompt,
        READING_SYSTEM_INSTRUCTION
      );

      setFeedback(
        `점수: ${result.score}/${result.totalQuestions * 20}점\n\n${result.feedback}\n\n` +
          result.details
            .map(
              (d: any, i: number) =>
                `${i + 1}. ${d.correct ? '✅' : '❌'} ${d.explanation}`
            )
            .join('\n\n')
      );
    } catch (error) {
      console.error('Check answers error:', error);
      alert('답변 확인 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWordClick = (word: string) => {
    const vocab = content?.vocabulary.find(
      (v) => v.word.toLowerCase() === word.toLowerCase()
    );
    if (vocab) {
      setSelectedWord(word);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-reading mb-2">읽기 (Reading)</h1>
        <p className="text-text-gray">글을 읽고 이해하는 연습을 해보세요.</p>
      </div>

      {!content ? (
        <Card>
          <div className="text-center py-8">
            <BookOpen className="w-16 h-16 text-reading mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">읽기 연습 시작하기</h3>
            <p className="text-text-gray mb-6">
              레벨에 맞는 읽기 콘텐츠를 생성합니다.
            </p>
            <Button onClick={generateContent} disabled={isLoading}>
              {isLoading ? '생성 중...' : '콘텐츠 생성하기'}
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Book className="w-5 h-5 text-reading" />
              <h2 className="text-2xl font-bold text-text-dark">
                {content.title}
              </h2>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg mb-4">
              <p className="text-text-dark leading-relaxed whitespace-pre-line">
                {content.content}
              </p>
            </div>

            <p className="text-sm text-text-gray">
              레벨: <span className="font-medium">{content.level}</span>
            </p>
          </Card>

          {content.vocabulary.length > 0 && (
            <Card>
              <h3 className="text-lg font-semibold mb-4">주요 어휘</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {content.vocabulary.map((vocab, index) => (
                  <div
                    key={index}
                    className="p-3 bg-green-50 rounded-lg cursor-pointer hover:bg-green-100 transition-colors"
                    onClick={() => handleWordClick(vocab.word)}
                  >
                    <div className="font-semibold text-reading">
                      {vocab.word}
                    </div>
                    <div className="text-sm text-text-gray">{vocab.meaning}</div>
                  </div>
                ))}
              </div>

              {selectedWord && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold mb-2">예문:</h4>
                  <p className="text-text-dark">
                    {
                      content.vocabulary.find(
                        (v) => v.word === selectedWord
                      )?.example
                    }
                  </p>
                </div>
              )}
            </Card>
          )}

          <Card>
            <h3 className="text-lg font-semibold mb-4">독해 질문</h3>
            <div className="space-y-6">
              {content.questions.map((question, index) => (
                <div key={question.id} className="space-y-2">
                  <p className="font-medium">
                    {index + 1}. {question.question}
                  </p>

                  {question.type === 'multiple' && question.options ? (
                    <div className="space-y-2 ml-4">
                      {question.options.map((option, optIndex) => (
                        <label
                          key={optIndex}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={question.id}
                            value={option}
                            checked={answers[question.id] === option}
                            onChange={(e) =>
                              setAnswers({
                                ...answers,
                                [question.id]: e.target.value,
                              })
                            }
                            className="w-4 h-4"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      value={answers[question.id] || ''}
                      onChange={(e) =>
                        setAnswers({
                          ...answers,
                          [question.id]: e.target.value,
                        })
                      }
                      placeholder="답변을 입력하세요..."
                      className="input-field min-h-[80px]"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6">
              <Button
                onClick={checkAnswers}
                disabled={
                  isLoading ||
                  Object.keys(answers).length !== content.questions.length
                }
              >
                {isLoading ? '채점 중...' : '제출하기'}
              </Button>
            </div>
          </Card>

          {feedback && (
            <Card>
              <h3 className="text-lg font-semibold mb-4">채점 결과</h3>
              <div className="bg-green-50 p-4 rounded-lg whitespace-pre-line">
                {feedback}
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  onClick={() => {
                    setContent(null);
                    setAnswers({});
                    setFeedback('');
                  }}
                  variant="primary"
                >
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
