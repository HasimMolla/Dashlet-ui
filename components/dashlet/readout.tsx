import { cn } from "@/lib/utils";

/* 5x7 glyphs, one hex pair per column, lowest bit at the top. */
const FONT: Record<string, string> = {
  " ": "000000",
  "!": "5f",
  '"': "070007",
  "#": "147f147f14",
  $: "242a7f2a12",
  "%": "2313086462",
  "&": "3649562050",
  "'": "07",
  "(": "1c2241",
  ")": "41221c",
  "*": "2a1c7f1c2a",
  "+": "08083e0808",
  ",": "5030",
  "-": "08080808",
  ".": "6060",
  "/": "2010080402",
  "0": "3e5149453e",
  "1": "00427f4000",
  "2": "7249494946",
  "3": "2141494d33",
  "4": "1814127f10",
  "5": "2745454539",
  "6": "3c4a494931",
  "7": "4121110907",
  "8": "3649494936",
  "9": "464949291e",
  ":": "3636",
  "<": "08142241",
  "=": "14141414",
  ">": "41221408",
  "?": "0201590906",
  A: "7c1211127c",
  B: "7f49494936",
  C: "3e41414122",
  D: "7f4141413e",
  E: "7f49494941",
  F: "7f09090901",
  G: "3e41415173",
  H: "7f0808087f",
  I: "417f41",
  J: "2040413f01",
  K: "7f08142241",
  L: "7f40404040",
  M: "7f021c027f",
  N: "7f0408107f",
  O: "3e4141413e",
  P: "7f09090906",
  Q: "3e4151215e",
  R: "7f09192946",
  S: "2649494932",
  T: "03017f0103",
  U: "3f4040403f",
  V: "1f2040201f",
  W: "3f4038403f",
  X: "6314081463",
  Y: "0304780403",
  Z: "6159494d43",
  "°": "020502",
  "₹": "1535554f05",
  "€": "143e555541",
  "£": "487e494962",
  "↑": "04027f0204",
  "↓": "10207f2010",
};

const toRows = (text: string, even?: boolean) => {
  const cols = [...text.toUpperCase()].flatMap((ch, i) => {
    let hex = FONT[ch] ?? FONT["?"];
    if (even)
      hex = hex.padStart(hex.length + Math.floor((10 - hex.length) / 4) * 2, "0").padEnd(10, "0");
    const glyph = hex.match(/../g)!.map(h => parseInt(h, 16));
    return i ? [0, ...glyph] : glyph;
  });
  return Array.from({ length: 7 }, (_, y) => cols.map(c => ((c >> y) & 1 ? "#" : ".")).join(""));
};

export interface DotMatrixProps extends React.ComponentProps<"svg"> {
  /** One string per row; "#" is a lit dot. */
  rows: string[];
}

/** Draws a bitmap as lit and unlit dots. */
export function DotMatrix({ rows, className, ...props }: DotMatrixProps) {
  const w = Math.max(...rows.map(row => row.length));
  const off = rows.map((_, y) => `M.5,${y + 0.5}H${w}`).join("");
  const on = rows
    .flatMap((row, y) => [...row].map((c, x) => (c === "#" ? `M${x + 0.5},${y + 0.5}h.01` : "")))
    .join("");
  return (
    <svg
      viewBox={`0 0 ${w} ${rows.length}`}
      className={cn("block", className)}
      fill="none"
      strokeLinecap="round"
      strokeWidth={0.78}
      aria-hidden
      {...props}
    >
      <path d={off} strokeDasharray="0 1" className="stroke-foreground/9" />
      <path d={on} className="stroke-primary-text" />
    </svg>
  );
}

export interface DotTextProps extends Omit<DotMatrixProps, "rows"> {
  text: string;
  /** Give every character the same width, so columns line up. */
  even?: boolean;
}

/** Text as dots, with no housing. Decorative: give the text to screen readers yourself. */
export function DotText({ text, even, ...props }: DotTextProps) {
  return <DotMatrix rows={toRows(text, even)} {...props} />;
}

export interface ReadoutProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Letters, digits and common symbols, including $ ₹ € £ % °. */
  value: string;
  /** What the number is, for screen readers. */
  label?: string;
  /** Pad to this many characters so the display does not change width. */
  chars?: number;
  /** Height and other classes for the dots. */
  dotClassName?: string;
}

/** A dot-matrix display: reflective LCD in light themes, glowing LED in dark. */
export function Readout({
  value,
  label,
  chars = 0,
  className,
  dotClassName,
  ...props
}: ReadoutProps) {
  return (
    <div
      role="img"
      aria-label={label ? `${label}: ${value}` : value}
      className={cn(
        "bg-tray inline-flex w-fit max-w-full rounded-md px-3 py-2.5",
        className,
      )}
      {...props}
    >
      <DotText text={value.padStart(chars)} className={cn("h-7 w-auto max-w-full", dotClassName)} />
    </div>
  );
}
