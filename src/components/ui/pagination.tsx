import { useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as paginationMachine from "@zag-js/pagination";

function ItemFrame() {
  return (
    <Frame
      className="-z-10"
      paths={presetFrames["pagination-item"] ?? parsePaths(
        '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
      )}
    />
  );
}

function Pagination({
  className,
  ...rest
}: Partial<paginationMachine.Props> & { className?: string }) {
  const service = useMachine(paginationMachine.machine, { id: useId(), ...rest });
  const api = paginationMachine.connect(service, normalizeProps);

  return (
    <div {...api.getRootProps()} className={twMerge(["flex items-center gap-1.5", className])}>
      <button
        {...api.getPrevTriggerProps()}
        data-slot="pagination-item"
        className="relative isolate size-[var(--pagination-item-size,2rem)] text-[length:var(--pagination-item-text-size,inherit)] leading-[var(--pagination-item-line-height,inherit)] flex items-center justify-center hover:bg-primary/10 [--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--pagination-item-frame-1-fill,transparent)] data-[selected]:[--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,var(--color-primary))] data-[selected]:[--color-frame-1-fill:var(--pagination-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))] disabled:opacity-30 disabled:pointer-events-none"
      >
        <ItemFrame />
        <ChevronLeft className="size-4" />
      </button>
      {api.pages.map((page, i) =>
        page.type === "page" ? (
          <button
            key={i}
            {...api.getItemProps(page)}
            data-slot="pagination-item"
            className="relative isolate size-[var(--pagination-item-size,2rem)] text-[length:var(--pagination-item-text-size,inherit)] leading-[var(--pagination-item-line-height,inherit)] flex items-center justify-center hover:bg-primary/10 [--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--pagination-item-frame-1-fill,transparent)] data-[selected]:[--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,var(--color-primary))] data-[selected]:[--color-frame-1-fill:var(--pagination-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))]"
          >
            <ItemFrame />
            {page.value}
          </button>
        ) : (
          <span
            key={i}
            {...api.getEllipsisProps({ index: i })}
            className="size-[var(--pagination-item-size,2rem)] flex items-center justify-center"
          >
            &#8230;
          </span>
        )
      )}
      <button
        {...api.getNextTriggerProps()}
        data-slot="pagination-item"
        className="relative isolate size-[var(--pagination-item-size,2rem)] text-[length:var(--pagination-item-text-size,inherit)] leading-[var(--pagination-item-line-height,inherit)] flex items-center justify-center hover:bg-primary/10 [--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--pagination-item-frame-1-fill,transparent)] data-[selected]:[--color-frame-1-stroke:var(--pagination-item-frame-1-stroke,var(--color-primary))] data-[selected]:[--color-frame-1-fill:var(--pagination-item-frame-1-fill,color-mix(in_oklab,var(--color-primary)_20%,transparent))] disabled:opacity-30 disabled:pointer-events-none"
      >
        <ItemFrame />
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

export { Pagination };
