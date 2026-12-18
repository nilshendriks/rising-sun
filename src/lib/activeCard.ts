// A card's position inside the scrolling container, in pixels
// (offsetLeft and offsetWidth relative to the container).
export interface CardBox {
  left: number;
  width: number;
}

// The index of the card whose centre is nearest the centre of the
// visible part of the container. 0 for no cards.
export function activeCardIndex(
  scrollLeft: number,
  viewportWidth: number,
  cards: CardBox[],
): number {
  const centre = scrollLeft + viewportWidth / 2;
  let best = 0;
  let bestDistance = Infinity;
  cards.forEach((card, index) => {
    const distance = Math.abs(card.left + card.width / 2 - centre);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}
