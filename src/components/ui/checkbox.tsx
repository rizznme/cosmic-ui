import { createContext, useContext, useId } from "react";
import { twMerge } from "tailwind-merge";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as checkbox from "@zag-js/checkbox";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Check } from "lucide-react";

const CheckboxContext = createContext<ReturnType<typeof checkbox.connect> | null>(
  null
);

function useCheckboxContext() {
  const api = useContext(CheckboxContext);
  if (!api) throw new Error("Checkbox parts must be used within <CheckboxRoot>");
  return api;
}

function CheckboxRoot({
  children,
  className,
  ...rest
}: React.PropsWithChildren<Partial<checkbox.Props> & { className?: string }>) {
  const service = useMachine(checkbox.machine, { id: useId(), ...rest });
  const api = checkbox.connect(service, normalizeProps);

  return (
    <CheckboxContext.Provider value={api}>
      <label
        {...api.getRootProps()}
        className={twMerge(["flex gap-[var(--checkbox-label-gap,0.875rem)] items-center cursor-pointer", className])}
      >
        {children}
        <input {...api.getHiddenInputProps()} />
      </label>
    </CheckboxContext.Provider>
  );
}

function CheckboxLabel({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useCheckboxContext();

  return (
    <span {...api.getLabelProps()} className={twMerge(["order-2", className])}>
      {children}
    </span>
  );
}

function CheckboxControl({ className }: { className?: string }) {
  const api = useCheckboxContext();

  return (
    <div
      data-slot="checkbox"
        {...api.getControlProps()}
      className={twMerge([
        "group relative size-[var(--checkbox-size,1.25rem)] flex items-center justify-center data-[state=checked]:drop-shadow-[0_0px_var(--checkbox-glow-size,20px)_var(--checkbox-glow-color,var(--color-primary))]",
        "[--color-frame-1-stroke:var(--checkbox-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_80%,transparent))]",
        "[--color-frame-1-fill:var(--checkbox-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        className,
      ])}
    >
      <Frame
        paths={presetFrames["checkbox"] ?? parsePaths(
          '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","50% - 28.125%","0"],["L","50% + 28.125%","0"],["L","100% + 0","50% - 28.125%"],["L","100% + 0","50% + 28.125%"],["L","50% + 28.125%","100% - 0"],["L","50% - 28.125%","100% + 0"],["L","0","50% + 28.125%"],["L","0","50% - 28.125%"],["L","50% - 28.125%","0"]]}]'
        )}
      />
      <Check className="group-data-[state=checked]:opacity-100 opacity-0 size-[var(--checkbox-check-size,1.5rem)] mt-[min(0px,var(--checkbox-size,1.25rem)-var(--checkbox-check-size,1.5rem))] mr-[min(0px,(var(--checkbox-size,1.25rem)-var(--checkbox-check-size,1.5rem))*2)] stroke-[color:var(--checkbox-check-color,color-mix(in_oklab,var(--color-primary)_80%,transparent))] drop-shadow-[0_0px_2px_var(--color-primary)] transition-all duration-100" />
    </div>
  );
}

export { CheckboxRoot, CheckboxLabel, CheckboxControl };
