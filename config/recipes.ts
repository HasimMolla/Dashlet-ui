import type { Recipe } from "../lib/playground.ts";

/** Starting points for the playground, by name. The first one is what a new visitor sees. */
export const recipes: Record<string, Recipe> = {
  bakery: {
    name: "Corner Bakery",
    title: "Good morning, Mina",
    about: "Friday, 25 December",
    action: "New order",
    layout: "sidebar",
    icon: "CoffeeCup01Icon",
    pages: [
      { label: "Today", icon: "HomeSimpleIcon" },
      { label: "Orders", icon: "ShoppingCartIcon" },
      { label: "Baking plan", icon: "CalendarIcon" },
      { label: "Stock", icon: "Package01Icon" },
      { label: "Team", icon: "UserIcon" },
    ],
    color: "blue",
    font: "funnel",
    cards: "line",
    dark: false,
    tiles: [
      { kind: "stat-card" },
      { kind: "stat-ring" },
      { kind: "stat-area" },
      {
        kind: "stat-card",
        look: "solid",
        props: {
          label: "Loaves left",
          value: "42",
          delta: 0,
          compare: "",
          trend: [9, 8, 8, 6, 5, 4, 3],
          trendType: "bars",
        },
      },
      { kind: "area-chart", w: 8 },
      { kind: "checklist", w: 4 },
      { kind: "block-chart", w: 5 },
      { kind: "slot-grid", w: 7 },
    ],
  },
};
