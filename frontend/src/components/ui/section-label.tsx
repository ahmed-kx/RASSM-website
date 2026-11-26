import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { motion } from "@/lib/motion/attributes";

/** Small uppercase eyebrow with wide letter-spacing, e.g. "LA COLLECTION". */
export function SectionLabel({
  as: Tag = "p",
  id,
  children,
  className,
  reveal = false,
}: {
  as?: "p" | "h2" | "span";
  id?: string;
  children: ReactNode;
  className?: string;
  /** Revealed when it scrolls into view (public site sections). */
  reveal?: boolean;
}) {
  return (
    <Tag
      id={id}
      {...(reveal ? motion("lines") : {})}
      className={cn("text-[11px] font-semibold tracking-wide-label uppercase", className)}
    >
      {children}
    </Tag>
  );
}
