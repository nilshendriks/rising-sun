"use client";

import { useRef } from "react";
import { Check, MoreHorizontal } from "react-feather";
import type { Unit } from "@/lib/preferences";
import { setUnitPreference, usePreferences } from "@/lib/usePreferences";
import styles from "./UnitMenu.module.css";

const MENU_ID = "unit-menu";

const OPTIONS: { unit: Unit; symbol: string; name: string }[] = [
  { unit: "C", symbol: "°C", name: "Celsius" },
  { unit: "F", symbol: "°F", name: "Fahrenheit" },
];

// The ••• button (top right) and its menu: °C / °F, check on the active
// unit. A native popover, so tapping outside or Escape closes it.
export default function UnitMenu() {
  const preferences = usePreferences();
  const menuRef = useRef<HTMLDivElement>(null);

  function choose(unit: Unit) {
    setUnitPreference(unit);
    menuRef.current?.hidePopover();
  }

  return (
    <>
      <button
        type="button"
        className={styles.UnitMenu__button}
        popoverTarget={MENU_ID}
        aria-label="More"
        aria-haspopup="menu"
      >
        <MoreHorizontal aria-hidden="true" />
      </button>
      <div
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        role="menu"
        aria-label="Temperature unit"
        className={styles.UnitMenu__menu}
      >
        {OPTIONS.map(({ unit, symbol, name }) => {
          const checked = preferences?.unit === unit;
          return (
            <button
              key={unit}
              type="button"
              role="menuitemradio"
              aria-checked={checked}
              className={styles.UnitMenu__item}
              onClick={() => choose(unit)}
            >
              <span className={styles.UnitMenu__check}>
                {checked && <Check aria-hidden="true" />}
              </span>
              <span className={styles.UnitMenu__symbol}>{symbol}</span>
              {name}
            </button>
          );
        })}
      </div>
    </>
  );
}
