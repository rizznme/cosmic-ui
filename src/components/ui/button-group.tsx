import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

function ButtonGroup({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={twMerge(["relative isolate inline-flex text-[length:var(--button-group-text-size,inherit)] leading-[var(--button-group-line-height,inherit)] divide-x divide-primary/30 [--color-frame-1-stroke:var(--button-group-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--button-group-frame-1-fill,transparent)]", className])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["button-group"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      {children}
    </div>
  );
}

function ButtonGroupItem({
  children,
  className,
  ...rest
}: React.ComponentProps<"button">) {
  return (
    <button
      {...rest}
      className={twMerge([
        "px-[var(--button-group-padding-x,1rem)] py-[var(--button-group-padding-y,0.625rem)] hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none",
        className,
      ])}
    >
      {children}
    </button>
  );
}

export { ButtonGroup, ButtonGroupItem };
