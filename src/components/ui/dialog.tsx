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
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useDialogContext();
  const backdrop = usePresence(api.open);
  const content = usePresence(api.open);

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
            "outline-none backdrop-blur-sm fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] sm:max-w-[var(--dialog-content-max-width,32rem)] px-[var(--dialog-content-padding-x,3.5rem)] py-[var(--dialog-content-padding-y,2.75rem_3.5rem)]",
            "[&[data-state='open']]:animate-in [&[data-state='open']]:fade-in-0 [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:duration-250",
            "[&[data-state='closed']]:animate-out [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:duration-400",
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
              '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","25","12"],["L","100% - 23","12"],["L","100% - 7","30"],["L","100% - 6","0% + 26.666666666666668%"],["L","100% - 14","0% + 28.641975308641975%"],["L","100% - 14","100% - 35.55555555555556%"],["L","100% - 7","100% - 33.33333333333332%"],["L","100% - 7","100% - 40"],["L","100% - 22","100% - 25"],["L","50% + 7.5","100% - 25"],["L","50% - 6.5","100% - 9"],["L","24","100% - 9"],["L","9","100% - 24"],["L","9","100% - 33.58024691358026%"],["L","17","100% - 36.04938271604938%"],["L","17","0% + 28.641975308641975%"],["L","8","0% + 26.666666666666668%"],["L","8","30"],["L","25","12"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","50% + 12.5","100% - 19"],["L","50% + 25","100% - 19"],["L","50% + 17","100% - 11.5"],["L","50% + 4.5","100% - 11.5"],["L","50% + 12.5","100% - 19"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","50% + 30.5","100% - 19"],["L","50% + 40","100% - 19"],["L","50% + 34","100% - 13.5"],["L","50% + 24.5","100% - 13.5"],["L","50% + 30.5","100% - 19"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-4-stroke)","fill":"var(--color-frame-4-fill)"},"path":[["M","50% + 46.5","100% - 19"],["L","50% + 54","100% - 19"],["L","50% + 48","100% - 14.5"],["L","50% + 40.5","100% - 14"],["L","50% + 46.5","100% - 19"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-5-stroke)","fill":"var(--color-frame-5-fill)"},"path":[["M","23","5"],["L","100% - 21","6"],["L","100% + 0","27"],["L","100% + 0","0% + 27.407407407407412%"],["L","100% - 8","0% + 29.876543209876544%"],["L","100% - 8","100% - 41.97530864197531%"],["L","100% + 0","0% + 60.74074074074073%"],["L","100% + 0","100% - 37"],["L","100% - 20","100% - 18"],["L","50% + 61.5","100% - 18"],["L","50% + 48.5","100% - 6"],["L","50% + 3.5","100% - 6"],["L","50% - 3.5","100% + 0"],["L","26","100% + 0"],["L","0","100% - 24"],["L","0","100% - 39.99999999999999%"],["L","11","100% - 42.71604938271605%"],["L","10","0% + 29.135802469135804%"],["L","0","0% + 26.666666666666668%"],["L","0","28"],["L","23","5"]]}]'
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
      className={twMerge(["opacity-80 pt-[var(--dialog-description-gap,0.5rem)] pb-2 relative text-[length:var(--dialog-description-text-size,inherit)] leading-[var(--dialog-description-line-height,inherit)] text-[color:var(--dialog-description-text-color,inherit)]", className])}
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
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","100% - 17","0"],["L","7","0"],["L","0","0% + 9.5"],["L","18","100% - 1"],["L","100% - 4","100% - 1"],["L","100%","100% - 10"],["L","100% - 17","0"]]}]'
        ),
      ]}
      shape="flat"
      {...triggerProps}
      className={twMerge([
        "absolute right-0 top-0 px-[var(--dialog-close-padding-x,1.25rem)] py-[var(--dialog-close-padding-y,0.375rem_0.5625rem)] drop-shadow-[0_0px_20px_var(--color-accent)]",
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
