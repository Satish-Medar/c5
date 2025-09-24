import { useEffect, useRef, useState } from 'react';
import { EmotionDetectionService, EmotionResult } from '../lib/emotionDetection';
import { useMaitri } from '../lib/stores/useMaitri';

interface EmotionDetectorProps {
  isActive: boolean;
  onToggle: (active: boolean) => void;
}

export default function EmotionDetector({ isActive, onToggle }: EmotionDetectorProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [lastEmotion, setLastEmotion] = useState<EmotionResult | null>(null);
  const [error, setError] = useState<string>("");
  const [modelLoaded, setModelLoaded] = useState(false);
  
  const serviceRef = useRef<EmotionDetectionService | null>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { setEmotion } = useMaitri();

  useEffect(() => {
    serviceRef.current = new EmotionDetectionService();
    
    // Check model loading status periodically
    const checkModelStatus = setInterval(() => {
      if (serviceRef.current?.isModelLoaded()) {
        setModelLoaded(true);
        clearInterval(checkModelStatus);
      }
    }, 1000);
    
    return () => {
      if (serviceRef.current) {
        serviceRef.current.stopCamera();
      }
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
      clearInterval(checkModelStatus);
    };
  }, []);

  const startDetection = async () => {
    if (!serviceRef.current) return;

    try {
      setError("");
      const cameraStarted = await serviceRef.current.startCamera();
      
      if (!cameraStarted) {
        setError("Failed to access camera");
        return;
      }

      setHasPermission(true);
      setIsDetecting(true);
      serviceRef.current.startDetection();

      // Add video element to DOM for preview
      if (videoContainerRef.current) {
        const videoElement = serviceRef.current.getVideoElement();
        videoElement.style.width = '100%';
        videoElement.style.height = '100%';
        videoElement.style.objectFit = 'cover';
        videoElement.style.borderRadius = '8px';
        videoContainerRef.current.appendChild(videoElement);
      }

      // Start emotion detection loop
      detectionIntervalRef.current = setInterval(async () => {
        if (serviceRef.current && serviceRef.current.isActive()) {
          const result = await serviceRef.current.detectEmotion();
          if (result && result.confidence > 0.3) {  // Lower threshold for display
            setLastEmotion(result);
            // Update avatar emotion if confidence is high enough
            if (result.confidence > 0.6) {  // Lower threshold for avatar updates
              setEmotion(result.emotion);
              console.log(`Emotion detected: ${result.emotion} (${(result.confidence * 100).toFixed(1)}%)`);
            }
          }
        }
      }, 500); // Check every 500ms

    } catch (error) {
      console.error('Failed to start emotion detection:', error);
      setError("Camera access denied or unavailable");
      setHasPermission(false);
    }
  };

  const stopDetection = () => {
    if (serviceRef.current) {
      serviceRef.current.stopCamera();
    }
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }

    // Remove video element from DOM
    if (videoContainerRef.current) {
      videoContainerRef.current.innerHTML = '';
    }

    setIsDetecting(false);
    setLastEmotion(null);
  };

  useEffect(() => {
    if (isActive && !isDetecting) {
      startDetection();
    } else if (!isActive && isDetecting) {
      stopDetection();
    }
  }, [isActive]);

  const handleToggle = () => {
    onToggle(!isActive);
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold text-lg flex items-center">
          📹 Live Emotion Detection
        </h3>
        <button
          onClick={handleToggle}
          disabled={!modelLoaded}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            !modelLoaded
              ? "bg-gray-600 text-gray-300 cursor-not-allowed"
              : isActive
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
        >
          {!modelLoaded ? "Loading AI Model..." : isActive ? "Stop Camera" : "Start Camera"}
        </button>
      </div>

      {!modelLoaded && (
        <div className="mb-3 p-2 bg-blue-900/50 rounded text-blue-200 text-sm flex items-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300 mr-2"></div>
          Loading AI emotion detection model... This may take a moment.
        </div>
      )}

      {error && (
        <div className="mb-3 p-2 bg-red-900/50 rounded text-red-200 text-sm">
          {error}
        </div>
      )}

      {hasPermission === false && (
        <div className="mb-3 p-2 bg-yellow-900/50 rounded text-yellow-200 text-sm">
          Camera permission is required for emotion detection. Please allow camera access and try again.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Camera Preview */}
        <div>
          <h4 className="text-white text-sm font-medium mb-2">Camera Feed</h4>
          <div 
            ref={videoContainerRef}
            className="w-full h-32 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 text-sm overflow-hidden"
          >
            {!isDetecting ? "Camera not active" : ""}
          </div>
        </div>

        {/* Detection Results */}
        <div>
          <h4 className="text-white text-sm font-medium mb-2">Detection Results</h4>
          <div className="space-y-2">
            {lastEmotion ? (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300 text-sm">Emotion:</span>
                  <span className="text-white font-medium capitalize">
                    {lastEmotion.emotion}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300 text-sm">Confidence:</span>
                  <span className={`font-medium ${
                    lastEmotion.confidence > 0.6 
                      ? "text-green-300" 
                      : lastEmotion.confidence > 0.3 
                      ? "text-yellow-300" 
                      : "text-red-300"
                  }`}>
                    {(lastEmotion.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      lastEmotion.confidence > 0.6 
                        ? "bg-green-500" 
                        : lastEmotion.confidence > 0.3 
                        ? "bg-yellow-500" 
                        : "bg-red-500"
                    }`}
                    style={{ width: `${lastEmotion.confidence * 100}%` }}
                  ></div>
                </div>
                {lastEmotion.emotions && (
                  <div className="mt-2 text-xs">
                    <div className="text-gray-400 mb-1">All detected emotions:</div>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(lastEmotion.emotions)
                        .sort(([,a], [,b]) => b - a)
                        .slice(0, 3)
                        .map(([emotion, score]) => (
                        <span 
                          key={emotion}
                          className="px-2 py-1 bg-gray-800 rounded text-gray-300"
                        >
                          {emotion}: {(score * 100).toFixed(0)}%
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-gray-400 text-sm">
                {isDetecting ? "Analyzing..." : "No detection data"}
              </div>
            )}
          </div>
        </div>
      </div>

      {isDetecting && (
        <div className="mt-3 p-2 bg-blue-900/30 rounded text-blue-200 text-sm">
          <p className="mb-1">💡 <strong>How it works:</strong></p>
          <p className="text-xs leading-relaxed">
            The camera analyzes your facial expressions in real-time and automatically updates MAITRI's emotion. 
            Move closer to the camera and try different expressions for better detection accuracy.
          </p>
        </div>
      )}
    </div>
  );
}