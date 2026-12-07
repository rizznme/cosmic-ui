import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Minus, Plus } from "lucide-react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as numberInputMachine from "@zag-js/number-input";

const NumberInputContext = createContext<ReturnType<
  typeof numberInputMachine.connect
> | null>(null);

function useNumberInputContext() {
  const api = useContext(NumberInputContext);
  if (!api) throw new Error("NumberInput parts must be used within <NumberInputRoot>");
  return api;
}

function NumberInputRoot({
  children,
  className,
  ...rest
}: React.PropsWithChildren<
  Partial<numberInputMachine.Props> & { className?: string }
>) {
  const service = useMachine(numberInputMachine.machine, { id: useId(), ...rest });
  const api = numberInputMachine.connect(service, normalizeProps);

  return (
    <NumberInputContext.Provider value={api}>
      <div {...api.getRootProps()} className={twMerge(["flex flex-col gap-2", className])}>
        {children}
      </div>
    </NumberInputContext.Provider>
  );
}

function NumberInputLabel({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useNumberInputContext();

  return (
    <label {...api.getLabelProps()} className={className}>
      {children}
    </label>
  );
}

function NumberInputControl({ className }: { className?: string }) {
  const api = useNumberInputContext();

  return (
    <div
      {...api.getControlProps()}
      data-slot="number-input-control"
      className={twMerge([
        "relative isolate flex items-center w-fit text-[length:var(--number-input-control-text-size,inherit)] leading-[var(--number-input-control-line-height,inherit)] [--color-frame-1-stroke:var(--number-input-control-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--number-input-control-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["number-input-control"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      <button
        {...api.getDecrementTriggerProps()}
        className="px-3 py-2.5 hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none"
      >
        <Minus className="size-3.5" />
      </button>
      <input
        {...api.getInputProps()}
        className="w-16 text-center outline-none bg-transparent py-2.5"
      />
      <button
        {...api.getIncrementTriggerProps()}
        className="px-3 py-2.5 hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export { NumberInputRoot, NumberInputLabel, NumberInputControl };
