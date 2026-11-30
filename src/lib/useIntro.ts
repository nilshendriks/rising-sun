"use client";

import { useEffect, useState } from "react";

// Whether the main screen's intro (sun rising, names moving in,
// temperature revealed) has played in this visit. Module state: kept
// across client-side navigation, reset by a reload.
let introPlayed = false;

// True if the intro should play on this mount of the main screen. Read
// once per mount, so it doesn't change halfway through (the clock
// re-renders the cards every minute). The server and the first client
// render both see false, so hydration matches.
export function usePlayIntro(): boolean {
  const [playIntro] = useState(() => !introPlayed);
  useEffect(() => {
    introPlayed = true;
  }, []);
  return playIntro;
}
