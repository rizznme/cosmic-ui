import type * as datePickerMachine from "@zag-js/date-picker";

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

export { RANGE_PRESETS, presetRange, pickedPreset, showEnd };
export type { DatePickerPreset };
