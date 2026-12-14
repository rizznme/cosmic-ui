import { Button } from "@/components/ui/button";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useState, useContext, createContext } from "react";
import { usePresence } from "@/components/ui/presence";
import type { AnimatePreset } from "@/components/ui/animate";

const PresentContext = createContext<{
  present: boolean;
  setPresent: React.Dispatch<React.SetStateAction<boolean>>;
} | null>(null);

function AlertRoot({
  className,
  children,
  animation,
  ...rest
}: React.ComponentProps<"div"> & {
  /** A preset from Animate to appear with, and to disappear with when closed. */
  animation?: AnimatePreset;
}) {
  const [present, setPresent] = useState(true);
  const { present: mounted, ref, animated } = usePresence(present, animation, "--alert-animation");

  return (
    <PresentContext.Provider
      value={{
        present,
        setPresent,
      }}
    >
      <div
      data-slot="alert"
        ref={ref}
        hidden={!mounted}
        data-state={present ? "open" : "closed"}
        className={twMerge([
          "relative px-[var(--alert-padding-x,1rem)] py-[var(--alert-padding-y,1rem)] w-full [&>svg]:drop-shadow-[0_0px_var(--alert-glow-size,20px)_var(--alert-glow-color,var(--color-primary))]",
          !animated && "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-200",
          "[--color-frame-1-stroke:var(--alert-frame-1-stroke,var(--color-primary))]",
          "[--color-frame-1-fill:var(--alert-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
          "[--color-frame-2-stroke:var(--alert-frame-2-stroke,var(--color-primary))]",
          "[--color-frame-2-fill:var(--alert-frame-2-fill,transparent)]",
          "[--color-frame-3-stroke:var(--alert-frame-3-stroke,var(--color-accent))]",
          "[--color-frame-3-fill:var(--alert-frame-3-fill,color-mix(in_oklab,var(--color-accent)_50%,transparent))]",
          className,
        ])}
        {...rest}
      >
        <Frame
          paths={presetFrames["alert"] ?? parsePaths(
            '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
          )}
        />
        {children}
      </div>
    </PresentContext.Provider>
  );
}

function AlertTitle({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={twMerge([
        "flex items-center font-bold w-full relative text-[length:var(--alert-title-text-size,inherit)] leading-[var(--alert-title-line-height,inherit)] text-[color:var(--alert-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--alert-title-glow-color,var(--color-primary)),0_3px_2px_var(--alert-title-glow-color,var(--color-primary)),0_4px_8px_var(--alert-title-glow-color,var(--color-primary))]",
        className,
      ])}
      {...props}
    >
      {children}
    </div>
  );
}

function AlertDescription({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={twMerge(["relative pt-[var(--alert-description-gap,0.5rem)] opacity-80 text-[length:var(--alert-description-text-size,inherit)] leading-[var(--alert-description-line-height,inherit)] text-[color:var(--alert-description-text-color,inherit)]", className])}
      {...props}
    >
      {children}
    </div>
  );
}

function AlertCloseTrigger({
  className,
  ...props
}: React.ComponentProps<"button">) {
  const context = useContext(PresentContext);

  return (
    <Button
      data-slot="alert-close"
      customPaths={[
        presetFrames["alert-close"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
        ),
      ]}
      shape="flat"
      variant="accent"
      className={twMerge([
        "absolute right-[var(--alert-close-right,0.5rem)] top-[var(--alert-close-top,0.5rem)] px-[var(--alert-close-padding-x,0.375rem)] py-[var(--alert-close-padding-y,0.375rem)]",
        "[--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_70%,transparent))]",
      ])}
      {...props}
      onClick={() => context?.setPresent(false)}
    >
      <X className="size-4" />
    </Button>
  );
}

export { AlertRoot, AlertTitle, AlertDescription, AlertCloseTrigger };
