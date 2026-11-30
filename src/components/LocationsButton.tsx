import Link from "next/link";
import { List } from "react-feather";
import styles from "./LocationsButton.module.css";

// Top right of the main screen: opens the locations list.
export default function LocationsButton() {
  return (
    <Link
      href="/locations"
      className={styles.LocationsButton}
      aria-label="Locations"
    >
      <List aria-hidden="true" />
    </Link>
  );
}
