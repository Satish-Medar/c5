import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useEffect, useRef } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";
import Scene from "./components/Scene";
import MaitriControls from "./components/MaitriControls";
import MaitriFallbackAvatar from "./components/MaitriFallbackAvatar";
import { WebGLErrorBoundary } from "./components/WebGLErrorBoundary";
import { detectWebGL, getWebGLErrorMessage } from "./lib/webgl-detect";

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
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [webglError, setWebglError] = useState<string>("");
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [canvasInitialized, setCanvasInitialized] = useState<boolean>(false);
  const contextLostCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const checkWebGL = () => {
      const supported = detectWebGL();
      setWebglSupported(supported);
      
      if (!supported) {
        setWebglError(getWebGLErrorMessage());
        console.warn("WebGL not supported, using fallback avatar");
      } else {
        console.log("WebGL supported, using 3D avatar");
      }
    };

    checkWebGL();
  }, []);

  const handleWebGLError = (error: Error) => {
    console.error("WebGL Error Boundary caught error:", error);
    setWebglSupported(false);
    setWebglError(`WebGL initialization failed: ${error.message}`);
  };

  const handleCanvasCreated = (state: any) => {
    console.log("Three.js Canvas created successfully");
    setCanvasInitialized(true);
    
    const canvas = state.gl.domElement;
    
    // Clean up previous listeners if any
    if (contextLostCleanupRef.current) {
      contextLostCleanupRef.current();
    }
    
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      console.warn("WebGL context lost, switching to fallback");
      setContextLost(true);
      setWebglError("WebGL context was lost - using compatibility mode");
    };

    const handleContextRestored = () => {
      console.log("WebGL context restored, switching back to 3D");
      setContextLost(false);
      setWebglError("");
    };
    
    const handleContextCreationError = (event: Event) => {
      console.error("WebGL context creation error:", event);
      setWebglSupported(false);
      setWebglError("Failed to create WebGL context");
    };

    // Add all WebGL event listeners
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    canvas.addEventListener('webglcontextcreationerror', handleContextCreationError);

    // Store cleanup function
    contextLostCleanupRef.current = () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      canvas.removeEventListener('webglcontextcreationerror', handleContextCreationError);
    };
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (contextLostCleanupRef.current) {
        contextLostCleanupRef.current();
      }
    };
  }, []);

  // Show loading while checking WebGL support
  if (webglSupported === null) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Initializing MAITRI...</p>
        </div>
      </div>
    );
  }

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
          {(!webglSupported || contextLost) && (
            <div className="mt-2 p-2 bg-yellow-900/50 rounded-lg text-yellow-200 text-sm">
              {contextLost ? "WebGL context lost - " : ""}Running in compatibility mode • {webglError}
            </div>
          )}
        </div>
      </div>

      {/* Main Scene - 3D or Fallback */}
      <KeyboardControls map={controls}>
        <div className="relative w-full h-full">
          {webglSupported ? (
            <WebGLErrorBoundary onWebGLError={handleWebGLError}>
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
                  powerPreference: "high-performance",
                  failIfMajorPerformanceCaveat: false
                }}
                dpr={[1, Math.min(1.5, typeof window !== 'undefined' ? window.devicePixelRatio : 1)]}
                className="w-full h-full"
                onCreated={handleCanvasCreated}
              >
                <color attach="background" args={["#0f0f23"]} />
                
                <Suspense fallback={null}>
                  <Scene />
                </Suspense>
              </Canvas>
            </WebGLErrorBoundary>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-900/20 to-purple-900/20">
              <MaitriFallbackAvatar />
            </div>
          )}
          
          {/* Context Lost Overlay - shows fallback while keeping Canvas mounted */}
          {contextLost && webglSupported && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20 z-10">
              <MaitriFallbackAvatar />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/60 text-white p-4 rounded-lg text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mx-auto mb-2"></div>
                <p className="text-sm">WebGL context lost - waiting for restoration...</p>
              </div>
            </div>
          )}
        </div>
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
        <div className="mt-2 pt-2 border-t border-white/20">
          <p className="text-xs text-gray-400">
            Mode: {webglSupported && !contextLost ? "3D Rendering" : contextLost ? "Context Recovery" : "Compatibility"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
