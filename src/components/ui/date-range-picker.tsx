import { twMerge } from "tailwind-merge";
import { Calendar as CalendarIcon, Check, ChevronDown } from "lucide-react";
import * as datePickerMachine from "@zag-js/date-picker";
import { Frame, parsePaths } from "@/components/ui/frame";
import { presetFrames } from "@/components/ui/preset";
import { Portal } from "@/components/ui/portal";
import { usePresence } from "@/components/ui/presence";
import type { AnimatePreset } from "@/components/ui/animate";
import { DatePickerCalendar, DatePickerRoot, showEnd, useDatePickerContext } from "@/components/ui/date-picker";

// A button that opens two months side by side, with named ranges down the left:
// the period filter of a dashboard. Built on the Date Picker's machine, with a
// look of its own (its button and its panel are designed apart from the Date
// Picker's field and calendar).

type Api = ReturnType<typeof datePickerMachine.connect>;

// Ranges with a name, for picking one in a click. Zag knows most of them by
// name; "today" and "yesterday" are worked out from today.
type DateRangePreset = { label: string; value: datePickerMachine.DateRangePreset | "today" | "yesterday" };

const RANGE_PRESETS: DateRangePreset[] = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 days", value: "last7Days" },
  { label: "Last 30 days", value: "last30Days" },
  { label: "This month", value: "thisMonth" },
  { label: "Last month", value: "lastMonth" },
  { label: "Last 90 days", value: "last90Days" },
  { label: "This year", value: "thisYear" },
];

function presetRange(api: Api, value: DateRangePreset["value"]): datePickerMachine.DateValue[] {
  if (value !== "today" && value !== "yesterday") return api.getRangePresetValue(value);
  const today = api.getRangePresetValue("last7Days")[1];
  const day = value === "today" ? today : today.subtract({ days: 1 });
  return [day, day];
}

function pickedPreset(api: Api, presets: DateRangePreset[]) {
  const now = api.value.map(String).join();
  return now ? presets.find((p) => presetRange(api, p.value).map(String).join() === now) : undefined;
}

function DateRangePickerRoot({
  months = 2,
  children,
  ...rest
}: React.PropsWithChildren<Partial<datePickerMachine.Props> & { months?: number }>) {
  return (
    <DatePickerRoot selectionMode="range" numOfMonths={months} {...rest}>
      {children}
    </DatePickerRoot>
  );
}

// The name of the range, when it is one of the presets, and its first and last day.
function DateRangePickerTrigger({
  presets = RANGE_PRESETS,
  placeholder = "Pick dates",
  className,
}: {
  presets?: DateRangePreset[];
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

  // The control is what the panel is placed against.
  return (
    <div {...api.getControlProps()} className="w-fit">
    <button
      {...api.getTriggerProps()}
      data-slot="date-range-picker-trigger"
      className={twMerge([
        "relative isolate flex items-center gap-2 px-[var(--date-range-picker-trigger-padding-x,1rem)] py-[var(--date-range-picker-trigger-padding-y,0.625rem)] text-[length:var(--date-range-picker-trigger-text-size,inherit)] leading-[var(--date-range-picker-trigger-line-height,inherit)] w-fit cursor-pointer [--color-frame-1-stroke:var(--date-range-picker-trigger-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-range-picker-trigger-frame-1-fill,color-mix(in_oklab,var(--color-primary)_10%,transparent))]",
        className,
      ])}
    >
      <Frame
        className="-z-10"
        paths={presetFrames["date-range-picker-trigger"] ?? parsePaths(
          '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
        )}
      />
      <CalendarIcon className="size-4 opacity-70" />
      {picked && <span>{picked.label}</span>}
      <span className={picked || !start ? "opacity-60" : ""}>{range || placeholder}</span>
      <ChevronDown className="size-4 opacity-70" />
    </button>
    </div>
  );
}

function DateRangePickerPresets({
  presets = RANGE_PRESETS,
  title = "Range",
  className,
}: {
  presets?: DateRangePreset[];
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
            // Show the months the range ends in, as the latest days are the
            // ones most looked at.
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

// The panel: the named ranges, then the months. Pass children to lay it out
// your own way.
function DateRangePickerContent({
  presets = RANGE_PRESETS,
  hint = "Or pick a first and last day on the calendar.",
  className,
  animation,
  children,
}: React.PropsWithChildren<{
  presets?: DateRangePreset[] | false;
  hint?: string | false;
  className?: string;
  /** A preset from Animate to appear and disappear with. */
  animation?: AnimatePreset;
}>) {
  const api = useDatePickerContext();
  const positionerProps = api.getPositionerProps();
  const presence = usePresence(api.open, animation, "--date-range-picker-content-animation");

  return (
    <Portal>
      <div {...positionerProps} style={{ ...positionerProps.style, zIndex: 70 }}>
        <div
          {...api.getContentProps()}
          ref={presence.ref}
          {...(presence.animated ? { hidden: !presence.present } : {})}
          data-slot="date-range-picker-content"
          className={twMerge([
            "relative isolate outline-none flex flex-col sm:flex-row px-[var(--date-range-picker-content-padding-x,0rem)] py-[var(--date-range-picker-content-padding-y,0rem)] [--color-frame-1-stroke:var(--date-range-picker-content-frame-1-stroke,color-mix(in_oklab,var(--color-primary)_30%,transparent))] [--color-frame-1-fill:var(--date-range-picker-content-frame-1-fill,var(--color-background))]",
            className,
          ])}
        >
          <Frame
            className="-z-10"
            paths={presetFrames["date-range-picker-content"] ?? parsePaths(
              '[{"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100%","0"],["L","100%","100%"],["L","0","100%"],["L","0","0"]]}]'
            )}
          />
          {children ?? (
            <>
              {presets && (
                <DateRangePickerPresets
                  presets={presets}
                  className="sm:w-48 border-b sm:border-b-0 sm:border-e border-[var(--color-frame-1-stroke)]"
                />
              )}
              <div className="flex flex-col">
                <DatePickerCalendar months={api.numOfMonths} />
                {hint && <p className="px-3 pb-3 text-xs opacity-60">{hint}</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </Portal>
  );
}

/** The whole picker in one: a button, and the panel it opens. */
function DateRangePicker({
  presets = RANGE_PRESETS,
  placeholder,
  hint,
  className,
  ...rest
}: Partial<datePickerMachine.Props> & {
  months?: number;
  /** The named ranges, or false for the calendar alone (for dates ahead, which the named ranges don't cover). */
  presets?: DateRangePreset[] | false;
  placeholder?: string;
  hint?: string | false;
  className?: string;
}) {
  return (
    <DateRangePickerRoot {...rest}>
      <DateRangePickerTrigger presets={presets || []} placeholder={placeholder} className={className} />
      <DateRangePickerContent presets={presets} hint={hint} />
    </DateRangePickerRoot>
  );
}

export {
  DateRangePicker,
  DateRangePickerRoot,
  DateRangePickerTrigger,
  DateRangePickerContent,
  DateRangePickerPresets,
  RANGE_PRESETS,
};
export type { DateRangePreset };
