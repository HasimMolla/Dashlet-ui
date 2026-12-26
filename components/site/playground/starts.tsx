"use client";

import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon, FileIcon } from "@pikaicons/core-free";
import { recipes, recipeTitles } from "@/config/recipes";
import { fromRecipe, type Doc } from "@/lib/playground";
import { Popover } from "@/components/dashlet/popover";
import { Thumb } from "@/components/site/live";
import { Screen } from "@/components/site/playground/screen";

const starts = Object.entries(recipes).map(([slug, r]) => ({
  slug,
  title: recipeTitles[slug] ?? r.name,
  doc: fromRecipe(r),
}));
export const first = starts[0].doc;

const card =
  "group/start has-focus-visible:outline-ring relative rounded-md p-1 hover:bg-accent has-focus-visible:outline-2";

/** Finished screens to start from, drawn small with their real cards. */
export const Starts = ({
  onPick,
  onEmpty,
}: {
  onPick: (doc: Doc, title: string) => void;
  onEmpty: () => void;
}) => (
  <Popover
    variant="ghost"
    aria-label="Start from another dashboard"
    button={
      <>
        <span className="max-[700px]:sr-only">Templates</span>
        <PikaIcon icon={FileIcon} className="min-[700px]:hidden" />
        <PikaIcon icon={ChevronDownIcon} className="max-[700px]:hidden" />
      </>
    }
    className="shrink-0"
    panelClassName="w-[40rem] max-w-[calc(100vw-1rem)] p-2"
  >
    {close => (
      <ul className="grid grid-cols-2 gap-1 min-[700px]:grid-cols-4">
        {starts.map(s => (
          <li key={s.slug} className={card}>
            <Thumb width={1360} className="ring-border h-24 rounded-sm ring-1">
              <Screen doc={s.doc} />
            </Thumb>
            <p className="truncate px-1 pt-1.5 pb-0.5 text-xs font-medium" aria-hidden>
              {s.title}
            </p>
            <button
              type="button"
              aria-label={s.title}
              onClick={() => {
                close();
                onPick(s.doc, s.title);
              }}
              className="absolute inset-0 outline-none"
            />
          </li>
        ))}
        <li className={card}>
          <div className="border-input text-muted-foreground grid h-24 place-items-center rounded-sm border border-dashed">
            <PikaIcon icon={FileIcon} size={18} />
          </div>
          <p className="truncate px-1 pt-1.5 pb-0.5 text-xs font-medium" aria-hidden>
            Empty page
          </p>
          <button
            type="button"
            aria-label="Empty page"
            onClick={() => {
              close();
              onEmpty();
            }}
            className="absolute inset-0 outline-none"
          />
        </li>
      </ul>
    )}
  </Popover>
);
