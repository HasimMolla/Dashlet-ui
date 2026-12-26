"use client";

import * as React from "react";
import Link from "next/link";
import { PikaIcon } from "@pikaicons/react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  DeleteDustbin01Icon,
  FolderIcon,
  MultipleCrossCancelIcon,
  PlusIcon,
  ThreeDotsMenuHorizontalIcon,
} from "@pikaicons/core-free";
import { looks } from "@/config/catalog";
import { kinds } from "@/config/playground";
import { componentOf, hasLook, type Doc, type Page, type Tile } from "@/lib/playground";
import type { CardLook } from "@/components/dashlet/panel";
import { Menu } from "@/components/dashlet/menu";
import { Segmented } from "@/components/dashlet/segmented";
import { Switch } from "@/components/dashlet/switch";
import { cn } from "@/lib/utils";
import { ColorPicker, CornerPicker, FontPicker, LookThumb } from "@/components/site/style";
import type { Region } from "@/components/site/playground/canvas";
import { ChartData, Fields, IconPicker } from "@/components/site/playground/fields";

type Set = (d: Partial<Doc>) => void;

const input =
  "border-input bg-card h-8 w-full min-w-0 rounded-sm border px-2 text-[13px] hover:border-muted-foreground/50";

const Head = ({ title, children }: { title: string; children?: React.ReactNode }) => (
  <header className="flex min-h-12 items-center justify-between gap-2 px-4 pt-3 pb-1 max-[1100px]:pr-12">
    <h2 className="truncate text-[15px] font-medium">{title}</h2>
    {children}
  </header>
);

const Group = ({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) => (
  <section className="space-y-3 border-t px-4 py-4 first-of-type:border-0">
    <div className="flex h-5 items-center justify-between">
      <h3 className="text-[13px] font-medium">{title}</h3>
      {action}
    </div>
    {children}
  </section>
);

/** A label at the left and its control at the right. */
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2 text-[13px]">
    <span className="text-muted-foreground" aria-hidden>
      {label}
    </span>
    {children}
  </div>
);

function Text({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <Row label={label}>
      <input
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className={input}
      />
    </Row>
  );
}

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <Row label={label}>
      <Segmented
        label={label}
        options={options.map(([value, label]) => ({ value, label }))}
        value={value}
        onChange={onChange}
        className="flex"
      />
    </Row>
  );
}

/** Small drawings to choose from. */
function Thumbs<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  children,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
  className: string;
  children: (v: T) => React.ReactNode;
}) {
  const name = React.useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid gap-1.5", className)}>
      {options.map(([v, title]) => (
        <label
          key={v}
          title={title}
          className="group/thumb text-muted-foreground has-checked:text-foreground relative block min-w-0 cursor-pointer text-center text-[11px]"
        >
          <input
            type="radio"
            name={name}
            aria-label={title}
            checked={v === value}
            onChange={() => onChange(v)}
            className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
          />
          <span className="bg-background ring-border peer-checked:ring-primary group-hover/thumb:ring-input peer-checked:group-hover/thumb:ring-primary peer-focus-visible:outline-ring mb-1 grid h-11 place-items-center overflow-hidden rounded-sm ring-1 peer-checked:ring-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
            {children(v)}
          </span>
          <span className="block truncate">{title}</span>
        </label>
      ))}
    </div>
  );
}

const Bars = ({ className }: { className?: string }) => (
  <>
    {[0, 1, 2].map(i => (
      <span
        key={i}
        className={cn("bg-foreground/35 h-0.75 rounded-[1px]", !i && "bg-primary", className)}
      />
    ))}
  </>
);
const layouts = [
  ["sidebar", "Sidebar"],
  ["rail", "Icons"],
  ["top", "Top bar"],
] as const;
const LayoutThumbs = ({ doc, onChange }: { doc: Doc; onChange: Set }) => (
  <Thumbs
    label="Layout"
    options={layouts}
    value={doc.layout}
    onChange={layout => onChange({ layout })}
    className="grid-cols-3"
  >
    {l => (
      <span
        className={cn(
          "flex size-full gap-1 p-1.5",
          l === "top" && "flex-col",
          l !== "top" && doc.side === "right" && "flex-row-reverse",
        )}
      >
        <span
          className={cn(
            "bg-foreground/8 flex shrink-0 gap-0.75 rounded-[2px] p-1",
            l === "top" ? "h-2.75 items-center *:w-2.5" : "flex-col",
            l === "sidebar" && "w-5",
            l === "rail" && "w-2.75",
          )}
        >
          <Bars />
        </span>
        <span className="grid min-h-0 flex-1 grid-cols-2 gap-1">
          <span className="bg-foreground/8 rounded-[2px]" />
          <span className="bg-foreground/8 rounded-[2px]" />
          {l !== "top" && <span className="bg-foreground/8 col-span-2 rounded-[2px]" />}
        </span>
      </span>
    )}
  </Thumbs>
);

