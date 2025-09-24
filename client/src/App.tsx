import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import Scene from "./components/Scene";
import MaitriControls from "./components/MaitriControls";

// Define control keys for the MAITRI avatar
const controls = [
  { name: "turnLeft", keys: ["KeyA", "ArrowLeft"] },
  { name: "turnRight", keys: ["KeyD", "ArrowRight"] },
  { name: "reset", keys: ["KeyR"] },
  { name: "happy", keys: ["KeyH"] },
  { name: "sad", keys: ["KeyS"] },
  { name: "neutral", keys: ["KeyN"] },
];

function App() {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-2">
            MAITRI AI Companion 🤖
          </h1>
          <p className="text-gray-300 text-lg">
            Interactive AI Avatar with Emotion Recognition & Voice Commands
          </p>
        </div>
      </div>

      {/* Main 3D Scene */}
      <KeyboardControls map={controls}>
        <Canvas
          shadows
          camera={{
            position: [0, 0, 5],
            fov: 75,
            near: 0.1,
            far: 1000
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance"
          }}
          className="w-full h-full"
        >
          <color attach="background" args={["#0f0f23"]} />
          
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </KeyboardControls>

      {/* Controls Panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-6">
        <MaitriControls />
      </div>

      {/* Instructions */}
      <div className="absolute top-20 right-6 z-10 bg-black/30 backdrop-blur-sm rounded-lg p-4 text-white text-sm max-w-xs">
        <h3 className="font-semibold mb-2">Controls:</h3>
        <ul className="space-y-1 text-xs">
          <li>• A/← Turn Left</li>
          <li>• D/→ Turn Right</li>
          <li>• R Reset Position</li>
          <li>• H Happy Expression</li>
          <li>• S Sad Expression</li>
          <li>• N Neutral Expression</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
