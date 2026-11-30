"use client";

import { useRef } from "react";
import { Check, Edit2, MoreHorizontal } from "react-feather";
import type { HourCycle, Unit } from "@/lib/preferences";
import {
  setHourCyclePreference,
  setUnitPreference,
  usePreferences,
} from "@/lib/usePreferences";
import styles from "./LocationsMenu.module.css";

const MENU_ID = "locations-menu";

const UNITS: { unit: Unit; symbol: string; name: string }[] = [
  { unit: "C", symbol: "°C", name: "Celsius" },
  { unit: "F", symbol: "°F", name: "Fahrenheit" },
];

const HOUR_CYCLES: { hourCycle: HourCycle; name: string }[] = [
  { hourCycle: "h12", name: "12-hour" },
  { hourCycle: "h23", name: "24-hour" },
];

interface Props {
  onEditList: () => void;
  autoFocus?: boolean; // e.g. when coming back from edit mode
}

// The ••• button (top right of the list page) and its menu: Edit List,
// °C / °F and 12-hour / 24-hour, with a check on the active choices. A native popover, so
// tapping outside or Escape closes it.
export default function LocationsMenu({ onEditList, autoFocus }: Props) {
  const preferences = usePreferences();
  const menuRef = useRef<HTMLDivElement>(null);

  function choose(action: () => void) {
    action();
    menuRef.current?.hidePopover();
  }

  return (
    <>
      <button
        type="button"
        className={styles.LocationsMenu__button}
        popoverTarget={MENU_ID}
        aria-label="More"
        aria-haspopup="menu"
        autoFocus={autoFocus}
      >
        <MoreHorizontal aria-hidden="true" />
      </button>
      <div
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        role="menu"
        aria-label="Locations options"
        className={styles.LocationsMenu__menu}
      >
        <button
          type="button"
          role="menuitem"
          className={styles.LocationsMenu__item}
          onClick={() => choose(onEditList)}
        >
          <span className={styles.LocationsMenu__check}>
            <Edit2 aria-hidden="true" />
          </span>
          <span className={styles.LocationsMenu__wide}>Edit List</span>
        </button>
        <div role="separator" className={styles.LocationsMenu__separator} />
        {UNITS.map(({ unit, symbol, name }) => {
          const checked = preferences?.unit === unit;
          return (
            <button
              key={unit}
              type="button"
              role="menuitemradio"
              aria-checked={checked}
              className={styles.LocationsMenu__item}
              onClick={() => choose(() => setUnitPreference(unit))}
            >
              <span className={styles.LocationsMenu__check}>
                {checked && <Check aria-hidden="true" />}
              </span>
              <span className={styles.LocationsMenu__symbol}>{symbol}</span>
              {name}
            </button>
          );
        })}
        <div role="separator" className={styles.LocationsMenu__separator} />
        {HOUR_CYCLES.map(({ hourCycle, name }) => {
          const checked = preferences?.hourCycle === hourCycle;
          return (
            <button
              key={hourCycle}
              type="button"
              role="menuitemradio"
              aria-checked={checked}
              className={styles.LocationsMenu__item}
              onClick={() => choose(() => setHourCyclePreference(hourCycle))}
            >
              <span className={styles.LocationsMenu__check}>
                {checked && <Check aria-hidden="true" />}
              </span>
              <span className={styles.LocationsMenu__wide}>{name}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
