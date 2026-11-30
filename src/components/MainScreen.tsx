"use client";

import { usePlayIntro } from "@/lib/useIntro";

interface Props {
  className?: string;
  children: React.ReactNode;
}

// The main screen's <main>. Marks it with data-intro="skip" when the
// intro already played in this visit; the CSS then shows the sun in
// place and the names without their move-in.
export default function MainScreen({ className, children }: Props) {
  const playIntro = usePlayIntro();

  return (
    <main className={className} data-intro={playIntro ? undefined : "skip"}>
      {children}
    </main>
  );
}
