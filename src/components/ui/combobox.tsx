import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as combobox from "@zag-js/combobox";
import { Button } from "@/components/ui/button";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";
import { ChevronsUpDown, Search, Check } from "lucide-react";

const ComboboxContext = createContext<ReturnType<typeof combobox.connect> | null>(
  null
);
const ComboboxItemContext = createContext<combobox.CollectionItem | null>(null);

function useComboboxContext() {
  const api = useContext(ComboboxContext);
  if (!api) throw new Error("Combobox parts must be used within <ComboboxRoot>");
  return api;
}

function useComboboxItemContext() {
  const item = useContext(ComboboxItemContext);
  if (item === null) {
    throw new Error("ComboboxItemText/Indicator must be used within <ComboboxItem>");
  }
  return item;
}

function ComboboxRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<combobox.Props>>) {
  const service = useMachine(combobox.machine, {
    id: useId(),
    selectionBehavior: "clear",
    ...rest,
  });
  const api = combobox.connect(service, normalizeProps);

  return (
    <ComboboxContext.Provider value={api}>
      <div {...api.getRootProps()}>{children}</div>
    </ComboboxContext.Provider>
  );
}

function ComboboxTrigger() {
  const api = useComboboxContext();

  return (
    <div {...api.getControlProps()} className="relative">
      <Button
        part="combobox-trigger"
        {...api.getTriggerProps()}
        className="w-full min-w-[var(--combobox-trigger-min-width,13.75rem)] [&>span]:justify-start"
      >
        {api.value.length && api.value[0].length ? api.value : "Select option..."}{" "}
        <ChevronsUpDown className="size-4 ms-auto opacity-70" />
      </Button>
    </div>
  );
}