const navLooks = [
  ["card", "Card"],
  ["line", "Line"],
  ["tint", "Tint"],
  ["dark", "Dark"],
  ["solid", "Solid"],
] as const;
const NavThumbs = ({ doc, onChange }: { doc: Doc; onChange: Set }) => (
  <div data-color={doc.color} className="bg-transparent">
    <Thumbs
      label="Style of the navigation"
      options={navLooks}
      value={doc.navLook}
      onChange={navLook => onChange({ navLook })}
      className="grid-cols-5"
    >
      {l => (
        <span className="flex size-full">
          <span
            className={cn(
              "flex w-5 flex-col gap-1 p-1",
              l === "card" && "bg-foreground/8 m-0.75 mr-0 w-4.5 rounded-[3px]",
              l === "line" && "border-r",
              l === "tint" && "bg-soft",
              l === "dark" && "dark bg-background",
              l === "solid" && "bg-primary",
            )}
          >
            <Bars className={l === "solid" ? "bg-primary-foreground/70" : undefined} />
          </span>
          <span className="bg-foreground/5 m-1 flex-1 rounded-[2px]" />
        </span>
      )}
    </Thumbs>
  </div>
);

const Side = ({ doc, onChange }: { doc: Doc; onChange: Set }) =>
  doc.layout !== "top" && (
    <Choice
      label="Side"
      options={[
        ["left", "Left"],
        ["right", "Right"],
      ]}
      value={doc.side}
      onChange={side => onChange({ side })}
    />
  );
const Bar = ({ doc, onChange }: { doc: Doc; onChange: Set }) => (
  <Choice
    label="Top bar"
    options={[
      ["none", "None"],
      ["path", "Path"],
      ["full", "Full"],
    ]}
    value={doc.bar}
    onChange={bar => onChange({ bar })}
  />
);

const Add = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-muted-foreground hover:bg-accent hover:text-foreground -mx-2 flex h-8 items-center gap-1.5 rounded-sm px-2 text-[13px]"
  >
    <PikaIcon icon={PlusIcon} size={12} /> {children}
  </button>
);
const Remove = ({ label, ...props }: { label: string } & React.ComponentProps<"button">) => (
  <button
    type="button"
    aria-label={label}
    className="text-muted-foreground hover:text-critical-text grid size-7 shrink-0 place-items-center rounded-sm disabled:opacity-30"
    {...props}
  >
    <PikaIcon icon={MultipleCrossCancelIcon} size={12} />
  </button>
);

const More = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-muted-foreground hover:text-foreground flex items-center gap-0.5 text-xs"
  >
    {children} <PikaIcon icon={ChevronRightIcon} size={12} />
  </button>
);

