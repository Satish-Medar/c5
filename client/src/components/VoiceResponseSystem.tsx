import { useEffect, useRef, useState } from 'react';
import { TextToSpeechService } from '../lib/textToSpeech';
import { useMaitri } from '../lib/stores/useMaitri';

interface VoiceResponseSystemProps {
  isActive: boolean;
  onToggle: (active: boolean) => void;
}

export default function VoiceResponseSystem({ isActive, onToggle }: VoiceResponseSystemProps) {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastResponse, setLastResponse] = useState<string>("");
  const [error, setError] = useState<string>("");

  const serviceRef = useRef<TextToSpeechService | null>(null);
  const { emotion } = useMaitri();
  const prevEmotionRef = useRef(emotion);

  useEffect(() => {
    // Initialize text-to-speech service
    serviceRef.current = new TextToSpeechService();
    setIsSupported(serviceRef.current.isReady());

    // Set up event handlers
    serviceRef.current.onSpeechStart(() => {
      setIsSpeaking(true);
    });

    serviceRef.current.onSpeechEnd(() => {
      setIsSpeaking(false);
    });

    serviceRef.current.onError((errorMsg: string) => {
      setError(errorMsg);
      setIsSpeaking(false);
      setTimeout(() => setError(""), 5000);
    });

    return () => {
      if (serviceRef.current) {
        serviceRef.current.stop();
      }
    };
  }, []);

  // React to emotion changes with voice feedback
  useEffect(() => {
    if (isActive && serviceRef.current && emotion !== prevEmotionRef.current && prevEmotionRef.current !== null) {
      const response = TextToSpeechService.getEmotionResponse(emotion);
      setLastResponse(response);
      
      serviceRef.current.speak(response, {
        rate: 1.1,
        pitch: emotion === 'happy' ? 1.2 : emotion === 'sad' ? 0.8 : 1.0,
        volume: 0.8
      });
    }
    prevEmotionRef.current = emotion;
  }, [emotion, isActive]);

  const handleToggle = () => {
    if (isActive && serviceRef.current) {
      serviceRef.current.stop();
      setIsSpeaking(false);
    }
    onToggle(!isActive);
  };

  const testResponse = async () => {
    if (!serviceRef.current || !isSupported) return;
    
    const greeting = TextToSpeechService.getGreeting();
    setLastResponse(greeting);
    await serviceRef.current.speak(greeting, { rate: 1.1, volume: 0.8 });
  };

  const getStatusColor = () => {
    if (!isSupported) return "text-red-300";
    if (error) return "text-red-300";
    if (isSpeaking) return "text-green-300";
    if (isActive) return "text-blue-300";
    return "text-gray-300";
  };

  const getStatusIcon = () => {
    if (!isSupported) return "❌";
    if (error) return "⚠️";
    if (isSpeaking) return "🔊";
    if (isActive) return "🎵";
    return "🔇";
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold text-lg flex items-center">
          🗣️ Voice Responses
        </h3>
        <div className="flex gap-2">
          <button
            onClick={testResponse}
            disabled={!isSupported || !isActive}
            className="px-3 py-1 rounded text-sm bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Test
          </button>
          <button
            onClick={handleToggle}
            disabled={!isSupported}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              !isSupported
                ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                : isActive
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {!isSupported ? "Not Supported" : isActive ? "Disable Responses" : "Enable Responses"}
          </button>
        </div>
      </div>

      {!isSupported && (
        <div className="mb-3 p-2 bg-red-900/50 rounded text-red-200 text-sm">
          Text-to-Speech is not supported in this browser. Try Chrome, Edge, or Safari.
        </div>
      )}

      {error && (
        <div className="mb-3 p-2 bg-red-900/50 rounded text-red-200 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {/* Status */}
        <div>
          <h4 className="text-white text-sm font-medium mb-2">Response Status</h4>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getStatusIcon()}</span>
              <span className={`text-sm ${getStatusColor()}`}>
                {!isSupported ? "Not Supported" : 
                 error ? "Error" :
                 isSpeaking ? "Speaking..." :
                 isActive ? "Ready" : "Disabled"}
              </span>
            </div>
            
            {lastResponse && (
              <div className="bg-gray-800 rounded p-2">
                <div className="text-xs text-gray-400 mb-1">Last Response:</div>
                <div className="text-white text-sm">
                  "{lastResponse}"
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Voice Response Features */}
      <div className="mt-4 p-3 bg-green-900/20 rounded-lg border border-green-500/30">
        <h4 className="text-green-300 font-medium mb-2">🔊 Response Features</h4>
        <div className="text-xs text-green-200 space-y-1">
          <div>✓ Automatic emotion change responses</div>
          <div>✓ Voice command confirmations</div>
          <div>✓ Adaptive voice pitch based on emotion</div>
          <div>✓ Greeting and interaction messages</div>
        </div>
      </div>

      {isActive && (
        <div className="mt-3 p-2 bg-green-900/30 rounded text-green-200 text-sm">
          <p className="mb-1">🎵 <strong>Voice responses active!</strong></p>
          <p className="text-xs leading-relaxed">
            MAITRI will now respond with voice when emotions change or commands are executed.
            The voice tone adapts to match the current emotional state.
          </p>
        </div>
      )}
    </div>
  );
}