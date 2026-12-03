import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as menu from "@zag-js/menu";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";

const MenuContext = createContext<ReturnType<typeof menu.connect> | null>(null);

function useMenuContext() {
  const api = useContext(MenuContext);
  if (!api) throw new Error("Menu parts must be used within <MenuRoot>");
  return api;
}

function MenuRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<menu.Props>>) {
  const service = useMachine(menu.machine, { id: useId(), ...rest });
  const api = menu.connect(service, normalizeProps);

  return <MenuContext.Provider value={api}>{children}</MenuContext.Provider>;
}

function MenuTrigger({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useMenuContext();

  return (
    <Button
      part="menu-trigger"
        {...api.getTriggerProps()}
      className={twMerge([
        "data-[state=open]:drop-shadow-[0_0px_20px_var(--color-primary)]",
        className,
      ])}
    >
      {children}
      <span
        {...api.getIndicatorProps()}
        className="ms-auto transition-transform group-data-[state=open]:rotate-180"
      >
        <ChevronDown className="size-4" />
      </span>
    </Button>
  );
}

function MenuContent({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useMenuContext();
  const { present, ref } = usePresence(api.open);

  const positionerProps = api.getPositionerProps();

  return (
    <Portal>
      <div {...positionerProps} style={{ ...positionerProps.style, zIndex: 70 }}>
        <div
          data-slot="menu-content"
        {...api.getContentProps()}
          ref={ref}
          hidden={!present}
          className={twMerge([
            "group relative min-w-[max(var(--reference-width),var(--menu-content-min-width,0px))] px-[var(--menu-content-padding-x,1.5rem)] py-[var(--menu-content-padding-y,1.75rem)] outline-none data-[placement^=bottom]:mt-[calc(var(--menu-content-gap,6px)-8px)] data-[placement^=top]:mb-[calc(var(--menu-content-gap,6px)-8px)]",
            "[&[data-state='open']]:animate-in [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:fade-in-0 [&[data-state='open']]:duration-200 [&[data-state='open'][data-placement='bottom-start']]:slide-in-from-top-2 [&[data-state='open'][data-placement='left-start']]:slide-in-from-right-2 [&[data-state='open'][data-placement='right-start']]:slide-in-from-left-2 [&[data-state='open'][data-placement='top-start']]:slide-in-from-bottom-2",
            "[&[data-state='closed']]:animate-out [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:duration-200",
            "[--color-frame-1-stroke:var(--menu-content-frame-1-stroke,var(--color-primary))]",
            "[--color-frame-1-fill:var(--menu-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
            "[--color-frame-2-stroke:var(--menu-content-frame-2-stroke,var(--color-accent))]",
            "[--color-frame-2-fill:var(--menu-content-frame-2-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]",
            "[--color-frame-3-stroke:var(--menu-content-frame-3-stroke,var(--color-accent))]",
            "[--color-frame-3-fill:var(--menu-content-frame-3-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]",
            "[--color-frame-4-stroke:var(--menu-content-frame-4-stroke,var(--color-accent))]",
            "[--color-frame-4-fill:var(--menu-content-frame-4-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]",
            className,
          ])}
        >
          <div className="absolute inset-0 group-data-[placement=top-start]:scale-y-[-1]">
            <Frame
              paths={presetFrames["menu-content"] ?? parsePaths(
                '[{"show":false,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","14","6"],["L","50% - 7","6"],["L","50% - 2","0"],["L","50% + 4","0"],["L","50% + 9","6"],["L","100% - 13","6"],["L","100% + 0","19"],["L","100% + 0","100% - 26"],["L","100% - 13","100% - 12"],["L","50% + 13","100% - 12"],["L","50% - 0","100% + 0"],["L","0% + 14","100% + 0"],["L","0% + 0","100% - 13"],["L","0","0% + 19"],["L","14","6"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","50% + 16","100% - 8"],["L","50% + 25","100% - 8"],["L","50% + 18","100% - 2"],["L","50% + 9","100% - 2"],["L","50% + 16","100% - 8"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","50% + 30","100% - 8"],["L","50% + 37","100% - 8"],["L","50% + 32","100% - 3"],["L","50% + 25","100% - 3"],["L","50% + 30","100% - 8"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-4-stroke)","fill":"var(--color-frame-4-fill)"},"path":[["M","50% + 42","100% - 8"],["L","50% + 48","100% - 8"],["L","50% + 44","100% - 4"],["L","50% + 38","100% - 4"],["L","50% + 42","100% - 8"]]}]'
              )}
              enableBackdropBlur={true}
            />
          </div>
          <div className="relative flex flex-col gap-[var(--menu-content-item-gap,0.625rem)]">{children}</div>
        </div>
      </div>
    </Portal>
  );
}

function MenuItem({
  children,
  className,
  value,
}: React.PropsWithChildren<{ className?: string; value: string }>) {
  const api = useMenuContext();

  return (
    <div
      data-slot="menu-item"
        {...api.getItemProps({ value })}
      className={twMerge([
        "cursor-pointer flex items-center mx-[calc(var(--menu-item-padding-x,0.75rem)*-1)] my-[calc(var(--menu-item-padding-y,0.125rem)*-1)] px-[var(--menu-item-padding-x,0.75rem)] py-[var(--menu-item-padding-y,0.125rem)] border border-transparent text-[length:var(--menu-item-text-size,inherit)] leading-[var(--menu-item-line-height,inherit)] text-[color:var(--menu-item-text-color,inherit)] [--highlight-line:var(--menu-item-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--highlight-fill:var(--menu-item-fill-color,color-mix(in_oklab,var(--color-primary)_10%,transparent))] hover:border-(color:--highlight-line) hover:bg-(color:--highlight-fill) data-[highlighted]:border-(color:--highlight-line) data-[highlighted]:bg-(color:--highlight-fill)",
        className,
      ])}
    >
      {children}
    </div>
  );
}

export { MenuRoot, MenuTrigger, MenuContent, MenuItem };
