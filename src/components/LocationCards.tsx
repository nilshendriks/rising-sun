"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { activeCardIndex } from "@/lib/activeCard";
import { usePlayIntro } from "@/lib/useIntro";
import { useLocations } from "@/lib/useLocations";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import LocationCard from "./LocationCard";
import PageDots from "./PageDots";
import styles from "./LocationCards.module.css";

// The main screen's cards, side by side; they scroll sideways, with page
// dots for the card in view.
export default function LocationCards() {
  const locations = useLocations();
  const playIntro = usePlayIntro();
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateActiveIndex = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerLeft = container.getBoundingClientRect().left;
    const cards = Array.from(container.children, (card) => {
      const rect = card.getBoundingClientRect();
      return {
        left: rect.left - containerLeft + container.scrollLeft,
        width: rect.width,
      };
    });
    setActiveIndex(
      activeCardIndex(container.scrollLeft, container.clientWidth, cards),
    );
  }, []);

  // Once the cards are there (and when they change), e.g. after a
  // /#<id> link or a reload that kept the scroll position.
  useEffect(updateActiveIndex, [updateActiveIndex, locations]);

  function scrollToCard(index: number) {
    const container = containerRef.current;
    const card = container?.children[index];
    if (!container || !card) return;
    const offset =
      card.getBoundingClientRect().left -
      container.getBoundingClientRect().left;
    container.scrollTo({
      left: container.scrollLeft + offset,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <>
      <div
        ref={containerRef}
        className={styles.LocationCards}
        data-dots={locations.length > 1 ? "" : undefined}
        onScroll={updateActiveIndex}
      >
        {locations.map((location) => (
          <LocationCard
            key={location.id}
            location={location}
            playIntro={playIntro}
          />
        ))}
      </div>
      <PageDots
        locations={locations}
        activeIndex={activeIndex}
        onSelect={scrollToCard}
      />
    </>
  );
}
