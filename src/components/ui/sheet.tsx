import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { X } from "lucide-react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as dialogMachine from "@zag-js/dialog";
import { Button } from "@/components/ui/button";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";
import type { AnimatePreset } from "@/components/ui/animate";

const SheetContext = createContext<ReturnType<typeof dialogMachine.connect> | null>(
  null
);

function useSheetContext() {
  const api = useContext(SheetContext);
  if (!api) throw new Error("Sheet parts must be used within <SheetRoot>");
  return api;
}

function SheetRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<dialogMachine.Props>>) {
  const service = useMachine(dialogMachine.machine, { id: useId(), ...rest });
  const api = dialogMachine.connect(service, normalizeProps);

  return <SheetContext.Provider value={api}>{children}</SheetContext.Provider>;
}

function SheetTrigger({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useSheetContext();

  return (
    <Button {...api.getTriggerProps()} className={className}>
      {children}
    </Button>
  );
}

type SheetSide = "top" | "right" | "bottom" | "left";

// Each side needs its own edge, size, border, and slide direction - the rest
// of SheetContent's classes (positioning strategy, animation timing, surface)
// stay the same across all four.
const sideClasses: Record<SheetSide, string> = {
  right:
    "inset-y-0 right-0 h-full w-full max-w-sm data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
  left: "inset-y-0 left-0 h-full w-full max-w-sm data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left",
  top: "inset-x-0 top-0 w-full data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
  bottom:
    "inset-x-0 bottom-0 w-full data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
};

function SheetContent({
  children,
  className,
  animation,
  side = "right",
}: React.PropsWithChildren<{
  className?: string;
  /** A preset from Animate to open and close with, in place of the fade and zoom. */
  animation?: AnimatePreset;
  side?: SheetSide;
}>) {
  const api = useSheetContext();
  const backdrop = usePresence(api.open);
  const content = usePresence(api.open, animation, "--sheet-content-animation");

  return (
    <Portal>
      <div
        {...api.getBackdropProps()}
        ref={backdrop.ref}
        hidden={!backdrop.present}
        className="fixed inset-0 bg-background/80 z-50 [&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0"
      />
      <div {...api.getPositionerProps()}>
        <div
          {...api.getContentProps()}
          data-slot="sheet-content"
          ref={content.ref}
          hidden={!content.present}
          className={twMerge([
            "outline-none fixed z-50 px-[var(--sheet-content-padding-x,1.5rem)] py-[var(--sheet-content-padding-y,1.5rem)] isolate overflow-y-auto [--color-frame-1-stroke:var(--sheet-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--sheet-content-frame-1-fill,var(--color-background))]",
            !content.animated && "[&[data-state='open']]:animate-in [&[data-state='open']]:duration-300",
            !content.animated && "[&[data-state='closed']]:animate-out [&[data-state='closed']]:duration-250",
            sideClasses[side],
            className,
          ])}
        >
          <Frame
            className="-z-10"
            paths={presetFrames["sheet-content"] ?? parsePaths(
              '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
            )}
          />
          {children}
        </div>
      </div>
    </Portal>
  );
}

function SheetTitle({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useSheetContext();

  return (
    <div {...api.getTitleProps()} className={twMerge(["font-bold text-lg", className])}>
      {children}
    </div>
  );
}

function SheetDescription({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useSheetContext();

  return (
    <div {...api.getDescriptionProps()} className={twMerge(["opacity-80 py-2", className])}>
      {children}
    </div>
  );
}

function SheetCloseTrigger({ className }: { className?: string }) {
  const api = useSheetContext();

  return (
    <button
      {...api.getCloseTriggerProps()}
      className={twMerge([
        "absolute right-4 top-4 opacity-70 hover:opacity-100 cursor-pointer",
        className,
      ])}
    >
      <X className="size-4" />
    </button>
  );
}

export {
  SheetRoot,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetCloseTrigger,
};
