import styles from "./page.module.css";
import LocationCard from "@/components/LocationCard";
import { locations } from "@/config/locations";

export default function Home() {
  return (
    <main className={styles.main}>
      <div id="sun">
        <svg width="50vmin" height="50vmin" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25vmin" cy="25vmin" r="25vmin"></circle>
        </svg>
      </div>

      <div className={styles.GridCards}>
        {locations.map((location) => (
          <LocationCard key={location.name} location={location} />
        ))}
      </div>
      <div id="fake-sun">
        <svg width="50vmin" height="50vmin" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25vmin" cy="25vmin" r="25vmin" fill="white"></circle>
        </svg>
      </div>
      <footer className={styles.footer}>
        Weather data by{" "}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open-Meteo.com
        </a>{" "}
        (
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY 4.0
        </a>
        )
      </footer>
    </main>
  );
}
