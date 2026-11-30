import type { Metadata } from "next";
import DataCredit from "@/components/DataCredit";
import LocationsList from "@/components/LocationsList";
import UnitMenu from "@/components/UnitMenu";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Locations – Rising Sun",
};

export default function LocationsPage() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Locations</h1>
        <UnitMenu />
      </header>
      <LocationsList />
      <DataCredit className={styles.credit} />
    </main>
  );
}
