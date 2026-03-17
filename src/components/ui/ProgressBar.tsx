"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/cn";

export type ProgressStage = "initializing" | "generating" | "rendering" | "complete";

export interface ProgressBarProps {
  progress: number;
  stage: ProgressStage;
  className?: string;
}

const STAGE_TEXT: Record<ProgressStage, string> = {
  initializing: "准备中",
  generating: "结构推导中",
  rendering: "图像渲染中",
  complete: "生成完成",
};

function clampProgress(value: number) {
  return Math.min(100, Math.max(0, value));
}

export function ProgressBar({ progress, stage, className }: ProgressBarProps) {
  const safeProgress = clampProgress(progress);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn(
        "rounded-[1.4rem] border p-4 shadow-[0_20px_40px_-28px_rgba(15,23,42,0.55)] backdrop-blur-xl",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between text-sm">
        <motion.span
          key={stage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="font-medium text-slate-800"
        >
          {STAGE_TEXT[stage]}
        </motion.span>
        <span className="font-semibold text-slate-500">{Math.round(safeProgress)}%</span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200/70">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400"
          animate={{ width: `${safeProgress}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  );
}
