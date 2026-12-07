import type * as datePickerMachine from "@zag-js/date-picker";

type Api = ReturnType<typeof datePickerMachine.connect>;

/** Lay the months out so the last one shown is the one `end` is in. */
function showEnd(api: Api, end: datePickerMachine.DateValue) {
  api.setFocusedValue(api.numOfMonths > 1 ? end.subtract({ months: api.numOfMonths - 1 }) : end);
}

export { showEnd };
