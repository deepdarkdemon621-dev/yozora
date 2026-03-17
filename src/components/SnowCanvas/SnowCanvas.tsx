"use client";

import { forwardRef, useCallback, useEffect, useRef } from "react";

import { drawSnowflake } from "@/lib/snow-generator";
import type { SnowflakeParams } from "@/types/snow";

export interface SnowCanvasProps {
  params: SnowflakeParams;
  size?: number;
  className?: string;
  fluid?: boolean;
  onComplete?: () => void;
  onRender?: (dataUrl: string) => void;
}

export const SnowCanvas = forwardRef<HTMLCanvasElement, SnowCanvasProps>(function SnowCanvas(
  { params, size = 640, className, fluid = false, onComplete, onRender },
  forwardedRef,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const setCanvasRef = useCallback(
    (node: HTMLCanvasElement | null) => {
      canvasRef.current = node;

      if (typeof forwardedRef === "function") {
        forwardedRef(node);
        return;
      }

      if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const safeSize = Math.max(1, Math.floor(size));
    const dpr = Math.max(1, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);

    canvas.width = Math.floor(safeSize * dpr);
    canvas.height = Math.floor(safeSize * dpr);
    canvas.style.width = fluid ? "100%" : `${safeSize}px`;
    canvas.style.height = fluid ? "100%" : `${safeSize}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSnowflake(ctx, params, safeSize);
    onRender?.(canvas.toDataURL("image/png"));
    onComplete?.();
  }, [fluid, onComplete, onRender, params, size]);

  return <canvas ref={setCanvasRef} className={className} />;
});
