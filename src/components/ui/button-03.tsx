import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

function Button03({ className, children, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      {...props}
      data-slot="button-03"
      className={twMerge([
        "relative isolate px-6 py-2.5 font-medium cursor-pointer text-primary-foreground [--color-frame-1-stroke:var(--button-03-frame-1-stroke,var(--color-primary))] [--color-frame-1-fill:var(--button-03-frame-1-fill,var(--color-primary))] hover:[--color-frame-1-fill:color-mix(in_oklab,var(--color-primary)_90%,transparent)] transition-colors",
        "",
        "disabled:opacity-40 disabled:pointer-events-none",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["button-03"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      {children}
    </button>
  );
}

export { Button03 };
