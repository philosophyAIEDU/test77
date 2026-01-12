import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';
import { GeminiService } from '../../services/geminiService';
import audioService from '../../services/audioService';
import storageService from '../../services/storageService';
import { SpeakingSession, TranscriptMessage } from '../../types/learning';

const SPEAKING_SCENARIOS = [
  { id: 'cafe', name: '카페에서 주문하기', level: 'beginner' },
  { id: 'airport', name: '공항에서 체크인', level: 'intermediate' },
  { id: 'restaurant', name: '레스토랑 예약', level: 'intermediate' },
  { id: 'interview', name: '비즈니스 인터뷰', level: 'advanced' },
  { id: 'shopping', name: '쇼핑몰에서', level: 'beginner' },
  { id: 'hotel', name: '호텔 체크인', level: 'intermediate' },
];

const SPEAKING_SYSTEM_INSTRUCTION = `
당신은 Amobe English의 말하기 파트너입니다.
음성으로 대화하며 사용자의 말하기 실력을 향상시킵니다.

역할:
1. 자연스러운 영어 대화
2. 상황별 롤플레이
3. 발음 피드백 (대화 후)

대화 스타일:
- 친근하고 격려하는 톤
- 사용자 레벨에 맞춰 속도 조절
- Open-ended questions 사용
- 자연스러운 반응 (Oh, Really? That's interesting!)
`;