function ComboboxContent({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useComboboxContext();
  const { present, ref } = usePresence(api.open);

  const positionerProps = api.getPositionerProps();

  return (
    <Portal>
      <div {...positionerProps} style={{ ...positionerProps.style, zIndex: 70 }}>
        <div
          data-slot="combobox-content"
        {...api.getContentProps()}
          ref={ref}
          hidden={!present}
          className={twMerge([
            "group relative min-w-[max(var(--reference-width),var(--combobox-content-min-width,0px))] outline-none data-[placement^=bottom]:mt-[calc(var(--combobox-content-gap,8px)-8px)] data-[placement^=top]:mb-[calc(var(--combobox-content-gap,8px)-8px)]",
            "[&[data-state='open']]:animate-in [&[data-state='open']]:zoom-in-80 [&[data-state='open']]:fade-in-0 [&[data-state='open']]:duration-200 [&[data-state='open'][data-placement='bottom-start']]:slide-in-from-top-2 [&[data-state='open'][data-placement='left-start']]:slide-in-from-right-2 [&[data-state='open'][data-placement='right-start']]:slide-in-from-left-2 [&[data-state='open'][data-placement='top-start']]:slide-in-from-bottom-2",
            "[&[data-state='closed']]:animate-out [&[data-state='closed']]:zoom-out-80 [&[data-state='closed']]:fade-out-0 [&[data-state='closed']]:duration-200",
            "[--color-frame-1-stroke:var(--combobox-content-frame-1-stroke,var(--color-primary))]",
            "[--color-frame-1-fill:var(--combobox-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
            "[--color-frame-2-stroke:var(--combobox-content-frame-2-stroke,var(--color-accent))]",
            "[--color-frame-2-fill:var(--combobox-content-frame-2-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]",
            "[--color-frame-3-stroke:var(--combobox-content-frame-3-stroke,var(--color-accent))]",
            "[--color-frame-3-fill:var(--combobox-content-frame-3-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]",
            "[--color-frame-4-stroke:var(--combobox-content-frame-4-stroke,var(--color-accent))]",
            "[--color-frame-4-fill:var(--combobox-content-frame-4-fill,color-mix(in_oklab,var(--color-accent)_40%,transparent))]",
            className,
          ])}
        >
          <div className="absolute inset-0 group-data-[placement=top-start]:scale-y-[-1]">
            <Frame
              paths={presetFrames["combobox-content"] ?? parsePaths(
                '[{"show":false,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","14","6"],["L","50% - 7","6"],["L","50% - 2","0"],["L","50% + 4","0"],["L","50% + 9","6"],["L","100% - 13","6"],["L","100% + 0","19"],["L","100% + 0","100% - 26"],["L","100% - 13","100% - 12"],["L","50% + 13","100% - 12"],["L","50% - 0","100% + 0"],["L","0% + 14","100% + 0"],["L","0% + 0","100% - 13"],["L","0","0% + 19"],["L","14","6"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","50% + 16","100% - 8"],["L","50% + 25","100% - 8"],["L","50% + 18","100% - 2"],["L","50% + 9","100% - 2"],["L","50% + 16","100% - 8"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","50% + 30","100% - 8"],["L","50% + 37","100% - 8"],["L","50% + 32","100% - 3"],["L","50% + 25","100% - 3"],["L","50% + 30","100% - 8"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-4-stroke)","fill":"var(--color-frame-4-fill)"},"path":[["M","50% + 42","100% - 8"],["L","50% + 48","100% - 8"],["L","50% + 44","100% - 4"],["L","50% + 38","100% - 4"],["L","50% + 42","100% - 8"]]}]'
              )}
              enableBackdropBlur={true}
            />
          </div>
          {children}
        </div>
      </div>
    </Portal>
  );
}

function ComboboxInput() {
  const api = useComboboxContext();

  return (
    <div data-slot="combobox-input" className="relative border-b border-[color:var(--combobox-input-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))]">
      <div className="absolute size-3.5 inset-y-0 my-auto ml-[var(--combobox-input-icon-offset,1.25rem)]">
        <Search className="size-full mt-0.5 opacity-70" />
      </div>
      <input
        {...api.getInputProps()}
        className="outline-none px-[var(--combobox-input-padding-x,2.75rem_1.5rem)] py-[var(--combobox-input-padding-y,0.625rem_0.75rem)] mt-2 w-full text-[length:var(--combobox-input-text-size,inherit)] leading-[var(--combobox-input-line-height,inherit)] text-[color:var(--combobox-input-text-color,inherit)]"
        placeholder="Search..."
      />
    </div>
  );
}

function ComboboxItemGroup({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useComboboxContext();
  const groupId = useId();

  return (
    <div
      data-slot="combobox-list"
      {...api.getItemGroupProps({ id: groupId })}
      className={twMerge(["relative flex flex-col gap-[var(--combobox-content-item-gap,0.625rem)] px-[var(--combobox-content-padding-x,1.5rem)] py-[var(--combobox-content-padding-y,1rem_1.75rem)]", className])}
    >
      {children}
    </div>
  );
}

function ComboboxItem({
  children,
  className,
  item,
}: React.PropsWithChildren<{ className?: string; item: combobox.CollectionItem }>) {
  const api = useComboboxContext();

  return (
    <ComboboxItemContext.Provider value={item}>
      <div
        data-slot="combobox-item"
        {...api.getItemProps({ item })}
        className={twMerge([
          "cursor-pointer flex items-center mx-[calc(var(--combobox-item-padding-x,0.75rem)*-1)] my-[calc(var(--combobox-item-padding-y,0.125rem)*-1)] px-[var(--combobox-item-padding-x,0.75rem)] py-[var(--combobox-item-padding-y,0.125rem)] border border-transparent text-[length:var(--combobox-item-text-size,inherit)] leading-[var(--combobox-item-line-height,inherit)] text-[color:var(--combobox-item-text-color,inherit)] [--highlight-line:var(--combobox-item-line-color,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--highlight-fill:var(--combobox-item-fill-color,color-mix(in_oklab,var(--color-primary)_10%,transparent))] hover:border-(color:--highlight-line) hover:bg-(color:--highlight-fill) data-[highlighted]:border-(color:--highlight-line) data-[highlighted]:bg-(color:--highlight-fill)",
          className,
        ])}
      >
        {children}
      </div>
    </ComboboxItemContext.Provider>
  );
}

function ComboboxItemText({ children }: React.PropsWithChildren) {
  const api = useComboboxContext();
  const item = useComboboxItemContext();

  return <div {...api.getItemTextProps({ item })}>{children}</div>;
}

function ComboboxItemIndicator({ className }: { className?: string }) {
  const api = useComboboxContext();
  const item = useComboboxItemContext();

  return (
    <div {...api.getItemIndicatorProps({ item })} className={twMerge(["ms-auto", className])}>
      <Check className="size-3.5" />
    </div>
  );
}

export {
  ComboboxRoot,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxItemGroup,
  ComboboxItem,
  ComboboxItemText,
  ComboboxItemIndicator,
};
