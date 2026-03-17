export interface SnowflakeParams {
  seed: number;
  mainRadius: number;
  subBranchLayers: number;
  branchAngle: number;
  segmentLength: number;
  thickness: number;
  complexity: number;
  startAngle: number;
  backgroundColor: string;
  snowColor: string;
}

export type GenerationPhase = "idle" | "initializing" | "generating" | "rendering" | "complete";

export interface ShareData {
  seed: number;
  expireAt: number;
}

export interface SnowState {
  seed: number | null;
  params: SnowflakeParams | null;
  isGenerating: boolean;
  phase: GenerationPhase;
  progress: number;
  imageDataUrl: string | null;
  setSeed: (seed: number) => void;
  setParams: (params: SnowflakeParams | null) => void;
  setPhase: (phase: GenerationPhase) => void;
  setProgress: (progress: number) => void;
  setImageDataUrl: (url: string | null) => void;
  startGenerating: () => void;
  finishGenerating: () => void;
  reset: () => void;
}