export const SpeakingModule: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [session, setSession] = useState<SpeakingSession | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const chatRef = useRef<any>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  const apiKey = storageService.load('apiKey');
  const geminiService = apiKey ? new GeminiService(apiKey) : null;

  useEffect(() => {
    // 자동 스크롤
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const startSession = async () => {
    if (!geminiService || !selectedScenario) return;

    setIsLoading(true);

    try {
      const scenario = SPEAKING_SCENARIOS.find((s) => s.id === selectedScenario);
      if (!scenario) return;

      const systemInstruction = `${SPEAKING_SYSTEM_INSTRUCTION}

현재 상황: ${scenario.name}
레벨: ${scenario.level}

대화를 자연스럽게 시작하세요.`;

      // 채팅 세션 시작
      const chat = await geminiService.startAudioSession(systemInstruction);
      chatRef.current = chat;

      // AI의 첫 메시지
      const firstMessage = await geminiService.sendChatMessage(
        chat,
        `Start the conversation for the scenario: ${scenario.name}`
      );

      const newSession: SpeakingSession = {
        id: Date.now().toString(),
        scenario: scenario.name,
        level: scenario.level,
        transcript: [
          {
            role: 'ai',
            text: firstMessage,
            timestamp: Date.now(),
          },
        ],
        startTime: new Date().toISOString(),
      };

      setSession(newSession);
      setTranscript(newSession.transcript);
      setIsActive(true);

      // AI 응답 음성 재생
      await audioService.speakText(firstMessage);
    } catch (error) {
      console.error('Session start error:', error);
      alert('대화 시작 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      await audioService.startRecording();
      setIsRecording(true);
    } catch (error) {
      console.error('Recording start error:', error);
      alert('마이크 권한을 허용해주세요.');
    }
  };

  const stopRecording = async () => {
    if (!geminiService) return;

    setIsRecording(false);
    setIsLoading(true);

    try {
      await audioService.stopRecording();

      // 음성을 텍스트로 변환 (Web Speech API 또는 Gemini)
      // 간단한 구현을 위해 사용자에게 텍스트 입력 받기
      const userText = prompt('음성 인식 대신 텍스트를 입력하세요:');
      if (!userText) {
        setIsLoading(false);
        return;
      }

      // 사용자 메시지 추가
      const userMessage: TranscriptMessage = {
        role: 'user',
        text: userText,
        timestamp: Date.now(),
      };

      setTranscript((prev) => [...prev, userMessage]);

      // AI 응답 받기
      if (chatRef.current) {
        const aiResponse = await geminiService.sendChatMessage(
          chatRef.current,
          userText
        );

        const aiMessage: TranscriptMessage = {
          role: 'ai',
          text: aiResponse,
          timestamp: Date.now(),
        };

        setTranscript((prev) => [...prev, aiMessage]);

        // AI 응답 음성 재생
        await audioService.speakText(aiResponse);
      }
    } catch (error) {
      console.error('Recording stop error:', error);
      alert('음성 처리 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const endSession = async () => {
    if (!geminiService || !session) return;

    setIsLoading(true);

    try {
      // 발음 피드백 생성
      const feedbackPrompt = `다음 대화를 분석하여 발음 및 말하기 피드백을 주세요.

대화 내용:
${transcript.map((t) => `${t.role}: ${t.text}`).join('\n')}

응답 형식 (JSON):
{
  "pronunciation": 85,
  "fluency": 90,
  "grammar": 80,
  "suggestions": [
    "제안1",
    "제안2"
  ],
  "overallFeedback": "전체 평가 (한국어)"
}`;

      const feedback = await geminiService.generateStructuredOutput<any>(
        feedbackPrompt,
        SPEAKING_SYSTEM_INSTRUCTION
      );

      setSession({
        ...session,
        transcript,
        feedback,
        endTime: new Date().toISOString(),
      });

      setIsActive(false);
    } catch (error) {
      console.error('Session end error:', error);
      alert('피드백 생성 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setSelectedScenario(null);
    setSession(null);
    setIsActive(false);
    setIsRecording(false);
    setTranscript([]);
    chatRef.current = null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-speaking mb-2">말하기 (Speaking)</h1>
        <p className="text-text-gray">AI와 대화하며 말하기 연습을 해보세요.</p>
      </div>

      {!selectedScenario ? (
        <Card>
          <h3 className="text-xl font-semibold mb-4">상황 선택</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SPEAKING_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                onClick={() => setSelectedScenario(scenario.id)}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-speaking hover:bg-red-50 transition-colors text-left"
              >
                <div className="font-semibold text-text-dark mb-1">
                  {scenario.name}
                </div>
                <div className="text-sm text-text-gray">
                  레벨: {scenario.level}
                </div>
              </button>
            ))}
          </div>
        </Card>
      ) : !isActive && !session?.feedback ? (
        <Card>
          <div className="text-center py-8">
            <Phone className="w-16 h-16 text-speaking mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              {SPEAKING_SCENARIOS.find((s) => s.id === selectedScenario)?.name}
            </h3>
            <p className="text-text-gray mb-6">
              대화를 시작하려면 아래 버튼을 누르세요.
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={startSession} disabled={isLoading} variant="primary">
                {isLoading ? '시작 중...' : '대화 시작'}
              </Button>
              <Button onClick={() => setSelectedScenario(null)} variant="secondary">
                뒤로 가기
              </Button>
            </div>
          </div>
        </Card>
      ) : isActive ? (
        <>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">대화 중...</h3>
              <Button onClick={endSession} variant="danger" disabled={isLoading}>
                <PhoneOff className="w-4 h-4 mr-2 inline" />
                대화 종료
              </Button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 max-h-[400px] overflow-y-auto mb-4">
              {transcript.map((message, index) => (
                <div
                  key={index}
                  className={`mb-3 flex ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-primary-blue text-white'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <div className="text-xs mb-1 opacity-70">
                      {message.role === 'user' ? '나' : 'AI'}
                    </div>
                    <div>{message.text}</div>
                  </div>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>

            <div className="flex items-center justify-center gap-4">
              {!isRecording ? (
                <Button
                  onClick={startRecording}
                  variant="primary"
                  disabled={isLoading}
                  className="w-32"
                >
                  <Mic className="w-5 h-5 mr-2 inline" />
                  녹음
                </Button>
              ) : (
                <Button
                  onClick={stopRecording}
                  variant="danger"
                  disabled={isLoading}
                  className="w-32 animate-pulse"
                >
                  <MicOff className="w-5 h-5 mr-2 inline" />
                  정지
                </Button>
              )}
            </div>
          </Card>
        </>
      ) : session?.feedback ? (
        <Card>
          <h3 className="text-lg font-semibold mb-4">발음 피드백</h3>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-primary-blue">
                {session.feedback.pronunciation}
              </div>
              <div className="text-sm text-text-gray">발음</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-primary-green">
                {session.feedback.fluency}
              </div>
              <div className="text-sm text-text-gray">유창성</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-3xl font-bold text-primary-purple">
                {session.feedback.grammar}
              </div>
              <div className="text-sm text-text-gray">문법</div>
            </div>
          </div>

          {session.feedback.overallFeedback && (
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <h4 className="font-semibold mb-2">전체 평가:</h4>
              <p className="text-text-dark">{session.feedback.overallFeedback}</p>
            </div>
          )}

          {session.feedback.suggestions.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold mb-2">개선 제안:</h4>
              <ul className="space-y-2">
                {session.feedback.suggestions.map((suggestion: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-speaking">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button onClick={reset} variant="primary">
            다시 시작
          </Button>
        </Card>
      ) : null}

      {isLoading && <LoadingSpinner />}
    </div>
  );
};
