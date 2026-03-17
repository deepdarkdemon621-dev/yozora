"use client";

import { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

import { cn } from "@/lib/cn";

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children?: ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-gradient-to-r from-cyan-200 via-white to-sky-200 text-slate-950 shadow-[0_18px_40px_-20px_rgba(125,211,252,0.75)] hover:from-white hover:to-cyan-100",
  secondary:
    "bg-white/88 text-slate-900 ring-1 ring-white/35 shadow-[0_16px_36px_-22px_rgba(255,255,255,0.55)] hover:bg-white",
  ghost: "bg-white/[0.04] text-white ring-1 ring-white/12 hover:bg-white/[0.08]",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type="button"
      whileHover={isDisabled ? undefined : { scale: 1.02, y: -1 }}
      whileTap={isDisabled ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 420, damping: 26, mass: 0.35 }}
      disabled={isDisabled}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 rounded-full font-medium tracking-[0.02em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-100/70 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-60",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <>
          <motion.span
            className="size-4 rounded-full border-2 border-current border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
          />
          <span>处理中...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
