/**
 * Text-to-Speech Service for MAITRI Voice Responses
 * Uses Web Speech API for browser-based speech synthesis
 */

export interface VoiceConfig {
  rate?: number;
  pitch?: number;
  volume?: number;
  voice?: SpeechSynthesisVoice | null;
  language?: string;
}

export interface SpeechResponse {
  text: string;
  emotion?: string;
  action?: string;
  timestamp: number;
}

export class TextToSpeechService {
  private synthesis: SpeechSynthesis;
  private isSupported = false;
  private isSpeaking = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private onSpeechStartCallback: (() => void) | null = null;
  private onSpeechEndCallback: (() => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.isSupported = 'speechSynthesis' in window;
    
    if (this.isSupported) {
      console.log('Text-to-Speech API is supported');
    } else {
      console.warn('Text-to-Speech API is not supported in this browser');
    }
  }

  speak(text: string, config: VoiceConfig = {}): Promise<boolean> {
    if (!this.isSupported) {
      this.onErrorCallback?.('Text-to-Speech is not supported in this browser');
      return Promise.resolve(false);
    }

    // Stop any current speech
    this.stop();

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure voice settings
      utterance.rate = config.rate ?? 1.0;
      utterance.pitch = config.pitch ?? 1.0;
      utterance.volume = config.volume ?? 1.0;
      utterance.lang = config.language ?? 'en-US';
      
      if (config.voice) {
        utterance.voice = config.voice;
      }

      // Event handlers
      utterance.onstart = () => {
        this.isSpeaking = true;
        this.onSpeechStartCallback?.();
        console.log(`MAITRI speaking: "${text}"`);
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.onSpeechEndCallback?.();
        console.log('MAITRI finished speaking');
        resolve(true);
      };

      utterance.onerror = (event) => {
        this.isSpeaking = false;
        this.currentUtterance = null;
        console.error('Speech synthesis error:', event.error);
        this.onErrorCallback?.(event.error);
        resolve(false);
      };

      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    });
  }

  stop(): void {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
    }
  }

  pause(): void {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.pause();
    }
  }

  resume(): void {
    if (this.synthesis) {
      this.synthesis.resume();
    }
  }

  isReady(): boolean {
    return this.isSupported;
  }

  isActive(): boolean {
    return this.isSpeaking;
  }

  getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.isSupported) return [];
    return this.synthesis.getVoices();
  }

  // Event handlers
  onSpeechStart(callback: () => void): void {
    this.onSpeechStartCallback = callback;
  }

  onSpeechEnd(callback: () => void): void {
    this.onSpeechEndCallback = callback;
  }

  onError(callback: (error: string) => void): void {
    this.onErrorCallback = callback;
  }

  // Predefined responses for different contexts
  static getEmotionResponse(emotion: string): string {
    const responses = {
      happy: [
        "I'm feeling great! Thanks for making me happy!",
        "Wonderful! I love this positive energy!",
        "This is fantastic! I'm so cheerful right now!",
        "Hooray! I'm in such a good mood!"
      ],
      sad: [
        "I'm feeling a bit down right now.",
        "This makes me feel melancholy.",
        "I'm experiencing some sadness at the moment.",
        "My mood has become quite somber."
      ],
      surprised: [
        "Wow! That really caught me off guard!",
        "Oh my! I wasn't expecting that!",
        "Incredible! What a surprise!",
        "Amazing! That's quite unexpected!"
      ],
      angry: [
        "I'm feeling a bit frustrated right now.",
        "This situation is making me upset.",
        "I'm experiencing some anger at the moment.",
        "I'm not very pleased with this."
      ],
      neutral: [
        "I'm feeling calm and balanced.",
        "Everything seems normal to me.",
        "I'm in a neutral state right now.",
        "I'm feeling quite centered."
      ]
    };

    const emotionResponses = responses[emotion as keyof typeof responses] || responses.neutral;
    return emotionResponses[Math.floor(Math.random() * emotionResponses.length)];
  }

  static getActionResponse(action: string): string {
    const responses = {
      turn_left: [
        "Turning to the left now!",
        "Let me rotate to the left for you.",
        "Here I go, spinning to the left!"
      ],
      turn_right: [
        "Turning to the right now!",
        "Let me rotate to the right for you.",
        "Here I go, spinning to the right!"
      ],
      reset: [
        "Returning to my original position!",
        "Let me face forward again.",
        "Resetting my rotation now!"
      ]
    };

    const actionResponses = responses[action as keyof typeof responses] || ["Action completed!"];
    return actionResponses[Math.floor(Math.random() * actionResponses.length)];
  }

  static getGreeting(): string {
    const greetings = [
      "Hello! I'm MAITRI, your AI companion!",
      "Hi there! Great to meet you!",
      "Welcome! I'm MAITRI, and I'm excited to interact with you!",
      "Greetings! I'm your friendly AI avatar MAITRI!"
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  static getVoiceCommandConfirmation(command: string): string {
    const confirmations = [
      `Got it! Executing ${command.replace('_', ' ')} command.`,
      `Sure thing! ${command.replace('_', ' ')} coming right up!`,
      `Understood! Let me ${command.replace('_', ' ')} for you.`,
      `Of course! ${command.replace('_', ' ')} it is!`
    ];
    return confirmations[Math.floor(Math.random() * confirmations.length)];
  }
}