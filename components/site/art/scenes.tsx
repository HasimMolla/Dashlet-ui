import type * as React from "react";
import { office } from "./office";
import { world } from "./world";

/** The square that is shown (left, top, side) and the drawing in it. */
export type Drawing = readonly [x: number, y: number, size: number, drawing: React.ReactNode];

/** One per dashboard in config/catalog.ts, by its slug, and one for settings. */
export const scenes = { ...office, ...world };
