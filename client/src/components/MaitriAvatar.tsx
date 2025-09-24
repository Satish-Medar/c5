import { useRef, useEffect, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";
import * as THREE from "three";
import { useMaitri } from "../lib/stores/useMaitri";

interface AnimationState {
  blinkTimer: number;
  breatheTimer: number;
  idleTimer: number;
  emotionTransition: number;
  isBlinking: boolean;
  lastEmotion: string;
  scale: number;
  bounce: number;
}

export default function MaitriAvatar() {
  const meshRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  
  const { rotation, emotion } = useMaitri();
  const [currentTexture, setCurrentTexture] = useState<THREE.Texture | null>(null);
  const [animState, setAnimState] = useState<AnimationState>({
    blinkTimer: 0,
    breatheTimer: 0,
    idleTimer: 0,
    emotionTransition: 0,
    isBlinking: false,
    lastEmotion: 'neutral',
    scale: 1,
    bounce: 0
  });

  // Load textures for different emotions
  const neutralTexture = useLoader(TextureLoader, "/avatars/maitri_neutral.png");
  const happyTexture = useLoader(TextureLoader, "/avatars/maitri_happy.png");
  const sadTexture = useLoader(TextureLoader, "/avatars/maitri_sad.png");
  const surprisedTexture = useLoader(TextureLoader, "/avatars/maitri_surprised.png");
  const angryTexture = useLoader(TextureLoader, "/avatars/maitri_angry.png");

  // Update texture based on emotion
  useEffect(() => {
    switch (emotion) {
      case "happy":
        setCurrentTexture(happyTexture);
        break;
      case "sad":
        setCurrentTexture(sadTexture);
        break;
      case "surprised":
        setCurrentTexture(surprisedTexture);
        break;
      case "angry":
        setCurrentTexture(angryTexture);
        break;
      case "neutral":
      default:
        setCurrentTexture(neutralTexture);
        break;
    }
  }, [emotion, neutralTexture, happyTexture, sadTexture, surprisedTexture, angryTexture]);

  // Advanced animation system
  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    
    // Update animation timers
    setAnimState(prev => ({
      ...prev,
      blinkTimer: prev.blinkTimer + delta,
      breatheTimer: prev.breatheTimer + delta,
      idleTimer: prev.idleTimer + delta,
      emotionTransition: emotion !== prev.lastEmotion ? 0 : Math.min(prev.emotionTransition + delta * 3, 1)
    }));

    if (meshRef.current) {
      // Smooth rotation interpolation with easing
      const targetRotation = (rotation * Math.PI) / 180;
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        targetRotation,
        delta * 6
      );

      // Enhanced floating animation with breathing
      const breathe = Math.sin(time * 1.5) * 0.05;
      const float = Math.sin(time * 1.2) * 0.08;
      meshRef.current.position.y = float + breathe;

      // Emotion-based scale animation
      const emotionScale = emotion === 'happy' ? 1.05 : emotion === 'sad' ? 0.95 : 1.0;
      const currentScale = THREE.MathUtils.lerp(
        meshRef.current.scale.x,
        emotionScale,
        delta * 4
      );
      meshRef.current.scale.setScalar(currentScale);

      // Subtle head tilt based on emotion
      const emotionTilt = emotion === 'happy' ? 0.1 : emotion === 'sad' ? -0.1 : 0;
      meshRef.current.rotation.z = THREE.MathUtils.lerp(
        meshRef.current.rotation.z,
        emotionTilt,
        delta * 3
      );
    }

    // Body breathing animation
    if (bodyRef.current) {
      const breathScale = 1 + Math.sin(time * 1.5) * 0.02;
      bodyRef.current.scale.y = breathScale;
    }

    // Glowing ring pulsing
    if (ringRef.current) {
      const emotionPulse = emotion === 'happy' ? 2.0 : emotion === 'sad' ? 0.8 : 1.2;
      const pulse = Math.sin(time * emotionPulse) * 0.15 + 0.3;
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;

      // Ring rotation
      ringRef.current.rotation.z += delta * 0.5;
    }

    // Arm micro-movements
    if (leftArmRef.current && rightArmRef.current) {
      const armMovement = Math.sin(time * 0.8) * 0.1;
      leftArmRef.current.rotation.z = -armMovement;
      rightArmRef.current.rotation.z = armMovement;
    }

    // Blinking simulation (texture opacity changes)
    if (animState.blinkTimer > 2 + Math.random() * 3) {
      setAnimState(prev => ({ ...prev, blinkTimer: 0, isBlinking: true }));
      
      // Quick blink effect by briefly scaling down head
      if (meshRef.current) {
        setTimeout(() => {
          setAnimState(prev => ({ ...prev, isBlinking: false }));
        }, 150);
      }
    }

    // Emotion change bounce effect
    if (emotion !== animState.lastEmotion) {
      setAnimState(prev => ({ ...prev, lastEmotion: emotion, bounce: 1 }));
    }

    if (animState.bounce > 0) {
      const bounceScale = 1 + (animState.bounce * 0.2 * Math.sin(time * 10));
      if (meshRef.current) {
        meshRef.current.scale.multiplyScalar(bounceScale);
      }
      setAnimState(prev => ({ ...prev, bounce: Math.max(0, prev.bounce - delta * 3) }));
    }
  });

  return (
    <group>
      {/* Main avatar body */}
      <mesh ref={meshRef} position={[0, 0, 0]} castShadow>
        {/* Head */}
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          map={currentTexture}
          color="#e0e0ff"
          metalness={0.1}
          roughness={0.3}
        />
      </mesh>

      {/* Body */}
      <mesh ref={bodyRef} position={[0, -1.8, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.8, 1.5, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-1.2, -1.2, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 1, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh ref={rightArmRef} position={[1.2, -1.2, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 1, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Legs */}
      <mesh position={[-0.4, -3, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 1.5, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh position={[0.4, -3, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 1.5, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Glowing ring around head */}
      <mesh ref={ringRef} position={[0, 0, 0]}>
        <ringGeometry args={[1.2, 1.3, 32]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
      </mesh>

      {/* Emotion particles */}
      {emotion === 'happy' && (
        <group>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh
              key={i}
              position={[
                Math.cos((i / 6) * Math.PI * 2) * 2,
                Math.sin((i / 6) * Math.PI * 2) * 0.5 + 1,
                Math.sin((i / 6) * Math.PI * 2) * 0.5
              ]}
            >
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshBasicMaterial color="#ffd700" transparent opacity={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {emotion === 'sad' && (
        <group>
          {Array.from({ length: 3 }, (_, i) => (
            <mesh
              key={i}
              position={[
                (i - 1) * 0.3,
                -0.8 - i * 0.1,
                0.8
              ]}
            >
              <sphereGeometry args={[0.03, 6, 6]} />
              <meshBasicMaterial color="#87ceeb" transparent opacity={0.6} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
