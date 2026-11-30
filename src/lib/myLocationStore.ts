import {
  parseStoredPosition,
  roundCoordinate,
  shouldRefreshPosition,
  type MyLocationState,
  type MyPosition,
} from "@/lib/myLocationState";

const POSITION_KEY = "rising-sun:myLocation";
const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 15 * 60_000,
};

// My Location in the browser. The location prompt only ever comes from
// requestMyLocation() (the "Use my location" button); on startup and
// when the app becomes visible again, a new position is only fetched
// when permission is already granted. No continuous tracking.

const SERVER_STATE: MyLocationState = { status: "checking", position: null };
let state: MyLocationState = SERVER_STATE;
let started = false;
let locating = false;
const listeners = new Set<() => void>();

function setState(next: MyLocationState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function readStoredPosition(): MyPosition | null {
  try {
    return parseStoredPosition(localStorage.getItem(POSITION_KEY));
  } catch {
    return null; // storage unavailable
  }
}

function storePosition(position: MyPosition | null) {
  try {
    if (position) localStorage.setItem(POSITION_KEY, JSON.stringify(position));
    else localStorage.removeItem(POSITION_KEY);
  } catch {
    // storage unavailable: the position lasts until reload
  }
}

// "granted", "denied", "prompt", or null without the Permissions API.
async function permissionState(): Promise<PermissionState | null> {
  try {
    if (!navigator.permissions) return null;
    const status = await navigator.permissions.query({ name: "geolocation" });
    return status.state;
  } catch {
    return null;
  }
}

// Gets a position. Interactive: from the button, may prompt; errors show
// as "denied" / "unavailable". Silent (permission already granted): a
// failure keeps the last position on screen if there is one.
function locate(interactive: boolean) {
  if (locating) return;
  if (!("geolocation" in navigator)) {
    setState({ status: "unavailable", position: state.position });
    return;
  }
  locating = true;
  if (interactive || !state.position) {
    setState({
      status: interactive ? "locating" : "checking",
      position: state.position,
    });
  }

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      locating = false;
      const position = {
        lat: roundCoordinate(coords.latitude),
        lon: roundCoordinate(coords.longitude),
        updatedAt: Date.now(),
      };
      storePosition(position);
      setState({ status: "ready", position });
    },
    (error) => {
      locating = false;
      if (error.code === error.PERMISSION_DENIED) {
        storePosition(null); // permission withdrawn: forget the position
        setState({ status: "denied", position: null });
      } else if (!interactive && state.position) {
        setState({ status: "ready", position: state.position });
      } else {
        setState({ status: "unavailable", position: state.position });
      }
    },
    POSITION_OPTIONS,
  );
}

async function start() {
  const stored = readStoredPosition();
  if (stored) setState({ status: "ready", position: stored });

  const permission = await permissionState();
  if (permission === "granted") {
    locate(false);
  } else if (permission === "denied") {
    storePosition(null);
    setState({ status: "denied", position: null });
  } else if (!stored) {
    setState({ status: "idle", position: null }); // "prompt" or unknown
  }

  document.addEventListener("visibilitychange", onVisibilityChange);
}

async function onVisibilityChange() {
  if (document.visibilityState !== "visible") return;
  const { position } = state;
  if (!position || !shouldRefreshPosition(position.updatedAt, Date.now())) {
    return;
  }
  if ((await permissionState()) === "granted") locate(false);
}

// From the "Use my location" / "Try again" buttons: may show the
// browser's location prompt.
export function requestMyLocation() {
  locate(true);
}

export function getMyLocationState(): MyLocationState {
  return state;
}

// On the server (prerender) and during hydration.
export function getServerMyLocationState(): MyLocationState {
  return SERVER_STATE;
}

export function subscribeToMyLocation(onChange: () => void) {
  listeners.add(onChange);
  if (!started) {
    started = true;
    start();
  }
  return () => {
    listeners.delete(onChange);
  };
}
