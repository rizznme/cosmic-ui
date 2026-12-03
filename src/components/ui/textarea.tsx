import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { twMerge } from "tailwind-merge";

function Textarea({
  className,
  children,
  variant = "lifted",
  ...props
}: React.ComponentProps<"textarea"> & {
  variant?: "flat" | "lifted" | "simple";
}) {
  return (
    <div
      data-slot="textarea"
      className={twMerge([
        "relative -mb-[3px]",
        "[--color-frame-1-stroke:var(--textarea-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_70%,transparent))]",
        "[--color-frame-1-fill:var(--textarea-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
      ])}
    >
      <div className="absolute inset-0 [&>svg]:drop-shadow-[0_0px_var(--textarea-glow-size,20px)_var(--textarea-glow-color,var(--color-primary))]">
        <Frame
          paths={presetFrames["textarea"] ?? parsePaths(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","17","0"],["L","100% - 7","0"],["L","100% + 0","0% + 9.5"],["L","100% - 18","100% - 1"],["L","4","100% - 1"],["L","0","100% - 10"],["L","17","0"]]}]'
          )}
        />
      </div>
      <textarea
        className="outline-none px-[var(--textarea-padding-x,2rem)] py-[var(--textarea-padding-y,0.5rem_0.6875rem)] text-[length:var(--textarea-text-size,inherit)] leading-[var(--textarea-line-height,inherit)] text-[color:var(--textarea-text-color,inherit)] relative field-sizing-content min-h-[var(--textarea-min-height,4.1875rem)] w-full placeholder:text-foreground/70"
        {...props}
      />
    </div>
  );
}

export { Textarea };
