import { createContext, useContext, useEffect, useId } from "react";
import { twMerge } from "tailwind-merge";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Calendar as CalendarIcon, X } from "lucide-react";
import { useMachine, normalizeProps } from "@zag-js/react";
import * as datePickerMachine from "@zag-js/date-picker";
import { Portal } from "@/components/ui/portal";

const DatePickerContext = createContext<ReturnType<typeof datePickerMachine.connect> | null>(
  null
);

function useDatePickerContext() {
  const api = useContext(DatePickerContext);
  if (!api) throw new Error("DatePicker parts must be used within <DatePickerRoot>");
  return api;
}

function DatePickerRoot({
  children,
  ...rest
}: React.PropsWithChildren<Partial<datePickerMachine.Props>>) {
  const service = useMachine(datePickerMachine.machine, { id: useId(), ...rest });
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
// manages its own `hidden` state, so unlike Dialog/Combobox this doesn't need
// a separate presence hook for an exit animation.
function DatePickerContent({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  const api = useDatePickerContext();
  const positionerProps = api.getPositionerProps();

  return (
    <Portal>
      <div {...positionerProps} style={{ ...positionerProps.style, zIndex: 70 }}>
        <div
          {...api.getContentProps()}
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
      ? { weeks: api.weeks, visibleRange: api.visibleRange, title: months > 1 ? api.visibleRangeText.start : api.visibleRangeText.formatted }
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

// Ranges with a name, for picking one in a click. Zag knows most of them by
// name; "today" and "yesterday" are worked out from today.
type DatePickerPreset = { label: string; value: datePickerMachine.DateRangePreset | "today" | "yesterday" };

const RANGE_PRESETS: DatePickerPreset[] = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 days", value: "last7Days" },
  { label: "Last 30 days", value: "last30Days" },
  { label: "This month", value: "thisMonth" },
  { label: "Last month", value: "lastMonth" },
  { label: "Last 90 days", value: "last90Days" },
  { label: "This year", value: "thisYear" },
];

type Api = ReturnType<typeof datePickerMachine.connect>;

function presetRange(api: Api, value: DatePickerPreset["value"]): datePickerMachine.DateValue[] {
  if (value !== "today" && value !== "yesterday") return api.getRangePresetValue(value);
  const today = api.getRangePresetValue("last7Days")[1];
  const day = value === "today" ? today : today.subtract({ days: 1 });
  return [day, day];
}

/** Lay the months out so the last one shown is the one `end` is in. */
function showEnd(api: Api, end: datePickerMachine.DateValue) {
  api.setFocusedValue(api.numOfMonths > 1 ? end.subtract({ months: api.numOfMonths - 1 }) : end);
}

function pickedPreset(api: Api, presets: DatePickerPreset[]) {
  const now = api.value.map(String).join();
  return now ? presets.find((p) => presetRange(api, p.value).map(String).join() === now) : undefined;
}

function DatePickerPresets({
  presets = RANGE_PRESETS,
  title = "Range",
  className,
}: {
  presets?: DatePickerPreset[];
  title?: string;
  className?: string;
}) {
  const api = useDatePickerContext();
  const picked = pickedPreset(api, presets);

  return (
    <div className={twMerge(["flex flex-col gap-1 p-3", className])}>
      <div className="px-3 pb-1 text-xs opacity-50">{title}</div>
      {presets.map((preset) => {
        const range = presetRange(api, preset.value);
        const props = api.getPresetTriggerProps({ value: range });
        return (
        <button
          key={preset.label}
          {...props}
          // Show the months the range ends in, as the latest days are the ones
          // most looked at.
          onClick={(e) => {
            props.onClick?.(e);
            showEnd(api, range[range.length - 1]);
          }}
          data-selected={picked === preset ? "" : undefined}
          className="flex items-center justify-between gap-3 h-9 px-3 text-start cursor-pointer hover:bg-primary/10 data-[selected]:bg-primary/20"
        >
          {preset.label}
          {picked === preset && <Check className="size-4" />}
        </button>
        );
      })}
    </div>
  );
}

// The button that opens a range picker: the name of the range, when it is
// one of the presets, and its first and last day. It wears the Field's frame.
function DatePickerTrigger({
  presets = RANGE_PRESETS,
  placeholder = "Pick dates",
  className,
}: {
  presets?: DatePickerPreset[];
  placeholder?: string;
  className?: string;
}) {
  const api = useDatePickerContext();
  const picked = pickedPreset(api, presets);
  const [start, end] = api.value;
  const day = (value: datePickerMachine.DateValue, year: boolean) =>
    new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" }).format(
      value.toDate("UTC")
    );
  const range = start ? (end && end.compare(start) !== 0 ? `${day(start, start.year !== end.year)} - ${day(end, true)}` : day(start, true)) : "";

  return (
    <button
      {...api.getTriggerProps()}
      data-slot="date-picker-control"
      className={twMerge([
        "relative isolate flex items-center gap-2 px-[var(--date-picker-control-padding-x,1rem)] py-[var(--date-picker-control-padding-y,0.625rem)] text-[length:var(--date-picker-control-text-size,inherit)] leading-[var(--date-picker-control-line-height,inherit)] w-fit cursor-pointer [--color-frame-1-stroke:var(--date-picker-control-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-picker-control-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["date-picker-control"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
        )}
      />
      <CalendarIcon className="size-4 opacity-70" />
      {picked && <span>{picked.label}</span>}
      <span className={picked ? "opacity-60" : start ? "" : "opacity-60"}>{range || placeholder}</span>
      <ChevronDown className="size-4 opacity-70" />
    </button>
  );
}

export { DatePickerRoot, DatePickerControl, DatePickerTrigger, DatePickerContent, DatePickerCalendar, DatePickerPresets, RANGE_PRESETS };
export type { DatePickerPreset };
