import { useEffect, useRef, useState } from 'react';
import { SpeechRecognitionService, VoiceCommand } from '../lib/speechRecognition';
import { useMaitri } from '../lib/stores/useMaitri';

interface VoiceCommandsProps {
  isActive: boolean;
  onToggle: (active: boolean) => void;
}

export default function VoiceCommands({ isActive, onToggle }: VoiceCommandsProps) {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState<string>("Not started");
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null);
  const [recentCommands, setRecentCommands] = useState<VoiceCommand[]>([]);
  const [error, setError] = useState<string>("");

  const serviceRef = useRef<SpeechRecognitionService | null>(null);
  const { rotateLeft, rotateRight, resetRotation, setEmotion } = useMaitri();

  useEffect(() => {
    // Initialize speech recognition service
    serviceRef.current = new SpeechRecognitionService({
      language: 'en-US',
      continuous: true,
      interimResults: true
    });

    setIsSupported(serviceRef.current.isReady());

    // Set up event handlers
    serviceRef.current.onCommand((command: VoiceCommand) => {
      setLastCommand(command);
      
      // Add to recent commands history
      setRecentCommands(prev => [command, ...prev.slice(0, 4)]);
      
      // Execute the command
      executeCommand(command);
    });

    serviceRef.current.onError((errorMsg: string) => {
      setError(errorMsg);
      setTimeout(() => setError(""), 5000); // Clear error after 5 seconds
    });

    serviceRef.current.onStatus((statusMsg: string) => {
      setStatus(statusMsg);
      setIsListening(serviceRef.current?.isActive() || false);
    });

    return () => {
      if (serviceRef.current) {
        serviceRef.current.stopListening();
      }
    };
  }, []);

  const executeCommand = (command: VoiceCommand) => {
    // Only execute commands with reasonable confidence
    if (command.confidence < 0.3) {
      console.log(`Ignoring low-confidence command: ${command.command} (${(command.confidence * 100).toFixed(1)}%)`);
      return;
    }

    console.log(`Executing voice command: ${command.command}`);
    
    switch (command.command) {
      case 'turn_left':
        rotateLeft();
        break;
      case 'turn_right':
        rotateRight();
        break;
      case 'reset':
        resetRotation();
        break;
      case 'happy':
        setEmotion('happy');
        break;
      case 'sad':
        setEmotion('sad');
        break;
      case 'neutral':
        setEmotion('neutral');
        break;
      case 'surprised':
        setEmotion('surprised');
        break;
      case 'angry':
        setEmotion('angry');
        break;
      default:
        console.log(`Unknown command: ${command.command}`);
    }
  };

  const handleToggle = async () => {
    if (!serviceRef.current || !isSupported) return;

    if (isActive) {
      serviceRef.current.stopListening();
      setIsListening(false);
      setStatus("Stopped");
    } else {
      const started = await serviceRef.current.startListening();
      if (started) {
        setIsListening(true);
        setStatus("Starting...");
      }
    }
    
    onToggle(!isActive);
  };

  const getStatusColor = () => {
    if (!isSupported) return "text-red-300";
    if (error) return "text-red-300";
    if (isListening) return "text-green-300";
    return "text-gray-300";
  };

  const getStatusIcon = () => {
    if (!isSupported) return "❌";
    if (error) return "⚠️";
    if (isListening) return "🎤";
    return "🔇";
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold text-lg flex items-center">
          🎙️ Voice Commands
        </h3>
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
          {!isSupported ? "Not Supported" : isActive ? "Stop Listening" : "Start Listening"}
        </button>
      </div>

      {!isSupported && (
        <div className="mb-3 p-2 bg-red-900/50 rounded text-red-200 text-sm">
          Voice recognition is not supported in this browser. Try Chrome, Edge, or Safari.
        </div>
      )}

      {error && (
        <div className="mb-3 p-2 bg-red-900/50 rounded text-red-200 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status */}
        <div>
          <h4 className="text-white text-sm font-medium mb-2">Recognition Status</h4>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getStatusIcon()}</span>
              <span className={`text-sm ${getStatusColor()}`}>
                {status}
              </span>
            </div>
            
            {lastCommand && (
              <div className="bg-gray-800 rounded p-2">
                <div className="text-xs text-gray-400 mb-1">Last Command:</div>
                <div className="text-white text-sm font-medium capitalize">
                  {lastCommand.command.replace('_', ' ')}
                </div>
                <div className="text-xs text-gray-400">
                  "{lastCommand.transcript}" ({(lastCommand.confidence * 100).toFixed(1)}%)
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Command History */}
        <div>
          <h4 className="text-white text-sm font-medium mb-2">Recent Commands</h4>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {recentCommands.length > 0 ? (
              recentCommands.map((cmd, index) => (
                <div key={index} className="text-xs p-2 bg-gray-800/50 rounded">
                  <span className="text-blue-300 font-medium capitalize">
                    {cmd.command.replace('_', ' ')}
                  </span>
                  <span className="text-gray-400 ml-2">
                    ({(cmd.confidence * 100).toFixed(0)}%)
                  </span>
                </div>
              ))
            ) : (
              <div className="text-gray-400 text-xs">No commands yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Voice Commands Help */}
      <div className="mt-4 p-3 bg-blue-900/20 rounded-lg border border-blue-500/30">
        <h4 className="text-blue-300 font-medium mb-2">📚 Voice Commands</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs text-blue-200">
          <div>
            <div className="font-medium">Movement:</div>
            <div>"Turn left"</div>
            <div>"Turn right"</div>
            <div>"Reset"</div>
          </div>
          <div>
            <div className="font-medium">Emotions:</div>
            <div>"Happy"</div>
            <div>"Sad"</div>
            <div>"Neutral"</div>
          </div>
          <div>
            <div className="font-medium">Tips:</div>
            <div>Speak clearly</div>
            <div>Use simple words</div>
            <div>Wait for response</div>
          </div>
        </div>
      </div>

      {isListening && (
        <div className="mt-3 p-2 bg-green-900/30 rounded text-green-200 text-sm">
          <p className="mb-1">🎤 <strong>Listening for commands...</strong></p>
          <p className="text-xs leading-relaxed">
            Try saying "turn left", "be happy", or "reset" to control MAITRI with your voice.
            Speak clearly and wait for the command to be recognized.
          </p>
        </div>
      )}
    </div>
  );
}