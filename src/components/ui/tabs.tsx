import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as tabs from "@zag-js/tabs";
import { Button } from "@/components/ui/button";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

const TabsContext = createContext<ReturnType<typeof tabs.connect> | null>(null);

function useTabsContext() {
  const api = useContext(TabsContext);
  if (!api) throw new Error("Tabs parts must be used within <TabsRoot>");
  return api;
}

function TabsRoot({
  children,
  className,
  ...rest
}: React.PropsWithChildren<Partial<tabs.Props> & { className?: string }>) {
  const service = useMachine(tabs.machine, { id: useId(), ...rest });
  const api = tabs.connect(service, normalizeProps);

  return (
    <TabsContext.Provider value={api}>
      <div {...api.getRootProps()} className={twMerge(["flex flex-col gap-[var(--tabs-content-gap,0.5rem)]", className])}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

function TabsList({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useTabsContext();

  return (
    <div {...api.getListProps()} className={twMerge(["pe-6 flex", className])}>
      {children}
    </div>
  );
}

function TabsTrigger({
  children,
  className,
  value,
}: React.PropsWithChildren<{ className?: string; value: string }>) {
  const api = useTabsContext();

  return (
    <Button
      data-slot="tabs-trigger"
        {...api.getTriggerProps({ value })}
      className={twMerge([
        "text-nowrap opacity-80 [&>div>svg]:hidden mr-[calc(var(--tabs-trigger-overlap,1rem)*-1)] first-of-type:ms-[var(--tabs-trigger-inset,1.5rem)]",
        "data-[selected]:[text-shadow:0_1px_2px_var(--tabs-trigger-glow-color,var(--color-primary)),0_3px_2px_var(--tabs-trigger-glow-color,var(--color-primary)),0_4px_8px_var(--tabs-trigger-glow-color,var(--color-primary))]",
        "data-[selected]:opacity-100 data-[selected]:drop-shadow-[0_0px_var(--tabs-trigger-glow-size,20px)_var(--tabs-trigger-glow-color,var(--color-primary))]",
        "[&:first-of-type>div>svg:nth-child(1)]:block",
        "[&:not(:first-of-type):not(:last-of-type)>div>svg:nth-child(2)]:block",
        "[&:last-of-type>div>svg:nth-child(3)]:block",
        className,
      ])}
      customPaths={[
        presetFrames["tabs-trigger-first"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
  ),
        presetFrames["tabs-trigger-middle"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
  ),
        presetFrames["tabs-trigger-last"] ?? parsePaths(
    '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
  ),
      ]}
    >
      {children}
    </Button>
  );
}

function TabsContent({
  children,
  className,
  value,
}: React.PropsWithChildren<{ className?: string; value: string }>) {
  const api = useTabsContext();

  return (
    <div
      data-slot="tabs-content"
        {...api.getContentProps({ value })}
      className={twMerge([
        "relative px-[var(--tabs-content-padding-x,2.5rem)] py-[var(--tabs-content-padding-y,1.25rem_2.5rem)] min-h-[var(--tabs-content-min-height,12.5rem)] w-full data-[selected]:animate-in data-[selected]:fade-in-0 data-[selected]:zoom-in-80 data-[selected]:duration-500",
        "[--color-frame-1-stroke:var(--tabs-content-frame-1-stroke,var(--color-primary))]",
        "[--color-frame-1-fill:var(--tabs-content-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
        "[--color-frame-2-stroke:var(--tabs-content-frame-2-stroke,var(--color-primary))]",
        "[--color-frame-2-fill:var(--tabs-content-frame-2-fill,transparent)]",
        className,
      ])}
    >
      <Frame
        paths={presetFrames["tabs-content"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      <div className="relative">
        <p>{children}</p>
      </div>
    </div>
  );
}

export { TabsRoot, TabsList, TabsTrigger, TabsContent };
