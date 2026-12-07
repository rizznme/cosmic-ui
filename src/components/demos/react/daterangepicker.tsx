import {
  DatePickerRoot,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerCalendar,
  DatePickerPresets,
} from "@/components/ui/date-picker";

function DaterangepickerDemo() {
  return (
    <DatePickerRoot selectionMode="range" numOfMonths={2}>
      <DatePickerTrigger />
      <DatePickerContent className="flex flex-col sm:flex-row p-0">
        <DatePickerPresets className="sm:w-48 border-b sm:border-b-0 sm:border-e border-primary/20" />
        <div className="flex flex-col">
          <DatePickerCalendar months={2} />
          <p className="px-3 pb-3 text-xs opacity-60">Or pick a first and last day on the calendar.</p>
        </div>
      </DatePickerContent>
    </DatePickerRoot>
  );
}

export { DaterangepickerDemo };
