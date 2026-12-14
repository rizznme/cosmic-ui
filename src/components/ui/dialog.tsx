import { createContext, useContext, useId, cloneElement, isValidElement } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as dialog from "@zag-js/dialog";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";
import type { AnimatePreset } from "@/components/ui/animate";

const DialogContext = createContext<ReturnType<typeof dialog.connect> | null>(null);

function useDialogContext() {
  const api = useContext(DialogContext);
  if (!api) throw new Error("Dialog parts must be used within <DialogRoot>");
  return api;
}

function DialogRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<dialog.Props>>) {
  const service = useMachine(dialog.machine, { id: useId(), ...rest });
  const api = dialog.connect(service, normalizeProps);

  return <DialogContext.Provider value={api}>{children}</DialogContext.Provider>;
}

function DialogTrigger({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useDialogContext();

  return (
    <Button {...api.getTriggerProps()} className={className}>
      {children}
    </Button>
  );
}

function DialogContent({
  children,
  className,
  animation,
}: React.PropsWithChildren<{
  className?: string;
  /** A preset from Animate to open and close with, in place of the fade and zoom. */
  animation?: AnimatePreset;
}>) {
  const api = useDialogContext();
  const backdrop = usePresence(api.open);
  const content = usePresence(api.open, animation, "--dialog-content-animation");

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
          data-slot="dialog-content"
        {...api.getContentProps()}
          ref={content.ref}
          hidden={!content.present}
          className={twMerge([
            "outline-none backdrop-blur-sm fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] sm:max-w-[var(--dialog-content-max-width,32rem)] px-[var(--dialog-content-padding-x,1.5rem)] py-[var(--dialog-content-padding-y,1.5rem)]",
            !content.animated && "[&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:duration-250",
            !content.animated && "[&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:duration-400",
            "[--color-frame-1-stroke:var(--dialog-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_50%,transparent))]",
            "[--color-frame-1-fill:var(--dialog-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
            "[--color-frame-2-stroke:var(--dialog-content-frame-2-stroke,var(--color-accent))]",
            "[--color-frame-2-fill:var(--dialog-content-frame-2-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))]",
            "[--color-frame-3-stroke:var(--dialog-content-frame-3-stroke,var(--color-accent))]",
            "[--color-frame-3-fill:var(--dialog-content-frame-3-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))]",
            "[--color-frame-4-stroke:var(--dialog-content-frame-4-stroke,var(--color-accent))]",
            "[--color-frame-4-fill:var(--dialog-content-frame-4-fill,color-mix(in_oklab,var(--color-accent)_20%,transparent))]",
            "[--color-frame-5-stroke:var(--dialog-content-frame-5-stroke,color-mix(in_oklab,var(--color-primary)_23%,transparent))]",
            "[--color-frame-5-fill:var(--dialog-content-frame-5-fill,transparent)]",
            className,
          ])}
        >
          <Frame
            className="[filter:drop-shadow(0_25px_25px_var(--dialog-content-glow-color,color-mix(in_oklab,var(--color-primary)_50%,transparent)))]"
            paths={presetFrames["dialog-content"] ?? parsePaths(
              '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
            )}
          />
          {children}
        </div>
      </div>
    </Portal>
  );
}

function DialogTitle({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  const api = useDialogContext();

  return (
    <div
      data-slot="dialog-title"
      {...api.getTitleProps()}
      className={twMerge([
        "font-bold text-[length:var(--dialog-title-text-size,var(--text-lg))] leading-[var(--dialog-title-line-height,var(--text-lg--line-height))] text-[color:var(--dialog-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--dialog-title-glow-color,var(--color-primary)),0_3px_2px_var(--dialog-title-glow-color,var(--color-primary)),0_4px_8px_var(--dialog-title-glow-color,var(--color-primary))] relative",
        className,
      ])}
      {...props}
    >
      {children}
    </div>
  );
}

function DialogDescription({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  const api = useDialogContext();

  return (
    <div
      data-slot="dialog-description"
      {...api.getDescriptionProps()}
      className={twMerge(["opacity-80 pt-[var(--dialog-description-gap,0.5rem)] relative text-[length:var(--dialog-description-text-size,inherit)] leading-[var(--dialog-description-line-height,inherit)] text-[color:var(--dialog-description-text-color,inherit)]", className])}
      {...props}
    >
      {children}
    </div>
  );
}

function DialogCloseTrigger({
  children,
  className,
  asChild,
}: React.PropsWithChildren<{ className?: string; asChild?: boolean }>) {
  const api = useDialogContext();
  const triggerProps = api.getCloseTriggerProps();

  if (asChild && isValidElement<{ onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void }>(children)) {
    return cloneElement(children, {
      ...triggerProps,
      ...children.props,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        children.props.onClick?.(event);
        triggerProps.onClick?.(event);
      },
    });
  }

  return (
    <Button
      data-slot="dialog-close"
      customPaths={[
        presetFrames["dialog-close"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
        ),
      ]}
      shape="flat"
      {...triggerProps}
      className={twMerge([
        "absolute right-[var(--dialog-close-right,0.5rem)] top-[var(--dialog-close-top,0.5rem)] px-[var(--dialog-close-padding-x,0.375rem)] py-[var(--dialog-close-padding-y,0.375rem)] drop-shadow-[0_0px_20px_var(--color-accent)]",
        "[--color-frame-1-stroke:var(--button-frame-1-stroke,var(--color-accent))]",
        "[--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_50%,transparent))]",
        className,
      ])}
    >
      <X className="size-4" />
    </Button>
  );
}

export {
  DialogRoot,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogCloseTrigger,
};
