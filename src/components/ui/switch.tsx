import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as switchMachine from "@zag-js/switch";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

const SwitchContext = createContext<ReturnType<typeof switchMachine.connect> | null>(
  null
);

function useSwitchContext() {
  const api = useContext(SwitchContext);
  if (!api) throw new Error("Switch parts must be used within <SwitchRoot>");
  return api;
}

function SwitchRoot({
  children,
  className,
  ...rest
}: React.PropsWithChildren<Partial<switchMachine.Props> & { className?: string }>) {
  const service = useMachine(switchMachine.machine, { id: useId(), ...rest });
  const api = switchMachine.connect(service, normalizeProps);

  return (
    <SwitchContext.Provider value={api}>
      <label {...api.getRootProps()} className={twMerge(["flex items-center gap-[var(--switch-label-gap,1rem)]", className])}>
        {children}
        <input {...api.getHiddenInputProps()} />
      </label>
    </SwitchContext.Provider>
  );
}

function SwitchControl({ className }: { className?: string }) {
  const api = useSwitchContext();

  return (
    <div
      data-slot="switch"
        {...api.getControlProps()}
      className={twMerge([
        "group relative w-[var(--switch-width,3.5rem)] h-[var(--switch-height,1.5rem)] flex items-center p-[var(--switch-padding,0.25rem)] cursor-pointer",
        "[--color-frame-1-stroke:var(--switch-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_70%,transparent))]",
        "[--color-frame-1-fill:var(--switch-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        "data-[state=checked]:[--color-frame-1-stroke:var(--switch-frame-1-stroke,var(--color-primary))]",
        "data-[state=checked]:[--color-frame-1-fill:var(--switch-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
        className,
      ])}
    >
      <div className="absolute inset-0 z-[-1]">
        <Frame
          paths={presetFrames["switch"] ?? parsePaths(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","11","0"],["L","100% + 0","0"],["L","100% + 0","100% + 0"],["L","0","100% + 0"],["L","0","0% + 12"],["L","11","0"]]}]'
          )}
        />
      </div>
      <div
        data-slot="switch-thumb"
        {...api.getThumbProps()}
        className={twMerge([
          "relative w-1/2 h-[var(--switch-thumb-height,0.875rem)] z-[-1] -mb-px transition-all ms-0.5",
          "[--color-frame-1-stroke:var(--switch-thumb-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_80%,transparent))]",
          "[--color-frame-1-fill:var(--switch-thumb-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]",
          "group-data-[state=checked]:[--color-frame-1-stroke:var(--switch-thumb-frame-1-stroke,var(--color-primary))]",
          "group-data-[state=checked]:[--color-frame-1-fill:var(--switch-thumb-frame-1-fill,color-mix(in_oklab,var(--color-primary)_30%,transparent))]",
          "group-data-[state=checked]:ms-[47%] group-data-[state=checked]:drop-shadow-[0_0px_var(--switch-thumb-glow-size,20px)_var(--switch-thumb-glow-color,var(--color-primary))]",
        ])}
      >
        <Frame
          paths={presetFrames["switch-thumb"] ?? parsePaths(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","7","0"],["L","100% + 0","0"],["L","100% + 0","100% + 0"],["L","0","100% + 0"],["L","0","0% + 7"],["L","7","0"]]}]'
          )}
        />
      </div>
    </div>
  );
}

function SwitchLabel({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useSwitchContext();

  return (
    <span {...api.getLabelProps()} className={className}>
      {children}
    </span>
  );
}

export { SwitchRoot, SwitchControl, SwitchLabel };
