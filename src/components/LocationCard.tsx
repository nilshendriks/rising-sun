"use client";

import { FC, useEffect, useState } from "react";
import TemperatureDisplay from "./TemperatureDisplay";
import moment from "moment-timezone";
import styles from "./LocationCard.module.css";
import DateTimeDisplay from "./DateTimeDisplay";
import { Sunrise, Sunset } from 'react-feather';
import type { Weather } from "@/lib/weather/types";

interface LocationCardProps {
  name: string;
  lat: number;
  lon: number;
  unit: string;
}

const LocationCard: FC<LocationCardProps> = ({ name, lat, lon, unit }) => {
  const [tempC, setTempC] = useState<number | undefined>(undefined);
  const [tempF, setTempF] = useState<number | undefined>(undefined);
  const [timezone, setTimezone] = useState<string>("");
  const [sunrise, setSunrise] = useState<string | null>(null);
  const [sunset, setSunset] = useState<string | null>(null);
  const [currentDeviceTime, setCurrentDeviceTime] = useState<string>(moment().format());
  const [showTemperature, setShowTemperature] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
        if (!response.ok) {
          throw new Error("Failed to fetch weather data");
        }
        const data: Weather = await response.json();
        setTempC(data.tempC);
        setTempF(data.tempF);
        setTimezone(data.timezone);
        setSunrise(data.sunrise);
        setSunset(data.sunset);

        // Show temperature after sun animation finishes
        const timer = setTimeout(() => setShowTemperature(true), 1000); // 1s matches SunBottomToCenter
        return () => clearTimeout(timer);

      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();

    // Update device time every second
    const interval = setInterval(() => {
      setCurrentDeviceTime(moment().format()); // Update current device time
    }, 1000);

    return () => clearInterval(interval); // Cleanup on unmount

  }, [lat, lon]);

  return (
    <div className={styles.LocationCard}>
      <p className={styles.LocationCard__location}>{name}</p>
      <div className={styles.LocationCard__time}>
        {timezone && <DateTimeDisplay dateTime={moment.tz(currentDeviceTime, timezone).format()} showDate={true} />}
      </div>
      {showTemperature && tempC !== undefined && (
        <TemperatureDisplay temp_c={tempC} temp_f={tempF} unit={unit} />
      )}
      <div className={styles.LocationCard__suninfo}>
        <div className={styles.LocationCard__sunrise}>
          <Sunrise /> <DateTimeDisplay dateTime={sunrise} />
        </div>
        <div className={styles.LocationCard__sunset}>
          <Sunset /> <DateTimeDisplay dateTime={sunset} />
        </div>
      </div>
    </div>
  );
};

export default LocationCard;
