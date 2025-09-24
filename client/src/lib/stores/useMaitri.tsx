import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type Emotion = "neutral" | "happy" | "sad" | "surprised" | "angry";

interface MaitriState {
  emotion: Emotion;
  rotation: number; // in degrees
  
  // Actions
  setEmotion: (emotion: Emotion) => void;
  rotateLeft: () => void;
  rotateRight: () => void;
  resetRotation: () => void;
}

export const useMaitri = create<MaitriState>()(
  subscribeWithSelector((set, get) => ({
    emotion: "neutral",
    rotation: 0,
    
    setEmotion: (emotion) => {
      console.log(`Setting emotion to: ${emotion}`);
      set({ emotion });
    },
    
    rotateLeft: () => {
      const currentRotation = get().rotation;
      const newRotation = currentRotation - 90;
      console.log(`Rotating left: ${currentRotation}° -> ${newRotation}°`);
      set({ rotation: newRotation });
    },
    
    rotateRight: () => {
      const currentRotation = get().rotation;
      const newRotation = currentRotation + 90;
      console.log(`Rotating right: ${currentRotation}° -> ${newRotation}°`);
      set({ rotation: newRotation });
    },
    
    resetRotation: () => {
      console.log("Resetting rotation to 0°");
      set({ rotation: 0 });
    }
  }))
);
