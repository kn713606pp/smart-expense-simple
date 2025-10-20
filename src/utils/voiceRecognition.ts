import { VoiceInput, ParsedExpense } from '../types';

export class VoiceRecognition {
  private recognition: SpeechRecognition | null = null;
  private isListening = false;

  constructor() {
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
      this.recognition = new (window as any).SpeechRecognition();
    }
  }

  isSupported(): boolean {
    return this.recognition !== null;
  }

  startListening(onResult: (result: VoiceInput) => void, onError?: (error: string) => void): void {
    if (!this.recognition) {
      onError?.('語音識別不支持');
      return;
    }

    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'zh-TW';

    this.recognition.onstart = () => {
      this.isListening = true;
    };

    this.recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      if (result.isFinal) {
        const voiceInput: VoiceInput = {
          text: result[0].transcript,
          confidence: result[0].confidence,
          timestamp: new Date().toISOString()
        };
        onResult(voiceInput);
      }
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      onError?.(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.start();
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  isCurrentlyListening(): boolean {
    return this.isListening;
  }
}
