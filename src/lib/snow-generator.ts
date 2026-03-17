import type { SnowflakeParams } from "@/types/snow";

import { createRandom, randomFloat, randomInt } from "./random";

const BACKGROUND_COLORS = ["#0a0a1a", "#1a1a2e", "#16213e", "#0f3460", "#1b262c"];
const SNOW_COLORS = ["#ffffff", "#e8f4f8", "#d4e5ed", "#c9dde8", "#f0f8ff"];
const BRANCH_PROBABILITY = [1, 0.9, 0.75, 0.6, 0.45, 0.3];
const MAX_SEGMENTS = 2800;

interface Segment {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  depth: number;
}

export function generateSnowflakeParams(seed: number): SnowflakeParams {
  const rng = createRandom(seed);

  return {
    seed,
    mainRadius: randomInt(rng, 150, 300),
    subBranchLayers: randomInt(rng, 2, 5),
    branchAngle: (Math.PI / 180) * randomFloat(rng, 25, 45),
    segmentLength: randomFloat(rng, 8, 20),
    thickness: randomFloat(rng, 1, 4),
    complexity: randomFloat(rng, 0.3, 1),
    startAngle: (Math.PI / 180) * randomFloat(rng, 0, 60),
    backgroundColor: BACKGROUND_COLORS[randomInt(rng, 0, BACKGROUND_COLORS.length - 1)],
    snowColor: SNOW_COLORS[randomInt(rng, 0, SNOW_COLORS.length - 1)],
  };
}

function drawBranch(
  rng: ReturnType<typeof createRandom>,
  x: number,
  y: number,
  angle: number,
  length: number,
  depth: number,
  params: SnowflakeParams,
  segments: Segment[]
) {
  if (depth > params.subBranchLayers || length < 5 || segments.length >= MAX_SEGMENTS) {
    return;
  }

  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  const endDistance = Math.hypot(endX, endY);
  if (endDistance > params.mainRadius) {
    return;
  }

  segments.push({
    startX: x,
    startY: y,
    endX,
    endY,
    depth,
  });

  const branchChance = params.complexity * (BRANCH_PROBABILITY[depth] ?? 0.25);
  if (randomFloat(rng, 0, 1) < branchChance) {
    const leftAngle = angle - params.branchAngle * randomFloat(rng, 0.5, 1);
    const rightAngle = angle + params.branchAngle * randomFloat(rng, 0.5, 1);
    const branchLength = length * randomFloat(rng, 0.4, 0.7);

    drawBranch(rng, endX, endY, leftAngle, branchLength, depth + 1, params, segments);
    drawBranch(rng, endX, endY, rightAngle, branchLength, depth + 1, params, segments);
  }

  if (randomFloat(rng, 0, 1) > 0.3) {
    const nextLength = length * randomFloat(rng, 0.6, 0.9);
    drawBranch(rng, endX, endY, angle, nextLength, depth, params, segments);
  }
}

function collectBranchSegments(params: SnowflakeParams): Segment[] {
  const rng = createRandom(params.seed);
  const segments: Segment[] = [];
  const baseLength = Math.min(params.segmentLength * randomFloat(rng, 1.8, 2.8), params.mainRadius * 0.28);
  drawBranch(rng, 0, 0, 0, baseLength, 0, params, segments);
  return segments;
}

export function drawSnowflake(ctx: CanvasRenderingContext2D, params: SnowflakeParams, size: number): void {
  const center = size / 2;
  const segments = collectBranchSegments(params);

  ctx.save();
  ctx.fillStyle = params.backgroundColor;
  ctx.fillRect(0, 0, size, size);

  ctx.translate(center, center);
  ctx.strokeStyle = params.snowColor;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let arm = 0; arm < 6; arm += 1) {
    const armAngle = params.startAngle + (arm * Math.PI) / 3;
    const cos = Math.cos(armAngle);
    const sin = Math.sin(armAngle);

    for (const segment of segments) {
      const widthFactor = 1 - (segment.depth / (params.subBranchLayers + 2)) * 0.35;
      ctx.lineWidth = params.thickness * Math.max(0.45, widthFactor);

      const sx = segment.startX * cos - segment.startY * sin;
      const sy = segment.startX * sin + segment.startY * cos;
      const ex = segment.endX * cos - segment.endY * sin;
      const ey = segment.endX * sin + segment.endY * cos;

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function createSnowflakeImage(params: SnowflakeParams, size: number): string {
  if (typeof document === "undefined") {
    throw new Error("createSnowflakeImage must run in a browser environment");
  }

  const safeSize = Math.max(1, Math.floor(size));
  const dpr = Math.max(1, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(safeSize * dpr);
  canvas.height = Math.floor(safeSize * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to create 2D drawing context");
  }

  ctx.scale(dpr, dpr);
  drawSnowflake(ctx, params, safeSize);
  return canvas.toDataURL("image/png");
}
