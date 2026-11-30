export type Unit = "C" | "F";
export type HourCycle = "h12" | "h23";

export interface Preferences {
  unit: Unit;
  hourCycle: HourCycle;
}

// Regions that use Fahrenheit, each with a check that the device time
// zone fits the region. A language region alone isn't trusted: en-US is
// common outside the US, and plain "en" maximizes to US.
const FAHRENHEIT_REGIONS: Record<string, (timeZone: string) => boolean> = {
  US: isAmericas,
  BS: isAmericas,
  BZ: isAmericas,
  KY: isAmericas,
  PW: isPacific,
  FM: isPacific,
  MH: isPacific,
  LR: (timeZone) => timeZone === "Africa/Monrovia",
};

function isAmericas(timeZone: string): boolean {
  return timeZone.startsWith("America/") || timeZone === "Pacific/Honolulu";
}

function isPacific(timeZone: string): boolean {
  return timeZone.startsWith("Pacific/");
}

// The device's default unit and clock format, from its language (e.g.
// navigator.language) and IANA time zone. Pure, so any input can be
// tested.
export function devicePreferences(
  language: string,
  timeZone: string,
): Preferences {
  const region = new Intl.Locale(language).maximize().region ?? "";
  const fitsZone = FAHRENHEIT_REGIONS[region];

  if (!fitsZone) return { unit: "C", hourCycle: localeHourCycle(language) };
  if (fitsZone(timeZone)) {
    return { unit: "F", hourCycle: localeHourCycle(language) };
  }
  // A Fahrenheit language outside its region: treat it as no region.
  return { unit: "C", hourCycle: "h23" };
}

function localeHourCycle(language: string): HourCycle {
  const { hourCycle } = new Intl.DateTimeFormat(language, {
    hour: "numeric",
  }).resolvedOptions();
  if (hourCycle === "h11" || hourCycle === "h12") return "h12";
  return "h23"; // h23, h24, or unknown
}
