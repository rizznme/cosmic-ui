import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";

function TableRoot({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div data-slot="table" className="relative isolate w-full overflow-x-auto px-[var(--table-padding-x,0px)] py-[var(--table-padding-y,0px)] text-[length:var(--table-text-size,inherit)] leading-[var(--table-line-height,inherit)] [--color-frame-1-stroke:var(--table-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--table-frame-1-fill,color-mix(in_oklab,var(--color-primary)_4%,transparent))]">
      <Frame
        className="-z-10"
        paths={presetFrames["table"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","1","1"],["L","100% - 1","1"],["L","100% - 1","100% - 1"],["L","1","100% - 1"],["L","1","1"]]}]'
        )}
      />
      <table className={twMerge(["w-full border-collapse", className])}>
        {children}
      </table>
    </div>
  );
}

function TableHeader({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return <thead className={twMerge(["border-b border-primary/30", className])}>{children}</thead>;
}

function TableBody({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <tbody className={twMerge(["[&_tr:last-child]:border-0", className])}>{children}</tbody>
  );
}

function TableFooter({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <tfoot className={twMerge(["border-t border-primary/30 font-medium", className])}>
      {children}
    </tfoot>
  );
}

function TableRow({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <tr className={twMerge(["border-b border-primary/10 hover:bg-primary/5", className])}>
      {children}
    </tr>
  );
}

function TableHead({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <th
      className={twMerge([
        "h-[var(--table-head-height,2.5rem)] px-[var(--table-cell-padding-x,1rem)] text-left align-middle font-medium text-foreground/70",
        className,
      ])}
    >
      {children}
    </th>
  );
}

function TableCell({
  children,
  className,
  colSpan,
}: React.PropsWithChildren<{ className?: string; colSpan?: number }>) {
  return (
    <td colSpan={colSpan} className={twMerge(["px-[var(--table-cell-padding-x,1rem)] py-[var(--table-cell-padding-y,0.625rem)] align-middle", className])}>
      {children}
    </td>
  );
}

function TableCaption({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return <caption className={twMerge(["mt-4 opacity-70", className])}>{children}</caption>;
}

export {
  TableRoot,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
};