/** Nothing is selected: everything around the cards, and the theme. */
export function DashboardForm({
  doc,
  onChange,
  onPick,
}: {
  doc: Doc;
  onChange: Set;
  onPick: (id: Region) => void;
}) {
  return (
    <>
      <Head title="Dashboard" />
      <Group title="Layout">
        <LayoutThumbs doc={doc} onChange={onChange} />
        <Side doc={doc} onChange={onChange} />
        <Choice
          label="Spacing"
          options={[
            ["tight", "Tight"],
            ["normal", "Normal"],
            ["roomy", "Roomy"],
          ]}
          value={doc.spacing}
          onChange={spacing => onChange({ spacing })}
        />
      </Group>
      <Group title="Theme">
        <Choice
          label="Mode"
          options={[
            ["light", "Light"],
            ["dark", "Dark"],
          ]}
          value={doc.dark ? "dark" : "light"}
          onChange={v => onChange({ dark: v === "dark" })}
        />
        <ColorPicker
          value={doc.color}
          onChange={color => onChange({ color })}
          className="justify-between"
        />
        <Row label="Corners">
          <CornerPicker value={doc.corner} onChange={corner => onChange({ corner })} />
        </Row>
        <p className="text-muted-foreground text-[13px]">Cards</p>
        <Thumbs
          label="Cards"
          options={looks.map(l => [l.id, l.name] as const)}
          value={doc.cards}
          onChange={cards => onChange({ cards })}
          className="grid-cols-4"
        >
          {l => <LookThumb look={l} />}
        </Thumbs>
        <p className="text-muted-foreground text-[13px]">Font</p>
        <FontPicker value={doc.font} onChange={font => onChange({ font })} />
      </Group>
      <Group title="Navigation" action={<More onClick={() => onPick("nav")}>Pages</More>}>
        <NavThumbs doc={doc} onChange={onChange} />
      </Group>
      <Group title="Top" action={<More onClick={() => onPick("heading")}>Heading</More>}>
        <Bar doc={doc} onChange={onChange} />
      </Group>
      <Group title="Bottom">
        <StatusFields doc={doc} onChange={onChange} />
      </Group>
    </>
  );
}

const StatusFields = ({ doc, onChange }: { doc: Doc; onChange: Set }) => (
  <>
    <Row label="Status line">
      <Switch
        aria-label="Status line"
        checked={!!doc.status}
        onChange={e => onChange({ status: e.target.checked ? "Updated today at 09:40" : "" })}
      />
    </Row>
    {doc.status && (
      <Text label="Text" value={doc.status} onChange={status => onChange({ status })} />
    )}
  </>
);

function Pages({ doc, onChange }: { doc: Doc; onChange: Set }) {
  const page = (i: number, change: Partial<Page>) =>
    onChange({ pages: doc.pages.map((p, k) => (k === i ? { ...p, ...change } : p)) });
  const move = (i: number, by: number) => {
    // The heading of a group stays where it is, the pages change places under it.
    const next = doc.pages.map(p => p);
    [next[i], next[i + by]] = [
      { ...next[i + by], group: next[i].group },
      { ...next[i], group: next[i + by].group },
    ];
    onChange({ pages: next });
  };
  const last = doc.pages.length - 1;
  return (
    <Group title="Pages" action={<span className="text-muted-foreground text-xs">Count</span>}>
      <ul className="space-y-1.5">
        {doc.pages.map((p, i) => (
          <li key={i} className="space-y-1.5">
            {p.group !== undefined && (
              <div className="flex items-center gap-1 pt-2">
                <input
                  aria-label={`Heading above ${p.label}`}
                  placeholder="Heading"
                  value={p.group}
                  onChange={e => page(i, { group: e.target.value })}
                  className={cn(input, "text-muted-foreground h-7 text-xs")}
                />
                <Remove
                  label={`Remove the heading ${p.group}`}
                  onClick={() => page(i, { group: undefined })}
                />
              </div>
            )}
            <div className="flex items-center gap-1">
              <IconPicker
                label={`Icon of ${p.label}`}
                value={p.icon}
                onChange={icon => page(i, { icon })}
                className="px-0"
              />
              <input
                aria-label={`Page ${i + 1}`}
                value={p.label}
                onChange={e => page(i, { label: e.target.value })}
                className={input}
              />
              <input
                aria-label={`Count of ${p.label}`}
                inputMode="numeric"
                placeholder="0"
                value={p.badge ?? ""}
                onChange={e =>
                  page(i, {
                    badge: Number(e.target.value.replace(/\D/g, "").slice(0, 4)) || undefined,
                  })
                }
                className={cn(input, "font-figure w-11 shrink-0 px-1 text-center")}
              />
              <Menu
                variant="ghost"
                size="icon-sm"
                align="end"
                aria-label={`More for ${p.label}`}
                button={<PikaIcon icon={ThreeDotsMenuHorizontalIcon} />}
                className="shrink-0"
                items={[
                  {
                    label: "Move up",
                    icon: <PikaIcon icon={ArrowUpIcon} />,
                    disabled: !i,
                    onSelect: () => move(i, -1),
                  },
                  {
                    label: "Move down",
                    icon: <PikaIcon icon={ArrowDownIcon} />,
                    disabled: i === last,
                    onSelect: () => move(i, 1),
                  },
                  {
                    label: "Heading above",
                    icon: <PikaIcon icon={FolderIcon} />,
                    disabled: p.group !== undefined,
                    onSelect: () => page(i, { group: "Group" }),
                  },
                  "divider",
                  {
                    label: "Remove",
                    icon: <PikaIcon icon={DeleteDustbin01Icon} />,
                    danger: true,
                    disabled: !last,
                    onSelect: () => onChange({ pages: doc.pages.filter((_, k) => k !== i) }),
                  },
                ]}
              />
            </div>
          </li>
        ))}
      </ul>
      {doc.pages.length < 16 && (
        <Add
          onClick={() =>
            onChange({ pages: [...doc.pages, { label: "New page", icon: "FileIcon" }] })
          }
        >
          Add a page
        </Add>
      )}
    </Group>
  );
}

