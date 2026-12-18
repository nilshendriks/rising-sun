import { Navigation } from "react-feather";
import type { Location } from "@/config/locations";
import styles from "./PageDots.module.css";

interface Props {
  locations: Location[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

// Bottom of the main screen: one dot per card, like the iOS page
// control; My Location's is an arrow. Tapping one goes to its card.
// Nothing with only one card.
export default function PageDots({ locations, activeIndex, onSelect }: Props) {
  if (locations.length < 2) return null;

  return (
    <nav className={styles.PageDots} aria-label="Places">
      {locations.map((location, index) => (
        <button
          key={location.id}
          type="button"
          className={styles.PageDots__button}
          aria-label={location.name}
          aria-current={index === activeIndex ? "true" : undefined}
          onClick={() => onSelect(index)}
        >
          {location.kind === "current" ? (
            <Navigation
              className={styles.PageDots__arrow}
              size={10}
              aria-hidden="true"
            />
          ) : (
            <span className={styles.PageDots__dot} />
          )}
        </button>
      ))}
    </nav>
  );
}
