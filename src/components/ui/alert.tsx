import { Button } from "@/components/ui/button";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useState, useContext, createContext } from "react";
import { usePresence } from "@/components/ui/presence";

const PresentContext = createContext<{
  present: boolean;
  setPresent: React.Dispatch<React.SetStateAction<boolean>>;
} | null>(null);

function AlertRoot({
  className,
  children,
  ...rest
}: React.ComponentProps<"div">) {
  const [present, setPresent] = useState(true);
  const { present: mounted, ref } = usePresence(present);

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
          "relative px-[var(--alert-padding-x,2.5rem)] py-[var(--alert-padding-y,2rem_1.625rem)] w-full [&>svg]:drop-shadow-[0_0px_var(--alert-glow-size,20px)_var(--alert-glow-color,var(--color-primary))]",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-200",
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
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0% + 34","7"],["L","0% + 79.5","7"],["L","0% + 96.5","13"],["L","100% - 21.5","13"],["L","100% + 0","34"],["L","100% - 13","100% - 15"],["L","100% - 26","100% - 6"],["L","0% + 11.5","100% - 6"],["L","0","100% - 18"],["L","13","0% + 28"],["L","34","7"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","18","100% - 6"],["L","100% - 33.5","100% - 6"],["L","100% - 39.5","100% - 0"],["L","24","100% + 0"],["L","18","100% - 6"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","17","7"],["L","0% + 26.5","7"],["L","0% + 12.5","0% + 20"],["L","13","0% + 11"],["L","17","7"]]}]'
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
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","100% - 17","0"],["L","7","0"],["L","0","0% + 9.5"],["L","18","100% - 1"],["L","100% - 4","100% - 1"],["L","100%","100% - 10"],["L","100% - 17","0"]]}]'
        ),
      ]}
      shape="flat"
      variant="accent"
      className={twMerge([
        "absolute -right-1 top-2 px-[var(--alert-close-padding-x,1.25rem)] py-[var(--alert-close-padding-y,0.375rem_0.5625rem)]",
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
