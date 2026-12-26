"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { MultipleCrossCancelIcon, PlusIcon } from "@pikaicons/core-free";
import { choiceOf, names, type Json, type Props } from "@/config/playground";
import { formats, shapeOf } from "@/lib/playground";
import { cn } from "@/lib/utils";
import { Popover } from "@/components/dashlet/popover";
import { Switch } from "@/components/dashlet/switch";
import { iconNames } from "@/components/site/playground/icons";
import { icon } from "@/components/site/playground/screen";

/* Every field is made from the shape of its value, so a new part needs no form of its own. */

const field =
  "border-input bg-card h-8 w-full min-w-0 rounded-sm border px-2 text-[13px] hover:border-muted-foreground/50";
const cell =
  "h-8 w-full min-w-0 bg-transparent px-2 text-[12.5px] focus-visible:bg-card focus-visible:outline-2 focus-visible:-outline-offset-2";

/** "$1,240.50" and "12 %" are numbers too when they come from a spreadsheet. */
const toNumber = (text: string) => {
  const clean = text.replace(/[^\d.-]/g, "");
  return clean && Number.isFinite(Number(clean)) ? Number(clean) : null;
};

/** The name of a value in plain words. */
const wordOf = (part: string, name: string) =>
  names[`${part}.${name}`] ??
  names[name] ??
  name[0].toUpperCase() + name.slice(1).replace(/[A-Z]/g, c => ` ${c.toLowerCase()}`);

