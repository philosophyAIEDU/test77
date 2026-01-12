export interface GeminiConfig {
  apiKey: string;
  model: string;
}

export interface GeminiResponse {
  text: string;
  error?: string;
}

export interface TTSResponse {
  audioBlob: Blob;
  error?: string;
}

export interface AudioSessionConfig {
  scenario: string;
  level: string;
  systemInstruction: string;
}
