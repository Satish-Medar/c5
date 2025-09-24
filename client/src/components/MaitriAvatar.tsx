import { useRef, useEffect, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";
import * as THREE from "three";
import { useMaitri } from "../lib/stores/useMaitri";

export default function MaitriAvatar() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { rotation, emotion } = useMaitri();
  const [currentTexture, setCurrentTexture] = useState<THREE.Texture | null>(null);

  // Load textures for different emotions
  const neutralTexture = useLoader(TextureLoader, "/avatars/maitri_neutral.png");
  const happyTexture = useLoader(TextureLoader, "/avatars/maitri_happy.png");
  const sadTexture = useLoader(TextureLoader, "/avatars/maitri_sad.png");

  // Update texture based on emotion
  useEffect(() => {
    switch (emotion) {
      case "happy":
        setCurrentTexture(happyTexture);
        break;
      case "sad":
        setCurrentTexture(sadTexture);
        break;
      case "neutral":
      default:
        setCurrentTexture(neutralTexture);
        break;
    }
  }, [emotion, neutralTexture, happyTexture, sadTexture]);

  // Animate rotation
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Smooth rotation interpolation
      const targetRotation = (rotation * Math.PI) / 180;
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        targetRotation,
        delta * 5
      );

      // Gentle floating animation
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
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
      <mesh position={[0, -1.8, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.8, 1.5, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Arms */}
      <mesh position={[-1.2, -1.2, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 1, 8]} />
        <meshStandardMaterial color="#4a5568" metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh position={[1.2, -1.2, 0]} castShadow>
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
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[1.2, 1.3, 32]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
