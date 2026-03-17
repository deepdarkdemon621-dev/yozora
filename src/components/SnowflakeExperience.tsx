"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dayjs from "dayjs";
import { AnimatePresence, motion } from "framer-motion";

import { SnowCanvas } from "@/components/SnowCanvas";
import { Button, ProgressBar, SeedInfo, type ProgressStage } from "@/components/ui";
import { downloadSnowflake } from "@/lib/download";
import { generateSeed } from "@/lib/seed";
import { generateShareUrl, isExpired, parseShareUrl } from "@/lib/share";
import { generateSnowflakeParams } from "@/lib/snow-generator";
import { useSnowStore } from "@/store/snow-store";
import type { GenerationPhase } from "@/types/snow";

const PHASE_STEPS: Array<{
  phase: Exclude<GenerationPhase, "idle" | "complete">;
  progress: number;
  delay: number;
}> = [
  { phase: "initializing", progress: 22, delay: 320 },
  { phase: "generating", progress: 58, delay: 420 },
  { phase: "rendering", progress: 84, delay: 520 },
];

const PHASE_LABELS: Record<Exclude<GenerationPhase, "idle" | "complete">, string> = {
  initializing: "正在采集此刻的时间纹理...",
  generating: "正在推导雪花的几何参数...",
  rendering: "正在雕刻属于这一刻的晶体...",
};

export interface SnowflakeExperienceProps {
  sharedMode?: boolean;
}

