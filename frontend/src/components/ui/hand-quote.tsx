import { cn } from "@/lib/cn";
import { handFont } from "@/lib/fonts-hand";
import { motion } from "@/lib/motion/attributes";

/**
 * Handwritten side quote (Covered By Your Grace), slightly rotated, with a short
 * hand-drawn line under it. It fades and turns into place, its line drawn after:
 * `reveal="scroll"` when it scrolls into view, `reveal="intro"` on load (a hero).
 */
export function HandQuote({
  lines,
  tilted = true,
  reveal = "scroll",
  className,
}: {
  lines: readonly string[];
  tilted?: boolean;
  reveal?: "scroll" | "intro";
  className?: string;
}) {
  return (
    <figure
      {...(reveal === "scroll" ? motion("quote") : {})}
      className={cn(
        // The font's variable is set here: only pages with a quote load it (lib/fonts-hand.ts).
        handFont.variable,
        "font-hand text-2xl leading-[1.08] uppercase",
        tilted && "-rotate-6",
        reveal === "intro" && "motion-intro-quote",
        className,
      )}
    >
      <blockquote>
        <p>
          {lines.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </p>
      </blockquote>
      <svg
        viewBox="0 0 60 8"
        width={44}
        height={6}
        className="mt-3"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M2 6C16 4 34 3.5 58 2" />
      </svg>
    </figure>
  );
}
