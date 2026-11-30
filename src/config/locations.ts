export interface Location {
  id: string; // URL-safe slug, e.g. "tokyo"; also the card's DOM id
  name: string;
  lat: number;
  lon: number;
  timeZone: string; // IANA, e.g. "Asia/Tokyo"
}

export const locations: Location[] = [
  {
    id: "tokyo",
    name: "Tokyo",
    lat: 35.69,
    lon: 139.69,
    timeZone: "Asia/Tokyo",
  },
  {
    id: "amsterdam",
    name: "Amsterdam",
    lat: 52.37,
    lon: 4.89,
    timeZone: "Europe/Amsterdam",
  },
];
