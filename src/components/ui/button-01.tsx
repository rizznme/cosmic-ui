import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

function Button01({ className, children, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      {...props}
      data-slot="button-01"
      className={twMerge([
        "relative isolate px-6 py-2.5 font-medium cursor-pointer text-primary [--color-frame-1-stroke:var(--button-01-frame-1-stroke,var(--color-primary))] [--color-frame-1-fill:var(--button-01-frame-1-fill,transparent)] hover:[--color-frame-1-fill:var(--color-primary)] transition-colors",
        "hover:text-primary-foreground",
        "disabled:opacity-40 disabled:pointer-events-none",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["button-01"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      {children}
    </button>
  );
}

export { Button01 };