/** Keeps what is being typed, and passes it on once it can be read. */
function Typed<T>({
  value,
  show,
  parse,
  onChange,
  ...props
}: {
  value: T;
  show: (v: T) => string;
  parse: (text: string) => T | null;
  onChange: (v: T) => void;
} & Omit<React.ComponentProps<"input">, "value" | "onChange">) {
  const [draft, setDraft] = React.useState<string | null>(null);
  return (
    <input
      {...props}
      value={draft ?? show(value)}
      onChange={e => {
        setDraft(e.target.value);
        const next = parse(e.target.value);
        if (next !== null) onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

const NumberInput = (
  props: { value: number; onChange: (v: number) => void } & Omit<
    React.ComponentProps<"input">,
    "value" | "onChange"
  >,
) => <Typed inputMode="decimal" show={String} parse={toNumber} {...props} />;

const NumbersInput = (
  props: { value: number[]; onChange: (v: number[]) => void } & Omit<
    React.ComponentProps<"input">,
    "value" | "onChange"
  >,
) => (
  <Typed
    show={v => v.join(", ")}
    parse={text => {
      const all = text
        .split(/[\s,;]+/)
        .filter(Boolean)
        .map(toNumber);
      return all.length && all.every(v => v !== null) ? (all as number[]) : null;
    }}
    {...props}
  />
);

const swatches = [
  ...[1, 2, 3, 4, 5, 6].map(n => `var(--chart-${n})`),
  "var(--good)",
  "var(--warn)",
  "var(--critical)",
];

function Colour({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const name = React.useId();
  return (
    <span role="radiogroup" className="flex flex-wrap gap-1 py-1.5">
      {swatches.map((c, i) => (
        <input
          key={c}
          type="radio"
          name={name}
          aria-label={i < 6 ? `Chart colour ${i + 1}` : ["Good", "Warning", "Critical"][i - 6]}
          checked={value === c}
          onChange={() => onChange(c)}
          className="checked:ring-foreground size-4.5 cursor-pointer appearance-none rounded-full ring-offset-2 ring-offset-(--card) checked:ring-[1.5px]"
          style={{ background: c }}
        />
      ))}
    </span>
  );
}

/** Any icon of the playground, or none. */
export function IconPicker({
  label,
  value,
  onChange,
  none,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  none?: boolean;
  className?: string;
}) {
  return (
    <Popover
      button={icon(value) || <span className="text-muted-foreground">None</span>}
      aria-label={`${label}: ${value.replace("Icon", "") || "none"}`}
      className={cn("h-8 min-w-8", className)}
      panelClassName="w-66 p-2"
    >
      {close => (
        <div className="grid grid-cols-7 gap-0.5">
          {none && (
            <button
              type="button"
              onClick={() => (onChange(""), close())}
              className="hover:bg-accent col-span-full h-8 rounded-sm text-left text-[13px]"
            >
              <span className="px-2">No icon</span>
            </button>
          )}
          {iconNames.map(n => (
            <button
              key={n}
              type="button"
              aria-label={n.replace("Icon", "")}
              aria-pressed={n === value}
              onClick={() => (onChange(n), close())}
              className="hover:bg-accent aria-pressed:bg-soft aria-pressed:text-primary-text grid size-8.5 place-items-center rounded-sm"
            >
              {icon(n, "size-4")}
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
}

const samples: Record<string, string> = {
  number: "1,234",
  compact: "1.2K",
  money: "$1,234",
  moneyShort: "$1.2K",
  percent: "12%",
};

function Format({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const own = !formats.includes(value);
  return (
    <span className="flex min-w-0 gap-1.5">
      <select
        aria-label="Numbers as"
        value={own ? "own" : value}
        onChange={e => onChange(e.target.value === "own" ? "# kg" : e.target.value)}
        className={field}
      >
        {formats.map(f => (
          <option key={f} value={f}>
            {samples[f]}
          </option>
        ))}
        <option value="own">Own unit</option>
      </select>
      {own && (
        <input
          aria-label="Own unit, # stands for the number"
          title="# stands for the number"
          value={value}
          onChange={e => onChange(e.target.value)}
          className={field}
        />
      )}
    </span>
  );
}

/** Values as bars. Press and move across them to draw a new shape. */
export function Draw({
  values,
  onChange,
  color = "var(--chart-1)",
}: {
  values: number[];
  onChange: (v: number[]) => void;
  color?: string;
}) {
  const highest = Math.max(...values, 1);
  const [top, setTop] = React.useState<number | null>(null);
  const max = top ?? highest * 1.15;
  const now = React.useRef(values);
  const draw = (e: React.PointerEvent<HTMLDivElement>, limit: number) => {
    const box = e.currentTarget.getBoundingClientRect();
    const n = values.length;
    const i = Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - box.x) / box.width) * n)));
    const part = 1 - Math.min(1, Math.max(0, (e.clientY - box.y) / box.height));
    const step = 10 ** Math.floor(Math.log10(limit / 40));
    const v = Number((Math.round((part * limit) / step) * step).toPrecision(4));
    if (now.current[i] === v) return;
    now.current = now.current.map((old, k) => (k === i ? v : old));
    onChange(now.current);
  };
  return (
    <div
      aria-hidden
      title="Press and move to draw"
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId);
        now.current = values;
        setTop(highest * 1.15);
        draw(e, highest * 1.15);
      }}
      onPointerMove={e => top && draw(e, top)}
      onPointerUp={() => setTop(null)}
      onPointerCancel={() => setTop(null)}
      className="bg-card border-input bg-squares flex h-24 cursor-crosshair touch-none items-end gap-px overflow-hidden rounded-sm border"
    >
      {values.map((v, i) => (
        <span
          key={i}
          className="min-w-0 flex-1 rounded-t-[2px] opacity-85"
          style={{ height: `${Math.max(1.5, (v / max) * 100)}%`, background: color }}
        />
      ))}
    </div>
  );
}

export type Column = { key: string; like: Json };
type Row = Record<string, Json>;

const table = (text: string) => {
  const cut = text.includes("\t") ? "\t" : /,(?!\d{3}\b)/;
  return text
    .replace(/\r/g, "")
    .replace(/\n+$/, "")
    .split("\n")
    .map(line => line.split(cut).map(c => c.trim()));
};

const read = (text: string, like: Json): Json =>
  typeof like === "number" ? (toNumber(text) ?? 0) : text;

/** Rows as a small spreadsheet. Takes a paste from a real one. */
export function Sheet({
  part,
  columns,
  rows,
  onChange,
  head,
  onTable,
}: {
  part: string;
  columns: Column[];
  rows: Row[];
  onChange: (rows: Row[]) => void;
  /** Own heading for a column. */
  head?: (c: Column, i: number) => React.ReactNode;
  /** Gets a whole table when one with headings is pasted. */
  onTable?: (cells: string[][]) => void;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const put = (r: number, key: string, v: Json) =>
    onChange(rows.map((row, i) => (i === r ? { ...row, [key]: v } : row)));
  const move = (e: React.KeyboardEvent, r: number, c: number) => {
    const by = { ArrowDown: 1, Enter: 1, ArrowUp: -1 }[e.key];
    if (!by) return;
    const next = box.current?.querySelector<HTMLElement>(`[data-cell="${r + by}-${c}"]`);
    if (!next) return;
    e.preventDefault();
    next.focus();
  };
  const paste = (e: React.ClipboardEvent, r: number, c: number) => {
    const cells = table(e.clipboardData.getData("text"));
    if (cells.length < 2 && cells[0].length < 2) return;
    e.preventDefault();
    if (onTable && cells.length > 1 && cells[0].slice(1).some(t => t && toNumber(t) === null))
      return onTable(cells);
    const next = [...rows];
    cells.slice(0, 200).forEach((line, i) => {
      const row = { ...(next[r + i] ?? next[next.length - 1]) };
      line.forEach((t, k) => {
        const col = columns[c + k];
        if (col) row[col.key] = read(t, col.like);
      });
      next[r + i] = row;
    });
    onChange(next);
  };
  return (
    <div ref={box} className="border-input bg-card overflow-x-auto rounded-sm border">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-muted text-muted-foreground border-b text-left text-[11px]">
            {columns.map((c, i) => (
              <th
                key={c.key}
                scope="col"
                className="h-7 border-r px-2 font-normal whitespace-nowrap"
              >
                {head?.(c, i) ?? wordOf(part, c.key)}
              </th>
            ))}
            <th className="w-7">
              <span className="sr-only">Remove</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="group/row border-b last:border-0">
              {columns.map(({ key, like }, c) => {
                const v = row[key];
                const list = choiceOf(part, key, like);
                const about = `${names[key] ?? key}, row ${r + 1}`;
                const common = {
                  "aria-label": about,
                  "data-cell": `${r}-${c}`,
                  onKeyDown: (e: React.KeyboardEvent) => move(e, r, c),
                  onPaste: (e: React.ClipboardEvent) => paste(e, r, c),
                };
                return (
                  <td key={key} className="border-r p-0">
                    {key === "icon" ? (
                      <IconPicker
                        label={about}
                        value={String(v ?? "")}
                        onChange={x => put(r, key, x)}
                        none
                        className="w-full shadow-none"
                      />
                    ) : key === "color" ? (
                      <span className="grid place-items-center px-1.5">
                        <select
                          aria-label={about}
                          value={String(v ?? "")}
                          onChange={e => put(r, key, e.target.value)}
                          className="size-4.5 cursor-pointer appearance-none rounded-full text-transparent"
                          style={{ background: String(v || "var(--input)") }}
                        >
                          <option value="">In order</option>
                          {swatches.map((s, i) => (
                            <option key={s} value={s} className="text-foreground">
                              {i < 6 ? `Chart ${i + 1}` : ["Good", "Warning", "Critical"][i - 6]}
                            </option>
                          ))}
                        </select>
                      </span>
                    ) : typeof like === "boolean" ? (
                      <span className="grid place-items-center">
                        <input
                          type="checkbox"
                          aria-label={about}
                          checked={v === true}
                          onChange={e => put(r, key, e.target.checked)}
                          className="accent-primary size-4"
                        />
                      </span>
                    ) : key === "format" ? (
                      <select
                        aria-label={about}
                        value={String(v ?? "")}
                        onChange={e => put(r, key, e.target.value)}
                        className={cn(cell, "w-auto")}
                      >
                        <option value="">As it is</option>
                        {formats.map(f => (
                          <option key={f} value={f}>
                            {samples[f]}
                          </option>
                        ))}
                      </select>
                    ) : list ? (
                      <select
                        aria-label={about}
                        value={String(v ?? "")}
                        onChange={e => put(r, key, e.target.value)}
                        className={cn(cell, "w-auto")}
                      >
                        <option value="">-</option>
                        {list.map(o => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    ) : typeof like === "number" ? (
                      <NumberInput
                        {...common}
                        value={typeof v === "number" ? v : 0}
                        onChange={x => put(r, key, x)}
                        className={cn(cell, "font-figure min-w-14 text-right")}
                      />
                    ) : (
                      <input
                        {...common}
                        value={String(v ?? "")}
                        onChange={e => put(r, key, e.target.value)}
                        className={cn(cell, "min-w-22")}
                      />
                    )}
                  </td>
                );
              })}
              <td className="p-0">
                <button
                  type="button"
                  aria-label={`Remove row ${r + 1}`}
                  disabled={rows.length < 2}
                  onClick={() => onChange(rows.filter((_, i) => i !== r))}
                  className="text-muted-foreground hover:text-critical-text grid h-8 w-7 place-items-center disabled:invisible [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/row:opacity-100 [@media(hover:hover)]:group-hover/row:opacity-100"
                >
                  <PikaIcon icon={MultipleCrossCancelIcon} size={12} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Add onClick={() => onChange([...rows, fresh(rows)])}>Row</Add>
    </div>
  );
}

const Add = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-8 w-full items-center gap-1.5 px-2 text-xs"
  >
    <PikaIcon icon={PlusIcon} size={12} /> {children}
  </button>
);

/** A copy of the last entry with an id of its own. */
const fresh = (rows: Row[]) => {
  const last = structuredClone(rows[rows.length - 1]);
  if (!("id" in last)) return last;
  const taken = rows.map(r => r.id);
  let n = rows.length + 1;
  while (taken.includes(String(n))) n++;
  return { ...last, id: String(n) };
};

const plain = (v: Json) => typeof v !== "object" || v === null;
const called = (row: Row, i: number) =>
  String(row.label ?? row.title ?? row.name ?? row.text ?? row.place ?? row.id ?? i + 1);

/** One value of any shape. */
export function Field({
  part,
  name,
  like,
  value,
  onChange,
}: {
  part: string;
  name: string;
  like: Json;
  value: Json;
  onChange: (v: Json) => void;
}) {
  const id = React.useId();
  const title = wordOf(part, name);
  const line = (control: React.ReactNode, native = true) => (
    <div className="grid grid-cols-[6.75rem_minmax(0,1fr)] items-center gap-2">
      {native ? (
        <label htmlFor={id} className="text-muted-foreground text-[13px]">
          {title}
        </label>
      ) : (
        <span className="text-muted-foreground text-[13px]">{title}</span>
      )}
      <div className="min-w-0">{control}</div>
    </div>
  );
  const block = (children: React.ReactNode) => (
    <div role="group" aria-label={title} className="space-y-1.5">
      <p className="text-muted-foreground text-[13px]">{title}</p>
      {children}
    </div>
  );

  const list = choiceOf(part, name, like);
  if (name === "icon")
    return line(<IconPicker label={title} value={String(value)} onChange={onChange} none />, false);
  if (name === "color") return line(<Colour value={String(value)} onChange={onChange} />, false);
  if (/^(format|\w+Format)$/.test(name))
    return line(<Format value={String(value)} onChange={onChange} />, false);
  if (list)
    return line(
      <select
        id={id}
        value={String(value)}
        onChange={e => onChange(e.target.value)}
        className={field}
      >
        {list.map(o => (
          <option key={o} value={o}>
            {o[0].toUpperCase() + o.slice(1)}
          </option>
        ))}
      </select>,
    );
  if (typeof like === "boolean")
    return line(
      <Switch id={id} checked={value === true} onChange={e => onChange(e.target.checked)} />,
    );
  if (typeof like === "number")
    return line(
      <NumberInput id={id} value={Number(value)} onChange={onChange} className={field} />,
    );
  if (typeof like === "string")
    return name === "children" || name === "text" || name === "message" ? (
      <div>
        <label htmlFor={id} className="text-muted-foreground mb-1.5 block text-[13px]">
          {title}
        </label>
        <textarea
          id={id}
          rows={3}
          value={String(value)}
          onChange={e => onChange(e.target.value)}
          className={cn(field, "h-auto resize-y py-1.5 leading-snug")}
        />
      </div>
    ) : (
      line(
        <input
          id={id}
          value={String(value)}
          onChange={e => onChange(e.target.value)}
          className={field}
        />,
      )
    );

  if (Array.isArray(like)) {
    const all = (Array.isArray(value) ? value : like) as Json[];
    const one = shapeOf(like);
    if (typeof one === "number") {
      const values = all as number[];
      const input = <NumbersInput id={id} value={values} onChange={onChange} className={field} />;
      return like.length < 5
        ? line(input)
        : block(
            <>
              <Draw values={values} onChange={onChange} />
              <NumbersInput
                aria-label={`${title}, as numbers`}
                value={values}
                onChange={onChange}
                className={field}
              />
            </>,
          );
    }
    if (typeof one === "string")
      return (
        <div>
          <label htmlFor={id} className="text-muted-foreground mb-1.5 block text-[13px]">
            {title}, one per line
          </label>
          <textarea
            id={id}
            rows={Math.min(8, all.length + 1)}
            value={all.join("\n")}
            onChange={e => onChange(e.target.value.split("\n"))}
            className={cn(field, "h-auto resize-y py-1.5 leading-snug")}
          />
        </div>
      );
    if (Array.isArray(one)) {
      const lists = all as Json[][];
      if (one.length < 5)
        return block(
          <Sheet
            part={part}
            columns={one.map((v, i) => ({ key: String(i), like: v }))}
            head={c => names[`${name}.${c.key}`] ?? `Column ${Number(c.key) + 1}`}
            rows={lists.map(row => ({ ...row }) as unknown as Row)}
            onChange={rows => onChange(rows.map(row => one.map((_, i) => row[i])))}
          />,
        );
      return block(
        <div className="space-y-1.5">
          {(lists as number[][]).map((row, i) => (
            <NumbersInput
              key={i}
              aria-label={`${title}, row ${i + 1}`}
              value={row}
              onChange={v => onChange(lists.map((old, k) => (k === i ? v : old)))}
              className={cn(field, "font-figure text-xs")}
            />
          ))}
        </div>,
      );
    }
    const rows = all as Row[];
    const keys = Object.entries(one as Row);
    if (keys.every(([, v]) => plain(v)))
      return block(
        <Sheet
          part={part}
          columns={keys
            .filter(([k]) => k !== "id" && k !== "href")
            .map(([key, v]) => ({ key, like: v }))}
          rows={rows}
          onChange={onChange}
        />,
      );
    return block(
      <div className="border-input bg-card divide-y rounded-sm border">
        {rows.map((row, i) => (
          <details key={i} className="group/item">
            <summary className="hover:bg-accent flex h-8 list-none items-center gap-2 px-2 text-[13px] [&::-webkit-details-marker]:hidden">
              <span className="text-muted-foreground transition-transform group-open/item:rotate-90">
                ›
              </span>
              <span className="truncate">{called(row, i)}</span>
            </summary>
            <div className="bg-tray space-y-3 border-t p-2.5">
              <Fields
                part={part}
                like={one as Props}
                value={row}
                onChange={v => onChange(rows.map((old, k) => (k === i ? v : old)))}
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(rows.filter((_, k) => k !== i))}
                  className="text-critical-text text-xs hover:underline"
                >
                  Remove {called(row, i)}
                </button>
              )}
            </div>
          </details>
        ))}
        <Add onClick={() => onChange([...rows, fresh(rows)])}>One more</Add>
      </div>,
    );
  }
  if (like && typeof like === "object")
    return block(
      <div className="border-input space-y-3 border-l pl-3">
        <Fields part={part} like={like} value={value as Props} onChange={onChange} />
      </div>,
    );
  return null;
}

/** A field for every value of an object. */
export function Fields({
  part,
  like,
  value,
  onChange,
  only,
}: {
  part: string;
  like: Props;
  value: Props;
  onChange: (v: Props) => void;
  only?: (key: string) => boolean;
}) {
  return Object.entries(like)
    .filter(([k]) => k !== "id" && k !== "href" && (only?.(k) ?? true))
    .map(([k, v]) => (
      <Field
        key={k}
        part={part}
        name={k}
        like={v}
        value={value[k] ?? (typeof v === "string" ? "" : typeof v === "boolean" ? false : v)}
        onChange={next => onChange({ ...value, [k]: next })}
      />
    ));
}

/** Rows and series of a chart in one table: the heading of a column is the name of its series. */
export function ChartData({
  part,
  value,
  onChange,
}: {
  part: string;
  value: Props;
  onChange: (v: Props) => void;
}) {
  const [at, setAt] = React.useState(0);
  const rows = value.data as Row[];
  const series = value.series as { key: string; label: string; color?: string }[];
  const x = String(value.x ?? "label");
  const s = series[Math.min(at, series.length - 1)];
  const spare = ["a", "b", "c", "d", "e", "f"].find(k => !series.some(o => o.key === k) && k !== x);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 text-[13px]">
        <span className="text-muted-foreground mr-auto">Data</span>
        {series.map((o, i) => (
          <button
            key={o.key}
            type="button"
            aria-pressed={o === s}
            onClick={() => setAt(i)}
            className="text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-raised flex h-6 items-center gap-1.5 rounded-xs px-1.5 text-xs"
          >
            <span
              className="size-2 rounded-[2px]"
              style={{ background: o.color || `var(--chart-${i + 1})` }}
            />
            <span className="max-w-16 truncate">{o.label}</span>
          </button>
        ))}
      </div>
      <Draw
        values={rows.map(r => Number(r[s.key]) || 0)}
        color={s.color || `var(--chart-${series.indexOf(s) + 1})`}
        onChange={v => onChange({ ...value, data: rows.map((r, i) => ({ ...r, [s.key]: v[i] })) })}
      />
      <Sheet
        part={part}
        rows={rows}
        columns={[{ key: x, like: "" }, ...series.map(o => ({ key: o.key, like: 0 }))]}
        onChange={data => onChange({ ...value, data })}
        onTable={cells => {
          const [first, ...lines] = cells;
          const keys = first.slice(1, 7).map((_, i) => "abcdef"[i]);
          setAt(0);
          onChange({
            ...value,
            series: keys.map((key, i) => ({ key, label: first[i + 1] || `Column ${i + 2}` })),
            data: lines.slice(0, 200).map(line => ({
              [x]: line[0],
              ...Object.fromEntries(keys.map((k, i) => [k, toNumber(line[i + 1] ?? "") ?? 0])),
            })),
            ...("focus" in value && { focus: "" }),
          });
        }}
        head={(c, i) =>
          i > 0 && (
            <span className="flex items-center gap-1">
              <input
                aria-label={`Name of series ${i}`}
                value={series[i - 1].label}
                onChange={e =>
                  onChange({
                    ...value,
                    series: series.map((o, k) =>
                      k === i - 1 ? { ...o, label: e.target.value } : o,
                    ),
                  })
                }
                className="text-foreground w-16 bg-transparent font-medium"
              />
              {series.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove ${series[i - 1].label}`}
                  onClick={() =>
                    onChange({
                      ...value,
                      series: series.filter((_, k) => k !== i - 1),
                      ...("focus" in value && { focus: "" }),
                    })
                  }
                  className="hover:text-critical-text grid size-5 place-items-center"
                >
                  <PikaIcon icon={MultipleCrossCancelIcon} size={10} />
                </button>
              )}
            </span>
          )
        }
      />
      <div className="text-muted-foreground flex items-center justify-between text-xs">
        <span>Copy cells from a spreadsheet and paste them here.</span>
        {spare && (
          <button
            type="button"
            className="text-primary-text shrink-0 py-1 hover:underline"
            onClick={() => {
              setAt(series.length);
              onChange({
                ...value,
                series: [...series, { key: spare, label: `Series ${series.length + 1}` }],
                data: rows.map(r => ({
                  ...r,
                  [spare]: Math.round((Number(r[s.key]) || 0) * 7) / 10,
                })),
              });
            }}
          >
            Add a series
          </button>
        )}
      </div>
    </div>
  );
}
