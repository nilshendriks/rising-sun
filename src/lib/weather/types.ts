export interface Weather {
  timezone: string; // IANA, e.g. "Asia/Tokyo"
  tempC: number;
  tempF: number;
  feelsLikeC: number;
  feelsLikeF: number;
  sunrise: string; // ISO 8601 with offset
  sunset: string; // ISO 8601 with offset
}
