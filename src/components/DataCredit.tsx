import styles from "./DataCredit.module.css";

interface Props {
  className?: string; // for placement by the page
}

// The Open-Meteo credit with licence link, on every screen with weather.
export default function DataCredit({ className }: Props) {
  return (
    <footer
      className={
        className ? `${styles.DataCredit} ${className}` : styles.DataCredit
      }
    >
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
  );
}