/** One part of the frame: the navigation, the top bar, the heading or the status line. */
export function RegionForm({ region, doc, onChange }: { region: Region; doc: Doc; onChange: Set }) {
  if (region === "nav")
    return (
      <>
        <Head title="Navigation" />
        <Group title="Style">
          <NavThumbs doc={doc} onChange={onChange} />
          <Choice
            label="Layout"
            options={layouts}
            value={doc.layout}
            onChange={layout => onChange({ layout })}
          />
          <Side doc={doc} onChange={onChange} />
          <Choice
            label="Open page"
            options={[
              ["key", "Key"],
              ["soft", "Soft"],
              ["bar", "Bar"],
            ]}
            value={doc.mark}
            onChange={mark => onChange({ mark })}
          />
        </Group>
        <Group title="Product">
          <Row label="Name">
            <div className="flex items-center gap-1">
              <IconPicker
                label="Logo"
                value={doc.icon}
                onChange={icon => onChange({ icon })}
                className="px-0"
              />
              <input
                aria-label="Name"
                value={doc.name}
                onChange={e => onChange({ name: e.target.value })}
                className={input}
              />
            </div>
          </Row>
          <Row label="Search field">
            <Switch
              aria-label="Search field"
              checked={doc.search}
              onChange={e => onChange({ search: e.target.checked })}
            />
          </Row>
        </Group>
        <Pages doc={doc} onChange={onChange} />
        <Group title="Account">
          <Text
            label="Name"
            value={doc.user}
            placeholder="Nobody"
            onChange={user => onChange({ user })}
          />
          {doc.user && <Text label="Role" value={doc.role} onChange={role => onChange({ role })} />}
        </Group>
      </>
    );
  if (region === "bar")
    return (
      <>
        <Head title="Top bar" />
        <Group title="Content">
          <Bar doc={doc} onChange={onChange} />
          <p className="text-muted-foreground text-xs leading-relaxed">
            {
              {
                none: "The page starts with its heading.",
                path: "Shows the way to the open page.",
                full: "Adds search and notifications to the path.",
              }[doc.bar]
            }
          </p>
        </Group>
      </>
    );
  if (region === "status")
    return (
      <>
        <Head title="Status line" />
        <Group title="Content">
          <StatusFields doc={doc} onChange={onChange} />
        </Group>
      </>
    );
  return (
    <>
      <Head title="Heading" />
      <Group title="Content">
        <Text label="Title" value={doc.title} onChange={title => onChange({ title })} />
        <Text label="Line below" value={doc.about} onChange={about => onChange({ about })} />
        <Text
          label="Button"
          value={doc.action}
          placeholder="No button"
          onChange={action => onChange({ action })}
        />
      </Group>
      <Group title="Tabs">
        {doc.tabs.length > 0 && (
          <ul className="space-y-1.5">
            {doc.tabs.map((t, i) => (
              <li key={i} className="flex items-center gap-1">
                <input
                  aria-label={`Tab ${i + 1}`}
                  value={t}
                  onChange={e =>
                    onChange({ tabs: doc.tabs.map((o, k) => (k === i ? e.target.value : o)) })
                  }
                  className={input}
                />
                <Remove
                  label={`Remove ${t}`}
                  onClick={() => onChange({ tabs: doc.tabs.filter((_, k) => k !== i) })}
                />
              </li>
            ))}
          </ul>
        )}
        {doc.tabs.length < 8 && (
          <Add
            onClick={() =>
              onChange({
                tabs: doc.tabs.length ? [...doc.tabs, "New tab"] : ["Overview", "Details"],
              })
            }
          >
            {doc.tabs.length ? "Add a tab" : "Add tabs"}
          </Add>
        )}
      </Group>
    </>
  );
}

