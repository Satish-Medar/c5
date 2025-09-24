/**
 * Emotion Detection Service using Human library
 * Uses MediaDevices for camera access and AI-powered emotion analysis
 */
import * as Human from '@vladmandic/human';

export interface EmotionResult {
  emotion: 'happy' | 'sad' | 'neutral' | 'surprised' | 'angry';
  confidence: number;
  timestamp: number;
  emotions?: { [key: string]: number };
}

export interface FaceDetectionResult {
  faces: Array<{
    boundingBox: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    landmarks?: Array<{
      type: string;
      x: number;
      y: number;
    }>;
  }>;
}

export class EmotionDetectionService {
  private videoElement: HTMLVideoElement;
  private canvasElement: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private stream: MediaStream | null = null;
  private isRunning = false;
  private human: Human.Human | null = null;
  private modelLoaded = false;
  private emotionHistory: EmotionResult[] = [];
  private readonly historySize = 5; // Keep last 5 readings for smoothing
  
  constructor() {
    this.videoElement = document.createElement('video');
    this.canvasElement = document.createElement('canvas');
    this.context = this.canvasElement.getContext('2d')!;
    
    this.videoElement.setAttribute('playsinline', 'true');
    this.videoElement.setAttribute('autoplay', 'true');
    this.videoElement.setAttribute('muted', 'true');
    
    this.setupHuman();
  }

  private async setupHuman() {
    try {
      // Initialize Human with emotion detection enabled
      const config: Partial<Human.Config> = {
        modelBasePath: 'https://cdn.jsdelivr.net/npm/@vladmandic/human/models/',
        face: {
          enabled: true,
          detector: { rotation: true },
          emotion: { enabled: true }
        },
        body: { enabled: false },
        hand: { enabled: false },
        object: { enabled: false },
        gesture: { enabled: false }
      };

      this.human = new Human.Human(config);
      console.log('Human library initialized');
      
      // Warm up the model
      await this.human.warmup();
      this.modelLoaded = true;
      console.log('Human emotion model loaded and warmed up');
      
    } catch (error) {
      console.error('Failed to setup Human library:', error);
      this.modelLoaded = false;
    }
  }

  async startCamera(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });

      this.videoElement.srcObject = this.stream;
      
      return new Promise((resolve) => {
        this.videoElement.onloadedmetadata = () => {
          this.canvasElement.width = this.videoElement.videoWidth;
          this.canvasElement.height = this.videoElement.videoHeight;
          resolve(true);
        };
      });
    } catch (error) {
      console.error('Failed to start camera:', error);
      return false;
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.isRunning = false;
  }

  async detectEmotion(): Promise<EmotionResult | null> {
    if (!this.stream || !this.videoElement.videoWidth || !this.human || !this.modelLoaded) {
      return null;
    }

    try {
      // Draw video frame to canvas for analysis
      this.context.drawImage(
        this.videoElement,
        0,
        0,
        this.canvasElement.width,
        this.canvasElement.height
      );

      // Run Human detection on the canvas
      const result = await this.human.detect(this.canvasElement);
      
      if (result.face && result.face.length > 0) {
        const face = result.face[0];
        
        if (face.emotion && face.emotion.length > 0) {
          // Get the detected emotions with confidence scores
          const emotions = face.emotion;
          
          // Find the emotion with highest confidence
          let maxEmotion = emotions[0];
          for (const emotion of emotions) {
            if (emotion.score > maxEmotion.score) {
              maxEmotion = emotion;
            }
          }

          const emotionResult: EmotionResult = {
            emotion: this.mapEmotionName(maxEmotion.emotion),
            confidence: maxEmotion.score,
            timestamp: Date.now(),
            emotions: emotions.reduce((acc, e) => {
              acc[e.emotion] = e.score;
              return acc;
            }, {} as { [key: string]: number })
          };

          // Apply temporal smoothing
          return this.smoothEmotion(emotionResult);
        }
      }

      // Fallback if no face or emotions detected
      return {
        emotion: 'neutral',
        confidence: 0.3,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Emotion detection failed:', error);
      return null;
    }
  }

  private mapEmotionName(humanEmotion: string): 'happy' | 'sad' | 'neutral' | 'surprised' | 'angry' {
    // Map Human library emotion names to our supported emotions
    const mapping: { [key: string]: 'happy' | 'sad' | 'neutral' | 'surprised' | 'angry' } = {
      'happy': 'happy',
      'joy': 'happy',
      'sad': 'sad',
      'sorrow': 'sad',
      'neutral': 'neutral',
      'surprise': 'surprised',
      'surprised': 'surprised',
      'anger': 'angry',
      'angry': 'angry',
      'fear': 'sad',
      'disgust': 'sad'
    };

    return mapping[humanEmotion.toLowerCase()] || 'neutral';
  }

  private smoothEmotion(newResult: EmotionResult): EmotionResult {
    // Add to history
    this.emotionHistory.push(newResult);
    
    // Keep only recent history
    if (this.emotionHistory.length > this.historySize) {
      this.emotionHistory.shift();
    }

    // If we don't have enough history, return as-is
    if (this.emotionHistory.length < 3) {
      return newResult;
    }

    // Calculate weighted average (more recent = higher weight)
    const weights = [0.1, 0.2, 0.3, 0.4, 0.5]; // Increasing weights for more recent results
    let totalWeight = 0;
    const emotionCounts: { [key: string]: number } = {};
    let confidenceSum = 0;

    this.emotionHistory.forEach((result, index) => {
      const weight = weights[index] || 0.5;
      totalWeight += weight;
      
      emotionCounts[result.emotion] = (emotionCounts[result.emotion] || 0) + weight;
      confidenceSum += result.confidence * weight;
    });

    // Find the emotion with highest weighted count
    let dominantEmotion = 'neutral';
    let maxCount = 0;
    
    for (const [emotion, count] of Object.entries(emotionCounts)) {
      if (count > maxCount) {
        maxCount = count;
        dominantEmotion = emotion;
      }
    }

    return {
      emotion: dominantEmotion as 'happy' | 'sad' | 'neutral' | 'surprised' | 'angry',
      confidence: Math.min(0.95, confidenceSum / totalWeight * 1.2), // Boost confidence slightly for smoothed results
      timestamp: newResult.timestamp,
      emotions: newResult.emotions
    };
  }

  getVideoElement(): HTMLVideoElement {
    return this.videoElement;
  }

  getCanvasElement(): HTMLCanvasElement {
    return this.canvasElement;
  }

  isActive(): boolean {
    return this.isRunning && !!this.stream;
  }

  startDetection() {
    this.isRunning = true;
  }

  stopDetection() {
    this.isRunning = false;
    // Clear emotion history when stopping
    this.emotionHistory = [];
  }

  isModelLoaded(): boolean {
    return this.modelLoaded;
  }
}