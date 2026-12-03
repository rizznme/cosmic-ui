import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { twMerge } from "tailwind-merge";

function Card({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={twMerge([
        "relative w-full px-[var(--card-padding-x,1.75rem)] py-[var(--card-padding-y,1.5rem)] [&>svg]:drop-shadow-[0_0_var(--card-glow-size,20px)_var(--card-glow-color,color-mix(in_oklab,var(--color-primary)_25%,transparent))]",
        "[--color-frame-1-stroke:var(--card-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_60%,transparent))]",
        "[--color-frame-1-fill:var(--card-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        "[--color-frame-2-stroke:var(--card-frame-2-stroke,var(--color-primary))]",
        "[--color-frame-2-fill:var(--card-frame-2-fill,color-mix(in_oklab,var(--color-primary)_50%,transparent))]",
        className,
      ])}
      {...props}
    >
      <Frame
        paths={presetFrames["card"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","20","1"],["L","100% - 1","1"],["L","100% - 1","100% - 20"],["L","100% - 20","100% - 1"],["L","1","100% - 1"],["L","1","20"],["L","20","1"]]},{"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","28","1"],["L","76","1"],["L","72","5"],["L","32","5"],["L","28","1"]]}]'
        )}
      />
      {/* Above the frame, so what is in it can be clicked and selected. */}
      <div className="relative">{children}</div>
    </div>
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={twMerge([
        "relative flex items-center font-bold text-[length:var(--card-title-text-size,inherit)] leading-[var(--card-title-line-height,inherit)] text-[color:var(--card-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--card-title-glow-color,var(--color-primary)),0_3px_2px_var(--card-title-glow-color,var(--color-primary)),0_4px_8px_var(--card-title-glow-color,var(--color-primary))]",
        className,
      ])}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={twMerge([
        "relative pt-[var(--card-description-gap,0.5rem)] opacity-80 text-[length:var(--card-description-text-size,inherit)] leading-[var(--card-description-line-height,inherit)] text-[color:var(--card-description-text-color,inherit)]",
        className,
      ])}
      {...props}
    />
  );
}

export { Card, CardTitle, CardDescription };
