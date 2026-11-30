import type { HourCycle } from "@/lib/preferences";
import styles from "./DateTimeDisplay.module.css";

interface Props {
  date: Date;
  timeZone: string;
  hourCycle: HourCycle;
  showDate?: boolean;
}

export default function DateTimeDisplay({
  date,
  timeZone,
  hourCycle,
  showDate = false,
}: Props) {
  // e.g. "Nov 30, 18:45" (h23) or "Nov 30, 6:45 PM" (h12); without the
  // date "18:45" or "6:45 PM"
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone,
    ...(showDate && { month: "short", day: "2-digit" }),
    hour: hourCycle === "h23" ? "2-digit" : "numeric",
    minute: "2-digit",
    hourCycle,
  }).format(date);

  return <span className={styles.DateTimeDisplay}>{formatted}</span>;
}
