const temperatureFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
  signDisplay: "negative", // -0.4 shows as "0", not "-0"
});

// Whole degrees, for display only: 9.5 -> "10", -2.5 -> "-3".
export function formatTemperature(value: number): string {
  return temperatureFormat.format(value);
}
