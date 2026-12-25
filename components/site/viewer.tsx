"use client";

import * as React from "react";
import { PikaIcon } from "@pikaicons/react";
import { ChevronDownIcon, ExternalLinkSquareIcon, RefreshIcon } from "@pikaicons/core-free";
import { fonts, looks } from "@/config/catalog";
import { Button, buttonStyles } from "@/components/dashlet/button";
import { useWidth } from "@/components/dashlet/chart";
import { Popover } from "@/components/dashlet/popover";
import { Segmented } from "@/components/dashlet/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { Dressed, useDress, type Design } from "@/components/site/industries/dress";
import { ColorPicker, FontPicker, LookPicker } from "@/components/site/style";
import { devices, DevicePicker, Window, type Device } from "@/components/site/window";

const MIN = 320;

/** A working screen in a frame that can be made narrower, and dressed in another style. */
export function Viewer({ slug, name, design }: { slug: string; name: string; design: Design }) {
  const [dress, change, reset] = useDress(design);
  const [room, max] = useWidth(1200);
  const frame = React.useRef<HTMLDivElement>(null);
  /** Pixels, or null for all the room there is. */
  const [width, setWidth] = React.useState<number | null>(null);
  const now = Math.min(width ?? max, max);
  const resize = (px: number) => setWidth(px >= max ? null : Math.max(MIN, Math.round(px)));

  const device: Device =
    devices.find(d => width && width <= Number(d.value) && Number(d.value) < 1000)?.value ??
    devices[0].value;

  const { color, font, cards } = { ...design, ...dress };
  const changed = Object.entries(dress);
  const code = [
    `<${name}`,
    ...changed.map(([k, v]) => `${k === "theme" ? k : `data-${k}`}="${v}"`),
    "/>",
  ].join(" ");
  const pick = (what: string, value: string) => (
    <>
      <span className="text-muted-foreground font-normal">{what}</span> {value}
      <PikaIcon icon={ChevronDownIcon} />
    </>
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <ColorPicker value={color} onChange={v => change({ color: v })} />
        <div className="flex gap-2">
          <Popover
            button={pick("Font", fonts.find(f => f.id === font)!.name)}
            size="md"
            panelClassName="w-80 max-w-[calc(100vw-1rem)] p-3"
          >
            <FontPicker value={font} onChange={v => change({ font: v })} />
          </Popover>
          <Popover
            button={pick("Cards", looks.find(l => l.id === cards)!.name)}
            size="md"
            panelClassName="w-80 max-w-[calc(100vw-1rem)] p-3"
          >
            <LookPicker value={cards} onChange={v => change({ cards: v })} />
          </Popover>
        </div>
        <Segmented
          label="Light or dark"
          size="md"
          value={dress.theme ?? "auto"}
          onChange={v => change({ theme: v === "auto" ? undefined : v })}
          options={[
            { value: "auto", label: "Auto" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
        <div className="ml-auto flex min-w-0 items-center gap-1">
          {changed.length > 0 && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <PikaIcon icon={RefreshIcon} /> Back to original
            </Button>
          )}
          <code className="min-w-0 truncate font-mono text-[12.5px]">
            <span className="text-muted-foreground">&lt;</span>
            {name}
            {changed.map(([k, v]) => (
              <React.Fragment key={k}>
                {" "}
                <span className="text-primary-text">{k === "theme" ? k : `data-${k}`}</span>
                =&quot;{v}&quot;
              </React.Fragment>
            ))}
            <span className="text-muted-foreground"> /&gt;</span>
          </code>
          <CopyButton text={code} label="Copy the tag" />
        </div>
      </div>
      <div ref={room}>
        <div
          ref={frame}
          className="relative mx-auto max-w-full transition-[width] duration-300 has-[[role=separator]:active]:transition-none motion-reduce:transition-none"
          style={{ width: width ?? "100%" }}
        >
          <Window
            address={`yourcompany.app/${slug}`}
            tools={
              <>
                <span className="text-muted-foreground font-figure text-xs tabular-nums max-sm:hidden">
                  {now} px
                </span>
                <DevicePicker
                  value={device}
                  onChange={v => setWidth(v === devices[0].value ? null : Number(v))}
                  className="max-sm:hidden"
                />
                <a
                  href={`/view/${slug}${changed.length ? `#${new URLSearchParams(changed)}` : ""}`}
                  title="Open the full page"
                  className={buttonStyles({ variant: "ghost", size: "icon-sm" })}
                >
                  <PikaIcon icon={ExternalLinkSquareIcon} />
                  <span className="sr-only">Open the full page</span>
                </a>
              </>
            }
          >
            <Dressed
              slug={slug}
              design={design}
              className="h-[36rem] overflow-auto sm:h-[clamp(38rem,100dvh-13rem,60rem)]"
            />
          </Window>
          <div
            role="separator"
            aria-label="Width of the screen. Use the arrow keys."
            aria-orientation="vertical"
            aria-valuemin={MIN}
            aria-valuemax={max}
            aria-valuenow={now}
            tabIndex={0}
            onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={e => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const { left, right } = frame.current!.getBoundingClientRect();
              resize((e.clientX - 14 - (left + right) / 2) * 2);
            }}
            onKeyDown={e => {
              const step = { ArrowLeft: -20, ArrowRight: 20 }[e.key];
              if (step) resize(now + step);
            }}
            className="group absolute inset-y-0 left-full flex w-7 cursor-ew-resize touch-none items-center justify-center rounded-md max-sm:hidden"
          >
            <span className="bg-foreground/25 group-hover:bg-primary group-active:bg-primary h-12 w-1 rounded-full transition-colors" />
          </div>
        </div>
      </div>
    </>
  );
}
