import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

function Button02({ className, children, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      {...props}
      data-slot="button-02"
      className={twMerge([
        "relative isolate px-6 py-2.5 font-medium cursor-pointer text-foreground [--color-frame-1-stroke:var(--button-02-frame-1-stroke,transparent)] [--color-frame-1-fill:var(--button-02-frame-1-fill,transparent)] hover:[--color-frame-1-fill:color-mix(in_oklab,var(--color-foreground)_10%,transparent)] transition-colors",
        "",
        "disabled:opacity-40 disabled:pointer-events-none",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["button-02"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      {children}
    </button>
  );
}

export { Button02 };
