import { useMaitri } from "../lib/stores/useMaitri";

export default function MaitriControls() {
  const { emotion, rotateLeft, rotateRight, resetRotation, setEmotion } = useMaitri();

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-lg p-6 max-w-4xl mx-auto">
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
      <div className="mt-6 p-4 bg-blue-900/20 rounded-lg border border-blue-500/30">
        <h4 className="text-blue-300 font-medium mb-2 flex items-center">
          💡 How to Integrate with AI Models
        </h4>
        <p className="text-blue-200 text-sm leading-relaxed">
          To connect this UI to your backend AI: Update emotion state when your emotion detection model returns results,
          and update rotation when speech recognition detects voice commands like "turn left" or "turn right".
          Use the useMaitri store to manage state changes from your AI models.
        </p>
      </div>
    </div>
  );
}
