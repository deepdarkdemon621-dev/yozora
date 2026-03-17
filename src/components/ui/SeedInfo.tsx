"use client";

import dayjs from "dayjs";
import { motion } from "framer-motion";

import { cn } from "@/lib/cn";

export interface SeedInfoProps {
  seed: number | string;
  generatedAt: Date | string | number;
  className?: string;
}

export function SeedInfo({ seed, generatedAt, className }: SeedInfoProps) {
  const time = dayjs(generatedAt);
  const formattedTime = time.isValid() ? time.format("YYYY-MM-DD HH:mm:ss") : "--";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: "easeOut" }}
      className={cn(
        "rounded-[1.4rem] border p-4 shadow-[0_12px_36px_-24px_rgba(15,23,42,0.45)] backdrop-blur-sm",
        className,
      )}
    >
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <div className="rounded-2xl bg-slate-50/85 px-3 py-3">
          <p className="text-[11px] tracking-[0.18em] text-slate-500">SEED</p>
          <p className="mt-1 truncate text-base font-semibold text-slate-800">{seed}</p>
        </div>

        <div className="rounded-2xl bg-slate-50/85 px-3 py-3">
          <p className="text-[11px] tracking-[0.18em] text-slate-500">生成时间</p>
          <p className="mt-1 text-sm font-medium text-slate-700">{formattedTime}</p>
        </div>
      </div>
    </motion.div>
  );
}
