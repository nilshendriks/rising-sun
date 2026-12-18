import { describe, expect, it } from "vitest";
import { activeCardIndex, type CardBox } from "@/lib/activeCard";

// Three 400px cards with a 16px gap, as on a phone.
const width = 400;
const gap = 16;
const cards: CardBox[] = [0, 1, 2].map((i) => ({
  left: i * (width + gap),
  width,
}));

describe("activeCardIndex", () => {
  it("is the first card at the start", () => {
    expect(activeCardIndex(0, width, cards)).toBe(0);
  });

  it("is the last card at the end", () => {
    expect(activeCardIndex(2 * (width + gap), width, cards)).toBe(2);
  });

  it("is the snapped card, gap included", () => {
    expect(activeCardIndex(width + gap, width, cards)).toBe(1);
  });

  it("is the nearest card mid-swipe", () => {
    expect(activeCardIndex(150, width, cards)).toBe(0);
    expect(activeCardIndex(300, width, cards)).toBe(1);
  });

  it("stays in range when scrolled past either end", () => {
    expect(activeCardIndex(-100, width, cards)).toBe(0);
    expect(activeCardIndex(5000, width, cards)).toBe(2);
  });

  it("is 0 for one card or none", () => {
    expect(activeCardIndex(0, width, [cards[0]])).toBe(0);
    expect(activeCardIndex(0, width, [])).toBe(0);
  });
});
