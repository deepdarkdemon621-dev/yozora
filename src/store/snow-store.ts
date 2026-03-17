import { create } from "zustand";

import type { SnowState } from "@/types/snow";

export const useSnowStore = create<SnowState>((set) => ({
  seed: null,
  params: null,
  isGenerating: false,
  phase: "idle",
  progress: 0,
  imageDataUrl: null,
  setSeed: (seed) => set({ seed }),
  setParams: (params) => set({ params }),
  setPhase: (phase) => set({ phase }),
  setProgress: (progress) => set({ progress }),
  setImageDataUrl: (imageDataUrl) => set({ imageDataUrl }),
  startGenerating: () => set({ isGenerating: true, phase: "initializing", progress: 0 }),
  finishGenerating: () => set({ isGenerating: false, phase: "complete", progress: 100 }),
  reset: () =>
    set({
      seed: null,
      params: null,
      isGenerating: false,
      phase: "idle",
      progress: 0,
      imageDataUrl: null,
    }),
}));
