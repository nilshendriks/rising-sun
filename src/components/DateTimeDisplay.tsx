import styles from "./DateTimeDisplay.module.css";

interface Props {
  date: Date;
  timeZone: string;
  showDate?: boolean;
  use24HourFormat?: boolean;
}

export default function DateTimeDisplay({
  date,
  timeZone,
  showDate = false,
  use24HourFormat = true,
}: Props) {
  // e.g. "Nov 30, 18:45", or "18:45" without the date
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone,
    ...(showDate && { month: "short", day: "2-digit" }),
    hour: use24HourFormat ? "2-digit" : "numeric",
    minute: "2-digit",
    hourCycle: use24HourFormat ? "h23" : "h12",
  }).format(date);

  return <span className={styles.DateTimeDisplay}>{formatted}</span>;
}
