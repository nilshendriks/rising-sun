import { formatTime } from "@/lib/format";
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
  return (
    <span className={styles.DateTimeDisplay}>
      {formatTime(date, timeZone, hourCycle, showDate)}
    </span>
  );
}
