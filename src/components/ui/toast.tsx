import { createContext, useContext, useId, useLayoutEffect, useRef } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as toast from "@zag-js/toast";
import { Button } from "@/components/ui/button";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Portal } from "@/components/ui/portal";
import { X } from "lucide-react";
import { animate, holdStill, presetFrom, type AnimatePreset } from "@/components/ui/animate";

const createToaster = toast.createStore;

const ToastContext = createContext<ReturnType<typeof toast.connect> | null>(null);

function useToastContext() {
  const api = useContext(ToastContext);
  if (!api) throw new Error("Toast parts must be used within <ToastRoot>");
  return api;
}

function ToastActor({
  value,
  parent,
  index,
  children,
}: {
  value: toast.Props;
  parent: toast.GroupService;
  index: number;
  children: (toast: toast.Props) => React.ReactNode;
}) {
  const service = useMachine(toast.machine, { ...value, parent, index });
  const api = toast.connect(service, normalizeProps);

  return <ToastContext.Provider value={api}>{children(value)}</ToastContext.Provider>;
}

function ToasterRoot({
  toaster,
  children,
}: {
  toaster: toast.Store;
  children: (toast: toast.Props) => React.ReactNode;
}) {
  const service = useMachine(toast.group.machine, { id: useId(), store: toaster });
  const api = toast.group.connect(service, normalizeProps);

  return (
    <Portal>
      <div {...api.getGroupProps()}>
        {api.getToasts().map((item, index) => (
          <ToastActor key={item.id} value={item} parent={service} index={index}>
            {children}
          </ToastActor>
        ))}
      </div>
    </Portal>
  );
}

function ToastRoot({
  children,
  className,
  animation,
}: React.PropsWithChildren<{
  className?: string;
  /**
   * A preset from Animate to appear and disappear with, in place of the slide.
   * The way out lasts the toaster's removeDelay (200ms unless you set one).
   */
  animation?: AnimatePreset;
}>) {
  const api = useToastContext();
  const rootProps = api.getRootProps();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const removeDelay = parseFloat(String((rootProps.style as Record<string, string>)?.["--remove-delay"] ?? "200"));

  useLayoutEffect(() => {
    const outer = root.current;
    const inner = box.current;
    if (!outer || !inner) return;
    // Its own, or else the one its design sets.
    const preset = animation ?? presetFrom(inner, "--toast-animation");
    if (!preset) return;
    // Held still while it plays: the preset is the whole entrance and exit.
    const release = holdStill(outer, !api.visible);
    const handle = animate(inner, preset, api.visible ? {} : { direction: "out", duration: removeDelay });
    // In: let go once it is in, so the stack can move it again.
    if (api.visible) handle.finished.then(release);
    return () => {
      handle.cancel();
      release();
    };
  }, [animation, api.visible]);

  return (
    <div
      {...rootProps}
      ref={root}
      className={twMerge([
        "[translate:var(--x)_var(--y)] [scale:var(--scale)] [z-index:var(--z-index)] [height:var(--height)] [opacity:var(--opacity)] [will-change:translate,scale]",
        "[transition:translate_400ms,_scale_400ms,_opacity_400ms] [transition-timing-function:cubic-bezier(0.21,_1.02,_0.73,_1)]",
        "data-[state=closed]:[transition:translate_400ms,_scale_400ms,_opacity_200ms] data-[state=closed]:[transition-timing-function:cubic-bezier(0.06,_0.71,_0.55,_1)]",
      ])}
    >
      <div {...api.getGhostBeforeProps()} />
      <div data-slot="toast"
        ref={box}
        className={twMerge([
          "relative me-1 px-[var(--toast-padding-x,1rem)] py-[var(--toast-padding-y,1rem)] font-[family-name:var(--font-cosmic,var(--font-orbitron))]",
          "[--color-frame-1-stroke:var(--toast-frame-1-stroke,var(--color-primary))]",
          "[--color-frame-1-fill:var(--toast-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
          "[--color-frame-2-stroke:var(--toast-frame-2-stroke,var(--color-primary))]",
          "[--color-frame-2-fill:var(--toast-frame-2-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
          "[--color-frame-3-stroke:var(--toast-frame-3-stroke,var(--color-accent))]",
          "[--color-frame-3-fill:var(--toast-frame-3-fill,color-mix(in_oklab,var(--color-accent)_35%,transparent))]",
          className,
        ])}
      >
        <Frame
          enableBackdropBlur
          enableViewBox
          paths={presetFrames["toast"] ?? parsePaths(
            '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
          )}
        />
        {children}
      </div>
      <div {...api.getGhostAfterProps()} />
    </div>
  );
}

function ToastTitle({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useToastContext();

  return (
    <div
      data-slot="toast-title"
      {...api.getTitleProps()}
      className={twMerge([
        "flex items-center font-bold w-full relative text-nowrap text-[length:var(--toast-title-text-size,inherit)] leading-[var(--toast-title-line-height,inherit)] text-[color:var(--toast-title-text-color,inherit)] [text-shadow:0_1px_2px_var(--toast-title-glow-color,var(--color-primary)),0_3px_2px_var(--toast-title-glow-color,var(--color-primary)),0_4px_8px_var(--toast-title-glow-color,var(--color-primary))]",
        className,
      ])}
    >
      {children}
    </div>
  );
}

function ToastDescription({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useToastContext();

  return (
    <div
      data-slot="toast-description"
      {...api.getDescriptionProps()}
      className={twMerge(["relative pt-[var(--toast-description-gap,0.5rem)] opacity-80 text-nowrap text-[length:var(--toast-description-text-size,inherit)] leading-[var(--toast-description-line-height,inherit)] text-[color:var(--toast-description-text-color,inherit)]", className])}
    >
      {children}
    </div>
  );
}

function ToastCloseTrigger({ className }: { className?: string }) {
  const api = useToastContext();

  return (
    <Button
      data-slot="toast-close"
      customPaths={[
        presetFrames["toast-close"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
        ),
      ]}
      {...api.getCloseTriggerProps()}
      shape="flat"
      variant="accent"
      enableViewBox
      className={twMerge([
        "absolute right-[var(--toast-close-right,0.5rem)] top-[var(--toast-close-top,0.5rem)] px-[var(--toast-close-padding-x,0.375rem)] py-[var(--toast-close-padding-y,0.375rem)]",
        "[--color-frame-1-fill:var(--button-frame-1-fill,color-mix(in_oklab,var(--color-accent)_70%,transparent))]",
        className,
      ])}
    >
      <X className="size-4" />
    </Button>
  );
}

export {
  createToaster,
  ToasterRoot as Toaster,
  ToastRoot,
  ToastTitle,
  ToastDescription,
  ToastCloseTrigger,
};