/** Twelve steps to press or to sweep over with the arrow keys. */
function Width({ value, onChange }: { value: number; onChange: (w: number) => void }) {
  const name = React.useId();
  return (
    <>
      <div role="radiogroup" aria-label="Width" className="flex gap-0.5">
        {Array.from({ length: 12 }, (_, i) => (
          <label
            key={i}
            title={i ? `${i + 1} of 12` : undefined}
            className={cn(
              "has-focus-visible:outline-ring relative h-6 flex-1 rounded-[2px] has-focus-visible:outline-2 has-focus-visible:outline-offset-1",
              i < value ? "bg-primary" : "bg-muted",
            )}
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
      <Segmented
        label="Common widths"
        options={[
          { value: "3", label: "¼" },
          { value: "4", label: "⅓" },
          { value: "6", label: "½" },
          { value: "8", label: "⅔" },
          { value: "12", label: "Full" },
        ]}
        value={String(value)}
        onChange={v => onChange(Number(v))}
        className="flex"
      />
    </>
  );
}

const cardLooks: readonly (readonly [CardLook | "", string])[] = [
  ["", "Theme"],
  ...looks.map(l => [l.id, l.name] as const),
  ["solid", "Solid"],
];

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
  "curve",
  "readout",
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
    <>
      <Head title={kind.title}>
        {tile.kind !== "heading" && (
          <Link
            href={`/docs/${kind.part}`}
            target="_blank"
            className="text-muted-foreground hover:text-foreground shrink-0 font-mono text-xs underline decoration-(--input) underline-offset-3"
          >
            {componentOf(tile.kind)}
          </Link>
        )}
      </Head>
      <Group title="Content">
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
        {chart && <ChartData {...props} />}
        {"focus" in kind.props && (
          <Row label="Highlight">
            <select
              aria-label="Highlight"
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
          </Row>
        )}
        <Fields
          {...props}
          only={k => !last(k) && k !== "focus" && !(chart && ["data", "series", "x"].includes(k))}
        />
      </Group>
      {hasLook(tile.kind) && (
        <Group title="Style">
          <Thumbs
            label="Card style"
            options={cardLooks}
            value={tile.look ?? ""}
            onChange={look => onChange({ ...tile, look: look || undefined })}
            className="grid-cols-4"
          >
            {l =>
              l ? (
                <LookThumb look={l} />
              ) : (
                <span className="text-muted-foreground text-xs">Auto</span>
              )
            }
          </Thumbs>
        </Group>
      )}
      <Group
        title="Size"
        action={
          <span className="text-muted-foreground font-figure text-xs">{tile.w} of 12 columns</span>
        }
      >
        <Width value={tile.w} onChange={w => onChange({ ...tile, w })} />
      </Group>
      {Object.keys(kind.props).some(last) && (
        <details className="group/more border-t">
          <summary className="hover:bg-foreground/4 flex list-none items-center justify-between px-4 py-3 text-[13px] font-medium [&::-webkit-details-marker]:hidden">
            More
            <PikaIcon
              icon={ChevronRightIcon}
              size={14}
              className="text-muted-foreground transition-transform group-open/more:rotate-90 motion-reduce:transition-none"
            />
          </summary>
          <div className="space-y-3 px-4 pb-5">
            <Fields {...props} only={last} />
          </div>
        </details>
      )}
    </>
  );
}
