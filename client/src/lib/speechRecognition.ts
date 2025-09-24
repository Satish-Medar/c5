/**
 * Speech Recognition Service for Voice Commands
 * Uses Web Speech API for browser-based speech recognition
 */

export interface VoiceCommand {
  command: 'turn_left' | 'turn_right' | 'reset' | 'happy' | 'sad' | 'neutral' | 'surprised' | 'angry' | 'unknown';
  confidence: number;
  transcript: string;
  timestamp: number;
}

export interface SpeechRecognitionConfig {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
}

export class SpeechRecognitionService {
  private recognition: any = null;
  private isListening = false;
  private shouldListen = false;
  private isSupported = false;
  private onCommandCallback: ((command: VoiceCommand) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;
  private onStatusCallback: ((status: string) => void) | null = null;
  private lastCommandTime = 0;
  private commandCooldown = 1000; // 1 second between same commands

  constructor(config: SpeechRecognitionConfig = {}) {
    this.checkSupport();
    if (this.isSupported) {
      this.setupRecognition(config);
    }
  }

  private checkSupport(): void {
    // Check for Web Speech API support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.isSupported = !!SpeechRecognition;
    
    if (this.isSupported) {
      console.log('Speech Recognition API is supported');
    } else {
      console.warn('Speech Recognition API is not supported in this browser');
    }
  }

  private setupRecognition(config: SpeechRecognitionConfig): void {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();

    // Configure recognition settings
    this.recognition.language = config.language || 'en-US';
    this.recognition.continuous = config.continuous ?? true;
    this.recognition.interimResults = config.interimResults ?? false;
    this.recognition.maxAlternatives = config.maxAlternatives || 1;

    // Event handlers
    this.recognition.onstart = () => {
      console.log('Speech recognition started');
      this.isListening = true;
      this.onStatusCallback?.('listening');
    };

    this.recognition.onend = () => {
      console.log('Speech recognition ended');
      this.isListening = false;
      
      // Auto-restart if we should still be listening
      if (this.shouldListen) {
        this.onStatusCallback?.('restarting');
        setTimeout(() => {
          if (this.shouldListen && this.recognition) {
            try {
              this.recognition.start();
            } catch (error) {
              console.error('Failed to restart speech recognition:', error);
              this.onStatusCallback?.('restart-failed');
            }
          }
        }, 250); // Brief delay to avoid rapid restart loops
      } else {
        this.onStatusCallback?.('stopped');
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      this.onErrorCallback?.(event.error);
      
      if (event.error === 'no-speech') {
        this.onStatusCallback?.('no-speech');
        // Don't stop listening for no-speech, it's recoverable
      } else if (event.error === 'network') {
        this.onStatusCallback?.('network-error');
        // Introduce longer delay for network errors
        setTimeout(() => {
          if (this.shouldListen) {
            this.onStatusCallback?.('retrying-network');
          }
        }, 2000);
      } else if (event.error === 'not-allowed') {
        this.onStatusCallback?.('permission-denied');
        this.shouldListen = false; // Stop trying if permission denied
      } else if (event.error === 'aborted') {
        this.onStatusCallback?.('aborted');
      } else {
        this.onStatusCallback?.('error');
      }
    };

    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const confidence = event.results[i][0].confidence;

        if (event.results[i].isFinal) {
          finalTranscript += transcript;
          
          // Process the final transcript for commands
          const command = this.parseCommand(transcript, confidence);
          if (command.command !== 'unknown') {
            // Throttle duplicate commands to prevent rapid execution
            const now = Date.now();
            if (now - this.lastCommandTime < this.commandCooldown && 
                this.lastCommandTime > 0) {
              console.log(`Throttling duplicate command: ${command.command}`);
              return;
            }
            this.lastCommandTime = now;
            
            console.log(`Voice command detected: "${transcript}" -> ${command.command} (${(confidence * 100).toFixed(1)}%)`);
            this.onCommandCallback?.(command);
          }
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        this.onStatusCallback?.(`recognized: "${finalTranscript}"`);
      } else if (interimTranscript) {
        this.onStatusCallback?.(`listening: "${interimTranscript}"`);
      }
    };
  }

  private parseCommand(transcript: string, confidence: number): VoiceCommand {
    const text = transcript.toLowerCase().trim();
    
    // Define command patterns
    const patterns = {
      turn_left: [
        'turn left', 'go left', 'rotate left', 'move left', 
        'left turn', 'turn to the left', 'spin left'
      ],
      turn_right: [
        'turn right', 'go right', 'rotate right', 'move right',
        'right turn', 'turn to the right', 'spin right'
      ],
      reset: [
        'reset', 'center', 'reset position', 'go back to center',
        'reset rotation', 'face forward', 'straight ahead'
      ],
      happy: [
        'happy', 'smile', 'be happy', 'show happiness', 'joy',
        'make happy face', 'cheerful', 'joyful'
      ],
      sad: [
        'sad', 'cry', 'be sad', 'show sadness', 'upset',
        'make sad face', 'unhappy', 'melancholy'
      ],
      neutral: [
        'neutral', 'normal', 'be neutral', 'calm', 'reset emotion',
        'default face', 'no emotion', 'blank'
      ],
      surprised: [
        'surprised', 'shock', 'be surprised', 'wow', 'amazed',
        'astonished', 'wonder', 'stunned', 'incredible'
      ],
      angry: [
        'angry', 'mad', 'be angry', 'upset', 'frustrated',
        'annoyed', 'irritated', 'furious', 'rage'
      ]
    };

    // Find the best matching command
    let bestMatch: 'turn_left' | 'turn_right' | 'reset' | 'happy' | 'sad' | 'neutral' | 'surprised' | 'angry' | 'unknown' = 'unknown';
    let bestScore = 0;

    for (const [command, commandPatterns] of Object.entries(patterns)) {
      for (const pattern of commandPatterns) {
        if (text.includes(pattern)) {
          const score = pattern.length / text.length; // Prefer longer, more specific matches
          if (score > bestScore) {
            bestScore = score;
            bestMatch = command as any;
          }
        }
      }
    }

    return {
      command: bestMatch,
      confidence: confidence || 0.5,
      transcript: transcript,
      timestamp: Date.now()
    };
  }

  startListening(): Promise<boolean> {
    if (!this.isSupported) {
      this.onErrorCallback?.('Speech Recognition is not supported in this browser');
      return Promise.resolve(false);
    }

    if (this.shouldListen) {
      return Promise.resolve(true);
    }

    try {
      this.shouldListen = true;
      this.onStatusCallback?.('starting');
      this.recognition.start();
      return Promise.resolve(true);
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      this.shouldListen = false;
      this.isListening = false;
      this.onErrorCallback?.('Failed to start speech recognition');
      return Promise.resolve(false);
    }
  }

  stopListening(): void {
    this.shouldListen = false;
    this.isListening = false;
    if (this.recognition) {
      this.recognition.stop();
    }
    this.onStatusCallback?.('stopped');
  }

  isActive(): boolean {
    return this.shouldListen && this.isListening;
  }

  isReady(): boolean {
    return this.isSupported;
  }

  onCommand(callback: (command: VoiceCommand) => void): void {
    this.onCommandCallback = callback;
  }

  onError(callback: (error: string) => void): void {
    this.onErrorCallback = callback;
  }

  onStatus(callback: (status: string) => void): void {
    this.onStatusCallback = callback;
  }

  getSupportedLanguages(): string[] {
    // Common supported languages for speech recognition
    return [
      'en-US', 'en-GB', 'en-AU', 'en-CA', 'en-IN',
      'es-ES', 'es-MX', 'fr-FR', 'de-DE', 'it-IT',
      'pt-BR', 'ja-JP', 'ko-KR', 'zh-CN', 'zh-TW'
    ];
  }
}