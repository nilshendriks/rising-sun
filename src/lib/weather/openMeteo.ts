import type { Weather } from "@/lib/weather/types";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const CACHE_SECONDS = 600;

// The parts of the Open-Meteo forecast response we use.
interface OpenMeteoResponse {
  timezone: string;
  utc_offset_seconds: number;
  current: {
    temperature_2m: number;
    apparent_temperature: number;
  };
  daily: {
    sunrise: string[]; // local time without offset, e.g. "2026-11-30T06:31"
    sunset: string[];
  };
}

export async function getWeather(lat: number, lon: number): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,apparent_temperature",
    daily: "sunrise,sunset",
    timezone: "auto",
    forecast_days: "1",
  });

  const response = await fetch(`${FORECAST_URL}?${params}`, {
    next: { revalidate: CACHE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`Open-Meteo request failed: ${response.status}`);
  }
  const data: OpenMeteoResponse = await response.json();

  const offset = formatUtcOffset(data.utc_offset_seconds);

  return {
    timezone: data.timezone,
    tempC: data.current.temperature_2m,
    tempF: toFahrenheit(data.current.temperature_2m),
    feelsLikeC: data.current.apparent_temperature,
    feelsLikeF: toFahrenheit(data.current.apparent_temperature),
    sunrise: `${data.daily.sunrise[0]}:00${offset}`,
    sunset: `${data.daily.sunset[0]}:00${offset}`,
  };
}

function toFahrenheit(celsius: number): number {
  return Math.round(((celsius * 9) / 5 + 32) * 10) / 10;
}

// 32400 -> "+09:00", -12600 -> "-03:30"
function formatUtcOffset(seconds: number): string {
  const sign = seconds < 0 ? "-" : "+";
  const totalMinutes = Math.abs(seconds) / 60;
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  return `${sign}${hours}:${minutes}`;
}
