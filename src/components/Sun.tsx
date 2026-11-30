import styles from "./Sun.module.css";

interface Props {
  children: React.ReactNode; // what the sun sits behind: the card(s)
}

// The sun: a red disc behind the content and a white copy in front of
// it, both with mix-blend-mode: difference, so the number on it shows
// white on red. It rises in, then pulses; inside an element marked
// data-intro="skip" it's simply in place and only pulses.
export default function Sun({ children }: Props) {
  return (
    <>
      <div className={`${styles.Sun} ${styles.Sun__back}`}>
        <svg width="50vmin" height="50vmin" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25vmin" cy="25vmin" r="25vmin"></circle>
        </svg>
      </div>
      {children}
      <div className={`${styles.Sun} ${styles.Sun__front}`}>
        <svg width="50vmin" height="50vmin" xmlns="http://www.w3.org/2000/svg">
          <circle cx="25vmin" cy="25vmin" r="25vmin" fill="white"></circle>
        </svg>
      </div>
    </>
  );
}
