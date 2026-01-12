import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiService {
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  /**
   * 텍스트 생성 (Learning Coordinator, Reading, Writing)
   */
  async generateText(
    prompt: string,
    systemInstruction: string,
    model: string = 'models/gemini-2.0-flash-exp'
  ): Promise<string> {
    try {
      const generativeModel = this.genAI.getGenerativeModel({
        model: model,
        systemInstruction: systemInstruction,
      });

      const result = await generativeModel.generateContent(prompt);
      const response = result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini text generation error:', error);
      throw new Error('텍스트 생성 중 오류가 발생했습니다.');
    }
  }

  /**
   * 구조화된 JSON 출력
   */
  async generateStructuredOutput<T>(
    prompt: string,
    systemInstruction: string,
    model: string = 'models/gemini-2.0-flash-exp'
  ): Promise<T> {
    try {
      const generativeModel = this.genAI.getGenerativeModel({
        model: model,
        systemInstruction: systemInstruction,
        generationConfig: {
          responseMimeType: 'application/json',
        },
      });

      const result = await generativeModel.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      return JSON.parse(text) as T;
    } catch (error) {
      console.error('Gemini structured output error:', error);
      throw new Error('구조화된 출력 생성 중 오류가 발생했습니다.');
    }
  }

  /**
   * TTS 음성 생성 (Listening Coach)
   * Note: Gemini TTS는 아직 실험적 기능이므로 fallback 처리
   */
  async generateTTS(text: string): Promise<Blob> {
    try {
      // Gemini TTS가 지원되지 않을 경우 Web Speech API 사용
      // 실제 구현에서는 Gemini의 TTS API를 사용
      return await this.generateTTSWithWebSpeech(text);
    } catch (error) {
      console.error('Gemini TTS error:', error);
      throw new Error('음성 생성 중 오류가 발생했습니다.');
    }
  }

  /**
   * Web Speech API를 사용한 TTS (Fallback)
   */
  private async generateTTSWithWebSpeech(text: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.9;

        // Web Speech API는 직접 Blob을 반환하지 않으므로
        // 실제로는 audio recording이 필요합니다
        // 여기서는 간단히 처리
        speechSynthesis.speak(utterance);

        // Dummy blob (실제로는 녹음된 오디오를 반환해야 함)
        const dummyBlob = new Blob([''], { type: 'audio/mp3' });
        resolve(dummyBlob);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 실시간 음성 대화 세션 시작 (Speaking Partner)
   * Note: Gemini Native Audio API는 아직 제한적이므로 기본 구현만 제공
   */
  async startAudioSession(
    systemInstruction: string,
    model: string = 'models/gemini-2.0-flash-exp'
  ): Promise<any> {
    try {
      const generativeModel = this.genAI.getGenerativeModel({
        model: model,
        systemInstruction: systemInstruction,
      });

      // 채팅 세션 시작
      const chat = generativeModel.startChat({
        history: [],
      });

      return chat;
    } catch (error) {
      console.error('Gemini audio session error:', error);
      throw new Error('음성 대화 세션 시작 중 오류가 발생했습니다.');
    }
  }

  /**
   * 채팅 메시지 전송
   */
  async sendChatMessage(chat: any, message: string): Promise<string> {
    try {
      const result = await chat.sendMessage(message);
      const response = result.response;
      return response.text();
    } catch (error) {
      console.error('Chat message error:', error);
      throw new Error('메시지 전송 중 오류가 발생했습니다.');
    }
  }

  /**
   * API Key 유효성 검사
   */
  async validateApiKey(): Promise<boolean> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: 'models/gemini-2.0-flash-exp',
      });

      const result = await model.generateContent('Hello');
      return !!result.response;
    } catch (error) {
      console.error('API key validation error:', error);
      return false;
    }
  }
}

export default GeminiService;
