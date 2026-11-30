"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "react-feather";
import styles from "./LocationSearch.module.css";

interface Props {
  query: string;
  onQueryChange: (query: string) => void;
  onCancel: () => void; // clear the query and show the list again
}

// The search field, fixed at the bottom of the list page. While focused
// it sits just above the on-screen keyboard: fixed elements stay at the
// bottom of the layout viewport (behind the iPhone keyboard), so it's
// lifted by the part of the layout viewport the visual viewport doesn't
// show.
export default function LocationSearch({
  query,
  onQueryChange,
  onCancel,
}: Props) {
  const barRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  // /locations?search=1 ("Add a place" on My Location's card): start in
  // the search field.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("search")) {
      inputRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    const bar = barRef.current;
    if (!focused || !viewport || !bar) return;

    function update() {
      const hidden =
        window.innerHeight - viewport!.height - viewport!.offsetTop;
      bar!.style.setProperty("--keyboard-offset", `${Math.max(0, hidden)}px`);
      bar!.toggleAttribute("data-keyboard", hidden > 0);
    }

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      bar.style.removeProperty("--keyboard-offset");
      bar.removeAttribute("data-keyboard");
    };
  }, [focused]);

  function cancel() {
    inputRef.current?.blur();
    onCancel();
  }

  return (
    <form
      ref={barRef}
      role="search"
      className={styles.LocationSearch}
      onSubmit={(event) => {
        event.preventDefault();
        inputRef.current?.blur(); // "Search" on the keyboard: hide it
      }}
    >
      <label className={styles.LocationSearch__field}>
        <Search aria-hidden="true" className={styles.LocationSearch__icon} />
        <input
          ref={inputRef}
          type="search"
          className={styles.LocationSearch__input}
          placeholder="Search for a city"
          aria-label="Search for a city"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancel();
            }
          }}
        />
      </label>
      {(focused || query !== "") && (
        <button
          type="button"
          className={styles.LocationSearch__cancel}
          // Keep the field focused until the click lands (iOS).
          onMouseDown={(event) => event.preventDefault()}
          onClick={cancel}
        >
          Cancel
        </button>
      )}
    </form>
  );
}
