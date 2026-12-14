import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as dialogMachine from "@zag-js/dialog";
import { Button } from "@/components/ui/button";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";
import type { AnimatePreset } from "@/components/ui/animate";

const AlertDialogContext = createContext<ReturnType<typeof dialogMachine.connect> | null>(
  null
);

function useAlertDialogContext() {
  const api = useContext(AlertDialogContext);
  if (!api) throw new Error("AlertDialog parts must be used within <AlertDialogRoot>");
  return api;
}

function AlertDialogRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<dialogMachine.Props>>) {
  const service = useMachine(dialogMachine.machine, {
    id: useId(),
    role: "alertdialog",
    // An alert dialog demands an explicit choice - dismissing it by clicking
    // outside or pressing Escape would let the user skip that choice.
    closeOnInteractOutside: false,
    closeOnEscape: false,
    ...rest,
  });
  const api = dialogMachine.connect(service, normalizeProps);

  return <AlertDialogContext.Provider value={api}>{children}</AlertDialogContext.Provider>;
}

function AlertDialogTrigger({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useAlertDialogContext();

  return (
    <Button {...api.getTriggerProps()} className={className}>
      {children}
    </Button>
  );
}

function AlertDialogContent({
  children,
  className,
  animation,
}: React.PropsWithChildren<{
  className?: string;
  /** A preset from Animate to open and close with, in place of the fade and zoom. */
  animation?: AnimatePreset;
}>) {
  const api = useAlertDialogContext();
  const backdrop = usePresence(api.open);
  const content = usePresence(api.open, animation, "--alert-dialog-content-animation");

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
          data-slot="alert-dialog-content"
          ref={content.ref}
          hidden={!content.present}
          className={twMerge([
            "outline-none fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] sm:max-w-[var(--alert-dialog-content-max-width,32rem)] px-[var(--alert-dialog-content-padding-x,1.5rem)] py-[var(--alert-dialog-content-padding-y,1.5rem)] isolate [--color-frame-1-stroke:var(--alert-dialog-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--alert-dialog-content-frame-1-fill,var(--color-background))]",
            !content.animated && "[&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:duration-250",
            !content.animated && "[&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:duration-400",
            className,
          ])}
        >
          <Frame
            className="-z-10"
            paths={presetFrames["alert-dialog-content"] ?? parsePaths(
              '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
            )}
          />
          {children}
        </div>
      </div>
    </Portal>
  );
}

function AlertDialogTitle({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useAlertDialogContext();

  return (
    <div {...api.getTitleProps()} className={twMerge(["font-bold text-lg", className])}>
      {children}
    </div>
  );
}

function AlertDialogDescription({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useAlertDialogContext();

  return (
    <div {...api.getDescriptionProps()} className={twMerge(["opacity-80 py-2", className])}>
      {children}
    </div>
  );
}

function AlertDialogCancel({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useAlertDialogContext();

  return (
    <Button shape="flat" {...api.getCloseTriggerProps()} className={className}>
      {children}
    </Button>
  );
}

function AlertDialogAction({
  children,
  className,
  onClick,
}: React.PropsWithChildren<{
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}>) {
  const api = useAlertDialogContext();
  const triggerProps = api.getCloseTriggerProps();

  return (
    <Button
      variant="destructive"
      {...triggerProps}
      // The consumer's handler runs first (it does the actual delete/confirm
      // action); triggerProps.onClick then closes the dialog, unless that
      // handler called event.preventDefault() to keep it open.
      onClick={(event) => {
        onClick?.(event);
        triggerProps.onClick?.(event);
      }}
      className={className}
    >
      {children}
    </Button>
  );
}

export {
  AlertDialogRoot,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
};
