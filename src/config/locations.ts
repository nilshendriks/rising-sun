export interface Location {
  name: string;
  lat: number;
  lon: number;
  unit: "C" | "F";
}

export const locations: Location[] = [
  { name: "Tokyo", lat: 35.69, lon: 139.69, unit: "C" },
  { name: "Amsterdam", lat: 52.37, lon: 4.89, unit: "C" },
];
