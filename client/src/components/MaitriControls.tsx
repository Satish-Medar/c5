import { useState } from "react";
import { useMaitri } from "../lib/stores/useMaitri";
import EmotionDetector from "./EmotionDetector";
import VoiceCommands from "./VoiceCommands";
import VoiceResponseSystem from "./VoiceResponseSystem";

export default function MaitriControls() {
  const { emotion, rotateLeft, rotateRight, resetRotation, setEmotion } = useMaitri();
  const [emotionDetectionActive, setEmotionDetectionActive] = useState(false);
  const [voiceCommandsActive, setVoiceCommandsActive] = useState(false);
  const [voiceResponsesActive, setVoiceResponsesActive] = useState(false);

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg p-6 max-w-6xl mx-auto space-y-6">
      {/* AI Features Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Emotion Detection */}
        <EmotionDetector 
          isActive={emotionDetectionActive}
          onToggle={setEmotionDetectionActive}
        />
        
        {/* Voice Commands */}
        <VoiceCommands 
          isActive={voiceCommandsActive}
          onToggle={setVoiceCommandsActive}
        />

        {/* Voice Responses */}
        <VoiceResponseSystem 
          isActive={voiceResponsesActive}
          onToggle={setVoiceResponsesActive}
        />
      </div>

      {/* Manual Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Emotion Controls */}
        <div>
          <h3 className="text-white font-semibold mb-3 text-lg">
            🎭 Simulate Emotion Detection
          </h3>
          <div className="space-y-2">
            <button
              onClick={() => setEmotion("happy")}
              className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${
                emotion === "happy"
                  ? "bg-green-600 text-white shadow-lg scale-105"
                  : "bg-green-800/30 text-green-300 hover:bg-green-700/50"
              }`}
            >
              😊 Set Emotion to Happy
            </button>
            <button
              onClick={() => setEmotion("sad")}
              className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${
                emotion === "sad"
                  ? "bg-blue-600 text-white shadow-lg scale-105"
                  : "bg-blue-800/30 text-blue-300 hover:bg-blue-700/50"
              }`}
            >
              😞 Set Emotion to Sad
            </button>
            <button
              onClick={() => setEmotion("neutral")}
              className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${
                emotion === "neutral"
                  ? "bg-gray-600 text-white shadow-lg scale-105"
                  : "bg-gray-800/30 text-gray-300 hover:bg-gray-700/50"
              }`}
            >
              😐 Set to Neutral
            </button>
            <button
              onClick={() => setEmotion("surprised")}
              className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${
                emotion === "surprised"
                  ? "bg-purple-600 text-white shadow-lg scale-105"
                  : "bg-purple-800/30 text-purple-300 hover:bg-purple-700/50"
              }`}
            >
              😮 Set to Surprised
            </button>
            <button
              onClick={() => setEmotion("angry")}
              className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${
                emotion === "angry"
                  ? "bg-red-600 text-white shadow-lg scale-105"
                  : "bg-red-800/30 text-red-300 hover:bg-red-700/50"
              }`}
            >
              😠 Set to Angry
            </button>
          </div>
        </div>

        {/* Movement Controls */}
        <div>
          <h3 className="text-white font-semibold mb-3 text-lg">
            🎮 Simulate Voice Commands
          </h3>
          <div className="space-y-2">
            <button
              onClick={rotateLeft}
              className="w-full px-4 py-3 rounded-lg font-medium bg-purple-800/30 text-purple-300 hover:bg-purple-700/50 transition-all"
            >
              ⟲ Turn 90° Left
            </button>
            <button
              onClick={rotateRight}
              className="w-full px-4 py-3 rounded-lg font-medium bg-purple-800/30 text-purple-300 hover:bg-purple-700/50 transition-all"
            >
              ⟳ Turn 90° Right
            </button>
            <button
              onClick={resetRotation}
              className="w-full px-4 py-3 rounded-lg font-medium bg-orange-800/30 text-orange-300 hover:bg-orange-700/50 transition-all"
            >
              🔄 Reset Orientation
            </button>
          </div>
        </div>
      </div>

      {/* Integration Info */}
      <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/30">
        <h4 className="text-blue-300 font-medium mb-2 flex items-center">
          💡 AI Integration Status
        </h4>
        <div className="text-blue-200 text-sm leading-relaxed space-y-1">
          <p>✅ <strong>Live Emotion Detection:</strong> AI-powered facial expression analysis</p>
          <p>✅ <strong>Voice Commands:</strong> Speech recognition for hands-free control</p>
          <p>✅ <strong>Voice Responses:</strong> Text-to-speech feedback from MAITRI</p>
          <p className="mt-2 text-xs text-blue-300">
            Use manual controls below when AI features are disabled or for precise testing.
          </p>
        </div>
      </div>
    </div>
  );
}
