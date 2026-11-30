import styles from "./page.module.css";
import DataCredit from "@/components/DataCredit";
import LocationCards from "@/components/LocationCards";
import LocationsButton from "@/components/LocationsButton";
import MainScreen from "@/components/MainScreen";

export default function Home() {
  return (
    <MainScreen className={styles.main}>
      <LocationsButton />
      <div id="sun">
        <svg width="50vmin" height="50vmin" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25vmin" cy="25vmin" r="25vmin"></circle>
        </svg>
      </div>

      <LocationCards />
      <div id="fake-sun">
        <svg width="50vmin" height="50vmin" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25vmin" cy="25vmin" r="25vmin" fill="white"></circle>
        </svg>
      </div>
      <DataCredit className={styles.credit} />
    </MainScreen>
  );
}
