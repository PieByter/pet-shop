import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "coral" | "gold" | "ghost" | "dark";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-moss text-cream-soft hover:bg-moss-dark shadow-[0_8px_20px_-12px_rgba(37,92,67,0.8)]",
  secondary:
    "border border-moss/20 bg-white/80 text-ink hover:border-moss/40 hover:bg-white",
  coral:
    "bg-coral text-white hover:bg-coral-dark shadow-[0_8px_20px_-12px_rgba(238,108,77,0.8)]",
  gold: "bg-gold text-ink hover:bg-[#e8b53e] shadow-[0_8px_20px_-12px_rgba(242,193,78,0.9)]",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  dark: "bg-ink text-cream-soft hover:bg-moss-dark",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[0.8rem]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[0.95rem]",
  icon: "h-10 w-10",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-all duration-200 disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={buttonClasses(variant, size, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
