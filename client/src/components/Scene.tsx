import { useEffect } from "react";
import { useKeyboardControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import MaitriAvatar from "./MaitriAvatar";
import { useMaitri } from "../lib/stores/useMaitri";

export default function Scene() {
  const [subscribe, getKeys] = useKeyboardControls();
  const { rotateLeft, rotateRight, resetRotation, setEmotion } = useMaitri();

  // Subscribe to keyboard events
  useEffect(() => {
    const unsubscribeTurnLeft = subscribe(
      (state) => state.turnLeft,
      (pressed) => {
        if (pressed) {
          console.log("Turn left pressed");
          rotateLeft();
        }
      }
    );

    const unsubscribeTurnRight = subscribe(
      (state) => state.turnRight,
      (pressed) => {
        if (pressed) {
          console.log("Turn right pressed");
          rotateRight();
        }
      }
    );

    const unsubscribeReset = subscribe(
      (state) => state.reset,
      (pressed) => {
        if (pressed) {
          console.log("Reset pressed");
          resetRotation();
        }
      }
    );

    const unsubscribeHappy = subscribe(
      (state) => state.happy,
      (pressed) => {
        if (pressed) {
          console.log("Happy pressed");
          setEmotion("happy");
        }
      }
    );

    const unsubscribeSad = subscribe(
      (state) => state.sad,
      (pressed) => {
        if (pressed) {
          console.log("Sad pressed");
          setEmotion("sad");
        }
      }
    );

    const unsubscribeNeutral = subscribe(
      (state) => state.neutral,
      (pressed) => {
        if (pressed) {
          console.log("Neutral pressed");
          setEmotion("neutral");
        }
      }
    );

    return () => {
      unsubscribeTurnLeft();
      unsubscribeTurnRight();
      unsubscribeReset();
      unsubscribeHappy();
      unsubscribeSad();
      unsubscribeNeutral();
    };
  }, [subscribe, rotateLeft, rotateRight, resetRotation, setEmotion]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-5, 5, 5]} intensity={0.5} />

      {/* Avatar */}
      <MaitriAvatar />

      {/* Environment */}
      <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
    </>
  );
}
