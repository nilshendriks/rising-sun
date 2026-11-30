import styles from "./page.module.css";
import DataCredit from "@/components/DataCredit";
import LocationCards from "@/components/LocationCards";
import LocationsButton from "@/components/LocationsButton";
import MainScreen from "@/components/MainScreen";
import Sun from "@/components/Sun";

export default function Home() {
  return (
    <MainScreen className={styles.main}>
      <LocationsButton />
      <Sun>
        <LocationCards />
      </Sun>
      <DataCredit className={styles.credit} />
    </MainScreen>
  );
}
