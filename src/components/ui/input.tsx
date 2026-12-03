import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { twMerge } from "tailwind-merge";

function Input({
  className,
  children,
  variant = "lifted",
  type,
  ...props
}: React.ComponentProps<"input"> & {
  variant?: "flat" | "lifted" | "simple";
}) {
  return (
    <div
      data-slot="input"
      className={twMerge([
        "relative -mb-[3px]",
        "[--color-frame-1-stroke:var(--input-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_70%,transparent))]",
        "[--color-frame-1-fill:var(--input-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
      ])}
    >
      <div className="absolute inset-0 [&>svg]:drop-shadow-[0_0px_var(--input-glow-size,20px)_var(--input-glow-color,var(--color-primary))]">
        <Frame
          paths={presetFrames["input"] ?? parsePaths(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","17","0"],["L","100% - 7","0"],["L","100% + 0","0% + 9.5"],["L","100% - 18","100% - 1"],["L","4","100% - 1"],["L","0","100% - 10"],["L","17","0"]]}]'
          )}
        />
      </div>
      <input
        type={type}
        className="w-full outline-none px-[var(--input-padding-x,2rem)] py-[var(--input-padding-y,0.5rem_0.6875rem)] text-[length:var(--input-text-size,inherit)] leading-[var(--input-line-height,inherit)] text-[color:var(--input-text-color,inherit)] relative placeholder:text-foreground/70"
        {...props}
      />
    </div>
  );
}

export { Input };
