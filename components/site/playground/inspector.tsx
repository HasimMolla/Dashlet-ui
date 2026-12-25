"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import { MultipleCrossCancelIcon, PlusIcon } from "@pikaicons/core-free";
import { looks } from "@/config/catalog";
import { kinds } from "@/config/playground";
import { componentOf, hasLook, type Doc, type Tile } from "@/lib/playground";
import type { CardLook } from "@/components/dashlet/panel";
import { Segmented } from "@/components/dashlet/segmented";
import { ColorPicker, FontPicker, LookPicker, LookThumb } from "@/components/site/style";
import { ChartData, Fields, IconPicker } from "@/components/site/playground/fields";

const input =
  "border-input bg-card h-8 w-full min-w-0 rounded-sm border px-2 text-[13px] hover:border-muted-foreground/50";

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-3 border-t px-3.5 pt-3.5 pb-5 first:border-0">
    <h3 className="text-[13px] font-medium">{title}</h3>
    {children}
  </section>
);

function Text({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-center gap-2 text-[13px]">
      <span className="text-muted-foreground">{label}</span>
      <input value={value} onChange={e => onChange(e.target.value)} className={input} />
    </label>
  );
}

/** Twelve steps to press or to sweep over with the arrow keys. */
function Width({ value, onChange }: { value: number; onChange: (w: number) => void }) {
  const name = React.useId();
  return (
    <div className="text-[13px]">
      <p className="mb-1.5 flex justify-between">
        <span className="text-muted-foreground">Width</span>
        <span className="font-figure text-xs">{value} of 12</span>
      </p>
      <div role="radiogroup" aria-label="Width" className="flex gap-[3px]">
        {Array.from({ length: 12 }, (_, i) => (
          <label
            key={i}
            title={i ? `${i + 1} of 12` : undefined}
            className={`has-focus-visible:outline-ring relative h-6 flex-1 rounded-[3px] has-focus-visible:outline-2 has-focus-visible:outline-offset-1 ${
              i < value ? "bg-primary" : "bg-input"
            }`}
          >
            {i > 0 && (
              <input
                type="radio"
                name={name}
                aria-label={`${i + 1} of 12`}
                checked={value === i + 1}
                onChange={() => onChange(i + 1)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

function Looks({ tile, onChange }: { tile: Tile; onChange: (look?: CardLook) => void }) {
  const name = React.useId();
  const all: { id: CardLook | ""; name: string }[] = [
    { id: "", name: "As the screen" },
    ...looks,
    { id: "solid", name: "Solid" },
  ];
  return (
    <div>
      <p className="text-muted-foreground mb-1.5 flex justify-between text-[13px]">
        Card <span>{all.find(l => l.id === (tile.look ?? ""))?.name}</span>
      </p>
      <div role="radiogroup" aria-label="Card style" className="grid grid-cols-6 gap-1.5">
        {all.map(l => (
          <label
            key={l.id}
            title={l.name}
            className="bg-background has-checked:ring-primary has-focus-visible:outline-ring shadow-raised relative grid h-10 cursor-pointer place-items-center overflow-hidden rounded-sm has-checked:ring-2 has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name={name}
              aria-label={l.name}
              checked={(tile.look ?? "") === l.id}
              onChange={() => onChange(l.id || undefined)}
              className="absolute inset-0 z-10 cursor-pointer opacity-0"
            />
            {l.id ? (
              <LookThumb look={l.id} />
            ) : (
              <span className="text-muted-foreground text-xs">Auto</span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

const charts = ["area-chart", "line-chart", "bar-chart", "radar-chart"];
const rare = [
  "height",
  "rowHeight",
  "hourHeight",
  "pageSize",
  "exportName",
  "search",
  "average",
  "window",
  "tall",
  "elapsed",
];

/** Everything about one card. */
export function TileForm({ tile, onChange }: { tile: Tile; onChange: (t: Tile) => void }) {
  const kind = kinds[tile.kind];
  const chart = charts.includes(kind.part);
  // The name of a chart inside a panel is only read aloud, so it goes to the end.
  const last = (k: string) => rare.includes(k) || (k === "label" && !!kind.panel);
  const props = {
    part: kind.part,
    like: kind.props,
    value: tile.props,
    onChange: (next: Tile["props"]) => onChange({ ...tile, props: next }),
  };
  const focus = chart
    ? (tile.props.series as { key: string; label: string }[]).map(s => [s.key, s.label])
    : ((tile.props.items ?? []) as { label: string }[]).map(s => [s.label, s.label]);
  return (
    <div key={tile.id}>
      <header className="px-3.5 pt-4 pb-3.5">
        <h2 className="text-[17px] leading-tight font-medium">{kind.title}</h2>
        {tile.kind !== "heading" && (
          <Link
            href={`/docs/${kind.part}`}
            target="_blank"
            className="text-muted-foreground hover:text-primary-text font-mono text-xs underline decoration-(--input) underline-offset-3"
          >
            {componentOf(tile.kind)}
          </Link>
        )}
      </header>
      <Group title="Card">
        {tile.panel && (
          <>
            <Text
              label="Title"
              value={tile.panel.title}
              onChange={title => onChange({ ...tile, panel: { ...tile.panel!, title } })}
            />
            <Text
              label="Note"
              value={tile.panel.hint}
              onChange={hint => onChange({ ...tile, panel: { ...tile.panel!, hint } })}
            />
          </>
        )}
        <Width value={tile.w} onChange={w => onChange({ ...tile, w })} />
        {hasLook(tile.kind) && <Looks tile={tile} onChange={look => onChange({ ...tile, look })} />}
      </Group>
      <Group title="Content">
        {chart && <ChartData {...props} />}
        {"focus" in kind.props && (
          <label className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-center gap-2 text-[13px]">
            <span className="text-muted-foreground">Highlight</span>
            <select
              value={String(tile.props.focus ?? "")}
              onChange={e => props.onChange({ ...tile.props, focus: e.target.value })}
              className={input}
            >
              <option value="">All the same</option>
              {focus.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        <Fields
          {...props}
          only={k => !last(k) && k !== "focus" && !(chart && ["data", "series", "x"].includes(k))}
        />
      </Group>
      {Object.keys(kind.props).some(last) && (
        <details className="group/more border-t">
          <summary className="hover:bg-foreground/4 flex list-none items-center justify-between px-3.5 py-3 text-[13px] font-medium [&::-webkit-details-marker]:hidden">
            More
            <PikaIcon
              icon={PlusIcon}
              size={14}
              className="transition-transform group-open/more:rotate-45"
            />
          </summary>
          <div className="space-y-3 px-3.5 pb-5">
            <Fields {...props} only={last} />
          </div>
        </details>
      )}
    </div>
  );
}

/** Everything around the cards: words, layout, colour, font and card style. */
export function ScreenForm({ doc, onChange }: { doc: Doc; onChange: (d: Partial<Doc>) => void }) {
  const page = (i: number, change: Partial<Doc["pages"][number]>) =>
    onChange({ pages: doc.pages.map((p, k) => (k === i ? { ...p, ...change } : p)) });
  return (
    <>
      <Group title="Look">
        <ColorPicker value={doc.color} onChange={color => onChange({ color })} />
        <Segmented
          label="Light or dark"
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          value={doc.dark ? "dark" : "light"}
          onChange={v => onChange({ dark: v === "dark" })}
          className="flex"
        />
        <LookPicker value={doc.cards} onChange={cards => onChange({ cards })} />
        <FontPicker value={doc.font} onChange={font => onChange({ font })} />
      </Group>
      <Group title="Layout">
        <Segmented
          label="Layout"
          options={[
            { value: "sidebar", label: "Sidebar" },
            { value: "rail", label: "Rail" },
            { value: "top", label: "Top bar" },
          ]}
          value={doc.layout}
          onChange={layout => onChange({ layout })}
          className="flex"
        />
      </Group>
      <Group title="Words">
        <div className="flex items-center gap-2">
          <IconPicker label="Logo" value={doc.icon} onChange={icon => onChange({ icon })} />
          <input
            aria-label="Name"
            value={doc.name}
            onChange={e => onChange({ name: e.target.value })}
            className={input}
          />
        </div>
        <Text label="Heading" value={doc.title} onChange={title => onChange({ title })} />
        <Text label="Line under it" value={doc.about} onChange={about => onChange({ about })} />
        <Text label="Button" value={doc.action} onChange={action => onChange({ action })} />
      </Group>
      <Group title="Pages">
        <ul className="space-y-1.5">
          {doc.pages.map((p, i) => (
            <li key={i} className="flex items-center gap-2">
              <IconPicker
                label={`Icon of ${p.label}`}
                value={p.icon}
                onChange={icon => page(i, { icon })}
              />
              <input
                aria-label={`Page ${i + 1}`}
                value={p.label}
                onChange={e => page(i, { label: e.target.value })}
                className={input}
              />
              <button
                type="button"
                aria-label={`Remove ${p.label}`}
                disabled={doc.pages.length < 2}
                onClick={() => onChange({ pages: doc.pages.filter((_, k) => k !== i) })}
                className="text-muted-foreground hover:text-critical-text grid size-7 shrink-0 place-items-center disabled:invisible"
              >
                <PikaIcon icon={MultipleCrossCancelIcon} size={12} />
              </button>
            </li>
          ))}
        </ul>
        {doc.pages.length < 12 && (
          <button
            type="button"
            onClick={() =>
              onChange({ pages: [...doc.pages, { label: "New page", icon: "FileIcon" }] })
            }
            className="text-primary-text flex items-center gap-1.5 text-[13px] hover:underline"
          >
            <PikaIcon icon={PlusIcon} size={12} /> Add a page
          </button>
        )}
      </Group>
    </>
  );
}
