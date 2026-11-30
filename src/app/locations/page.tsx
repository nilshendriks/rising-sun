import type { Metadata } from "next";
import DataCredit from "@/components/DataCredit";
import LocationsScreen from "@/components/LocationsScreen";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Locations – Rising Sun",
};

export default function LocationsPage() {
  return (
    <main className={styles.main}>
      <LocationsScreen />
      <DataCredit className={styles.credit} />
    </main>
  );
}
