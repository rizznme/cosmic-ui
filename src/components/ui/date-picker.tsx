import { createContext, useContext, useEffect, useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X } from "lucide-react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as datePickerMachine from "@zag-js/date-picker";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";
import type { AnimatePreset } from "@/components/ui/animate";

const DatePickerContext = createContext<ReturnType<typeof datePickerMachine.connect> | null>(
  null
);

function useDatePickerContext() {
  const api = useContext(DatePickerContext);
  if (!api) throw new Error("DatePicker parts must be used within <DatePickerRoot>");
  return api;
}

// Zag counts days in UTC unless told otherwise, so east of UTC "today" (and the
// presets built on it) stays yesterday until UTC midnight: 07:00 in Jakarta.
// The days are the viewer's, unless a timeZone is passed.
const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function DatePickerRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<datePickerMachine.Props>>) {
  const service = useMachine(datePickerMachine.machine, { id: useId(), timeZone: localTimeZone(), ...rest });
  const api = datePickerMachine.connect(service, normalizeProps);

  return <DatePickerContext.Provider value={api}>{children}</DatePickerContext.Provider>;
}

// The input+trigger row used by the popover variants (Datepicker,
// Daterangepicker). A plain inline <DatePickerCalendar> (Calendar) has no
// use for this - there's no text value to type or popover to open.
function DatePickerControl({ className }: { className?: string }) {
  const api = useDatePickerContext();

  return (
    <div
      {...api.getControlProps()}
      data-slot="date-picker-control"
      className={twMerge([
        "relative isolate flex items-center gap-2 px-[var(--date-picker-control-padding-x,1rem)] py-[var(--date-picker-control-padding-y,0.625rem)] text-[length:var(--date-picker-control-text-size,inherit)] leading-[var(--date-picker-control-line-height,inherit)] w-fit [--color-frame-1-stroke:var(--date-picker-control-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-picker-control-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["date-picker-control"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
        )}
      />
      <input
        {...api.getInputProps({ index: 0 })}
        placeholder="Pick a date"
        className="outline-none bg-transparent w-28"
      />
      {api.selectionMode === "range" && (
        <>
          <span className="opacity-50">-</span>
          <input
            {...api.getInputProps({ index: 1 })}
            placeholder="Pick a date"
            className="outline-none bg-transparent w-28"
          />
        </>
      )}
      <button
        {...api.getClearTriggerProps()}
        className="opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="size-3.5" />
      </button>
      <button
        {...api.getTriggerProps()}
        className="opacity-70 hover:opacity-100 cursor-pointer"
      >
        <CalendarIcon className="size-4" />
      </button>
    </div>
  );
}

// Wraps <DatePickerCalendar> in a floating popover. getContentProps() already
// manages its own `hidden` state; only with an `animation` does presence take
// over, to keep it there while it plays out.
function DatePickerContent({
  children,
  className,
  animation,
}: React.PropsWithChildren<{
  className?: string;
  /** A preset from Animate to appear and disappear with. */
  animation?: AnimatePreset;
}>) {
  const api = useDatePickerContext();
  const positionerProps = api.getPositionerProps();
  const presence = usePresence(api.open, animation, "--date-picker-content-animation");

  return (
    <Portal>
      <div {...positionerProps} style={{ ...positionerProps.style, zIndex: 70 }}>
        <div
          {...api.getContentProps()}
          ref={presence.ref}
          {...(presence.animated ? { hidden: !presence.present } : {})}
          data-slot="date-picker-content"
          className={twMerge(["relative isolate outline-none px-[var(--date-picker-content-padding-x,0.5rem)] py-[var(--date-picker-content-padding-y,0.5rem)] [--color-frame-1-stroke:var(--date-picker-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-picker-content-frame-1-fill,var(--color-background))]", className])}
        >
          <Frame
            className="-z-10"
            paths={presetFrames["date-picker-content"] ?? parsePaths(
              '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
            )}
          />
          {children}
        </div>
      </div>
    </Portal>
  );
}

// The day grid, with a prev/next month header. This is the one part shared
// across Calendar (rendered inline, no popover), Datepicker (single selection,
// inside a popover), and Daterangepicker (range selection, inside a popover).
// `months` lays that many out side by side, for picking a range across them;
// give DatePickerRoot the same number as numOfMonths so the arrows move by it.
//
// Scoped to the day view only: Zag's machine also supports drilling into
// month/year picker views (view/minView/maxView, getMonthsGrid, etc.), left
// out here to keep this placeholder implementation a manageable size.
function DatePickerCalendar({ className, months = 1 }: { className?: string; months?: number }) {
  const api = useDatePickerContext();
  const shown = Array.from({ length: months }, (_, i) =>
    i === 0
      ? { weeks: api.weeks, visibleRange: api.visibleRange, title: api.visibleRangeText.start }
      : (() => {
          const offset = api.getOffset({ months: i });
          return { weeks: offset.weeks, visibleRange: offset.visibleRange, title: offset.visibleRangeText.start };
        })()
  );
  const arrow = "p-1 hover:bg-primary/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer";
  // Opened on a range, show the months it ends in: the latest days are the
  // ones most looked at. Zag would show the months it starts in.
  const end = api.value.length > 1 ? api.value[api.value.length - 1] : undefined;
  useEffect(() => {
    if (api.open && end) showEnd(api, end);
    // Only when it opens, so the arrows still move freely after.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api.open]);

  return (
    <div className={twMerge(["p-3 flex gap-6", className])}>
      {shown.map((month, m) => (
        <div key={m}>
          <div className="flex items-center justify-between gap-2 mb-3">
            {m === 0 ? (
              <button {...api.getPrevTriggerProps()} className={arrow}>
                <ChevronLeft className="size-4" />
              </button>
            ) : (
              <span className="size-6" />
            )}
            <span className="font-medium">{month.title}</span>
            {m === shown.length - 1 ? (
              <button {...api.getNextTriggerProps()} className={arrow}>
                <ChevronRight className="size-4" />
              </button>
            ) : (
              <span className="size-6" />
            )}
          </div>
          <table {...api.getTableProps({ view: "day", id: m ? `month-${m}` : undefined })} className="border-collapse">
            <thead {...api.getTableHeadProps()}>
              <tr {...api.getTableRowProps()}>
                {api.weekDays.map((day, i) => (
                  <th key={i} scope="col" className="text-xs opacity-50 font-normal pb-2 size-8">
                    {day.narrow}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody {...api.getTableBodyProps()}>
              {month.weeks.map((week, i) => (
                <tr key={i} {...api.getTableRowProps()}>
                  {week.map((value, j) =>
                    // Side by side, a day belongs to its own month only.
                    months > 1 && value.month !== month.visibleRange.start.month ? (
                      <td key={j} className="p-0.5" />
                    ) : (
                    <td key={j} {...api.getDayTableCellProps({ value, visibleRange: month.visibleRange })} className="text-center p-0.5">
                      <div
                        {...api.getDayTableCellTriggerProps({ value, visibleRange: month.visibleRange })}
                        className={twMerge([
                          "size-8 flex items-center justify-center cursor-pointer border border-transparent hover:border-primary/30",
                          "data-[selected]:bg-primary/20 data-[selected]:border-primary",
                          "data-[today]:border-primary/50",
                          "data-[in-range]:bg-primary/10",
                          "data-[outside-range]:opacity-30",
                          "data-[unavailable]:opacity-20 data-[unavailable]:pointer-events-none",
                          "data-[disabled]:opacity-20 data-[disabled]:pointer-events-none",
                        ])}
                      >
                        {value.day}
                      </div>
                    </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

type Api = ReturnType<typeof datePickerMachine.connect>;

/** Lay the months out so the last one shown is the one `end` is in. */
function showEnd(api: Api, end: datePickerMachine.DateValue) {
  api.setFocusedValue(api.numOfMonths > 1 ? end.subtract({ months: api.numOfMonths - 1 }) : end);
}

export { DatePickerRoot, DatePickerControl, DatePickerContent, DatePickerCalendar, useDatePickerContext, showEnd };
