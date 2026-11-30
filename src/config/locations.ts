export interface Location {
  name: string;
  lat: number;
  lon: number;
  timeZone: string; // IANA, e.g. "Asia/Tokyo"
}

export const locations: Location[] = [
  { name: "Tokyo", lat: 35.69, lon: 139.69, timeZone: "Asia/Tokyo" },
  {
    name: "Amsterdam",
    lat: 52.37,
    lon: 4.89,
    timeZone: "Europe/Amsterdam",
  },
];
