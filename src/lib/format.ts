import type { HourCycle, Unit } from "@/lib/preferences";

const temperatureFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
  signDisplay: "negative", // -0.4 shows as "0", not "-0"
});

const UNIT_NAMES: Record<Unit, string> = { C: "Celsius", F: "Fahrenheit" };

// Whole degrees, for display only: 9.5 -> "10", -2.5 -> "-3".
export function formatTemperature(value: number): string {
  return temperatureFormat.format(value);
}

// For accessible labels: 7 -> "7 degrees Celsius", 1 -> "1 degree ...".
export function temperatureLabel(value: number, unit: Unit): string {
  const formatted = formatTemperature(value);
  const degrees =
    formatted === "1" || formatted === "-1" ? "degree" : "degrees";
  return `${formatted} ${degrees} ${UNIT_NAMES[unit]}`;
}

// Time in a zone: "18:45" (h23) or "6:45 PM" (h12); with the date
// "Nov 30, 18:45" or "Nov 30, 6:45 PM".
export function formatTime(
  date: Date,
  timeZone: string,
  hourCycle: HourCycle,
  showDate = false,
): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    ...(showDate && { month: "short", day: "2-digit" }),
    hour: hourCycle === "h23" ? "2-digit" : "numeric",
    minute: "2-digit",
    hourCycle,
  }).format(date);
}