export function SnowflakeExperience({ sharedMode = false }: SnowflakeExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeoutIdsRef = useRef<number[]>([]);
  const waitResolversRef = useRef<Array<() => void>>([]);
  const sequenceRef = useRef(0);

  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [expiredSeed, setExpiredSeed] = useState<number | null>(null);

  const {
    seed,
    params,
    phase,
    progress,
    imageDataUrl,
    isGenerating,
    setSeed,
    setParams,
    setPhase,
    setProgress,
    setImageDataUrl,
    startGenerating,
    finishGenerating,
    reset,
  } = useSnowStore();

  const clearTimers = useCallback(() => {
    for (const id of timeoutIdsRef.current) {
      window.clearTimeout(id);
    }

    for (const resolve of waitResolversRef.current) {
      resolve();
    }

    timeoutIdsRef.current = [];
    waitResolversRef.current = [];
  }, []);

  const wait = useCallback(
    (delay: number) =>
      new Promise<void>((resolve) => {
        waitResolversRef.current.push(resolve);

        const id = window.setTimeout(() => {
          timeoutIdsRef.current = timeoutIdsRef.current.filter((timerId) => timerId !== id);
          waitResolversRef.current = waitResolversRef.current.filter((callback) => callback !== resolve);
          resolve();
        }, delay);

        timeoutIdsRef.current.push(id);
      }),
    [],
  );

  const resetExperience = useCallback(() => {
    sequenceRef.current += 1;
    clearTimers();
    reset();
    setShareStatus(null);
    setExpiredSeed(null);
  }, [clearTimers, reset]);

  const runGeneration = useCallback(
    async (seedValue?: number) => {
      const currentSeed = seedValue ?? generateSeed();
      const currentSequence = sequenceRef.current + 1;

      sequenceRef.current = currentSequence;
      clearTimers();
      setExpiredSeed(null);
      setShareStatus(null);
      startGenerating();
      setSeed(currentSeed);
      setParams(null);
      setImageDataUrl(null);

      const nextParams = generateSnowflakeParams(currentSeed);

      for (const step of PHASE_STEPS) {
        if (sequenceRef.current !== currentSequence) {
          return;
        }

        setPhase(step.phase);
        setProgress(step.progress);

        if (step.phase === "rendering") {
          setParams(nextParams);
        }

        await wait(step.delay);
      }

      if (sequenceRef.current !== currentSequence) {
        return;
      }

      finishGenerating();
    },
    [clearTimers, finishGenerating, setImageDataUrl, setParams, setPhase, setProgress, setSeed, startGenerating, wait],
  );

  useEffect(() => {
    const shareData = parseShareUrl(window.location.href);
    if (!shareData) {
      return;
    }

    if (isExpired(shareData.expireAt)) {
      const timeoutId = window.setTimeout(() => {
        setExpiredSeed(shareData.seed);
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }

    const timeoutId = window.setTimeout(() => {
      void runGeneration(shareData.seed);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [runGeneration]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleShare = useCallback(async () => {
    const shareUrl = seed === null ? "" : new URL(generateShareUrl(seed), window.location.origin).toString();

    if (!shareUrl) {
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareStatus("分享链接已复制，可以发给朋友了。");
        return;
      }

      setShareStatus("当前环境不支持自动复制，请手动复制下方链接。");
    } catch {
      setShareStatus("复制失败，请手动复制下方链接。");
    }
  }, [seed]);

  const handleDownload = useCallback(() => {
    if (!canvasRef.current) {
      return;
    }

    downloadSnowflake(canvasRef.current, `snowflake-${dayjs(seed ?? Date.now()).format("YYYYMMDD-HHmmss")}.png`);
  }, [seed]);

  const progressStage: ProgressStage | null =
    phase === "initializing" || phase === "generating" || phase === "rendering" ? phase : null;
  const formattedSeed = useMemo(() => (seed === null ? null : String(seed)), [seed]);
  const generatedAt = useMemo(() => (seed === null ? null : seed), [seed]);
  const shareUrl = useMemo(
    () => (phase === "complete" && seed !== null ? new URL(generateShareUrl(seed), window.location.origin).toString() : ""),
    [phase, seed],
  );

  if (expiredSeed !== null) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl rounded-[2rem] border border-white/12 bg-white/8 p-8 text-center shadow-[0_30px_90px_-40px_rgba(15,23,42,0.85)] backdrop-blur-2xl">
          <p className="font-display text-5xl text-white/90">Snowflake</p>
          <p className="mt-4 text-lg text-white">这朵雪花的分享链接已经过期。</p>
          <p className="mt-3 text-sm text-slate-300">seed: {expiredSeed}</p>
          <p className="mt-6 text-sm text-slate-400">你可以立即生成一朵新的雪花，把这一刻重新冻结下来。</p>
          <div className="mt-8 flex justify-center">
            <Button variant="secondary" onClick={() => void runGeneration()}>
              生成新的雪花
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 md:px-8 md:py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),_transparent_36%),radial-gradient(circle_at_bottom,_rgba(56,189,248,0.12),_transparent_32%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center justify-center">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid w-full gap-8 rounded-[2rem] border border-white/12 bg-white/8 p-5 shadow-[0_30px_100px_-45px_rgba(15,23,42,0.95)] backdrop-blur-2xl lg:grid-cols-[0.9fr_1.1fr] lg:p-8"
        >
          <div className="flex flex-col justify-between gap-6">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-cyan-100/70">Frozen Moment</p>
              <h1 className="mt-4 font-display text-5xl leading-none text-white md:text-6xl">
                把这一毫秒，
                <span className="block text-cyan-100/90">凝成一朵雪花。</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-200/78 md:text-base">
                每次生成都以当前时间为种子，推导出独一无二的六角晶体结构。它不是随机贴图，而是一朵可复现、可保存、可分享的程序雪花。
              </p>
            </div>

            <div className="space-y-4 rounded-[1.5rem] border border-white/10 bg-slate-950/25 p-5">
              {progressStage ? (
                <>
                  <ProgressBar progress={progress} stage={progressStage} className="border-white/10 bg-white/80" />
                  <p className="text-sm text-slate-300">{PHASE_LABELS[progressStage]}</p>
                </>
              ) : phase === "complete" && formattedSeed && generatedAt !== null ? (
                <SeedInfo seed={formattedSeed} generatedAt={generatedAt} className="border-white/10 bg-white/90" />
              ) : (
                <div className="rounded-[1.25rem] border border-dashed border-white/16 px-4 py-5 text-sm leading-7 text-slate-300">
                  点击开始生成后，系统会用当前时间的毫秒值生成唯一 seed，并在几百毫秒内完成雪花参数推导与绘制。
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" onClick={() => void runGeneration()} loading={isGenerating} className="sm:flex-1">
                  {sharedMode ? "生成新的雪花" : "开始生成"}
                </Button>
                <Button variant="ghost" size="lg" onClick={resetExperience} className="sm:flex-1">
                  重置
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/12 bg-slate-950/35 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div className="absolute inset-x-10 top-0 h-28 rounded-full bg-cyan-200/14 blur-3xl" />
              <div className="relative mx-auto aspect-square w-full max-w-[440px]">
                <AnimatePresence mode="wait">
                  {params ? (
                    <motion.div
                      key={params.seed}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="size-full"
                    >
                      <SnowCanvas
                        ref={canvasRef}
                        params={params}
                        size={720}
                        fluid
                        onRender={setImageDataUrl}
                        className="size-full rounded-[1.5rem] shadow-[0_24px_60px_-30px_rgba(15,23,42,0.95)]"
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex size-full items-center justify-center rounded-[1.5rem] border border-dashed border-white/14 bg-white/[0.03] text-center text-sm leading-7 text-slate-300"
                    >
                      <div>
                        <p className="font-display text-4xl text-white/90">Snowflake</p>
                        <p className="mt-3 max-w-xs">生成后会在这里出现一朵只属于这一刻的雪花。</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/25 p-5">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button variant="secondary" onClick={handleDownload} disabled={!imageDataUrl} className="sm:flex-1">
                  保存 PNG
                </Button>
                <Button variant="ghost" onClick={() => void handleShare()} disabled={!shareUrl} className="sm:flex-1">
                  复制分享链接
                </Button>
              </div>

              <div className="mt-4 rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Share URL</p>
                <p className="mt-2 break-all text-sm leading-6 text-slate-200">{shareUrl || "生成完成后会在这里生成可复制的分享链接。"}</p>
              </div>

              {shareStatus ? <p className="mt-3 text-sm text-cyan-100/85">{shareStatus}</p> : null}
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
