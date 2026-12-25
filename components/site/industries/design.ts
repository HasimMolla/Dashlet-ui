import { colors, fonts, looks } from "@/config/catalog";
import { styleOf } from "@/lib/registry";
import type { Design } from "@/components/site/industries/dress";

/** The style of a screen, read from its source. A name the theme does not know shows as the default. */
export const designOf = (slug: string): Design => {
  const { color, font, cards } = styleOf(slug);
  return {
    color: colors.find(c => c === color) ?? "blue",
    font: fonts.find(f => f.id === font)?.id ?? "funnel",
    cards: looks.find(l => l.id === cards)?.id ?? "line",
  };
};
