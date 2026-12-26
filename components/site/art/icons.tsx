import { Box, disc, go, line, On, rect, Solid } from "./draw";
import type { Drawing } from "./scenes";

/** Plain ones for menus. They must read at 40 pixels, so each has few lines. */
export const icons = {
  terminal: [
    -15,
    -41,
    64,
    <>
      {" "}
      <Solid on="left" at={[0, 0, 40]} shape={rect(44, 38, 3)} deep={5} look="ink">
        <path d="M9 10l8 7-8 7" className="art-mark art-light" style={{ strokeWidth: 3.5 }} />
        <g {...go("fade", { time: 2 })}>
          <path d="M22 26h11" className="art-mark art-light" style={{ strokeWidth: 3.5 }} />
        </g>
      </Solid>
    </>,
  ],
  package: [
    -40,
    -38,
    81,
    <>
      <Box at={[0, 0, 0]} size={[40, 40, 24]} />
      <g {...go("move", { by: [0, 0, 7] })}>
        <Box at={[-2, -2, 24]} size={[44, 44, 8]}>
          <path d="M17 0h10v44H17z" className="art-mid art-0" />
        </Box>
      </g>
    </>,
  ],
  sheets: [
    -39,
    -28,
    78,
    <>
      {[0, 9, 18].map((z, i) => (
        <g key={z} {...go("move", { by: [0, 0, i * 4] })}>
          <Box at={[0, 0, z]} size={[44, 44, 4]} round={3} look={i === 2 ? "mid" : "paper"} />
        </g>
      ))}
    </>,
  ],
  tiles: [
    -39,
    -21,
    79,
    <>
      {[
        [0, 0],
        [24, 0],
        [0, 24],
        [24, 24],
      ].map(([x, y], i) => (
        <g key={i} {...go("move", { by: [0, 0, 7], delay: i * 0.25 })}>
          <Box at={[x, y, 0]} size={[20, 20, 8]} round={2} look={i === 3 ? "accent" : "paper"} />
        </g>
      ))}
    </>,
  ],
  // A plug and its socket, for the connection to an assistant.
  plug: [
    -30,
    -41,
    81,
    <>
      <Box at={[0, 0, 0]} size={[12, 34, 34]} round={3} look="mid" />
      <On side="right" at={[12, 34, 34]}>
        <circle cx={17} cy={17} r={12} className="art-paper art-6" />
        <circle cx={12} cy={17} r={2.5} className="art-dot" />
        <circle cx={22} cy={17} r={2.5} className="art-dot" />
      </On>
      <g {...go("move", { by: [-13, 0, 0] })}>
        <Solid on="right" at={[25, 12, 17]} shape={disc(2)} deep={18} look="ink" />
        <Solid on="right" at={[25, 22, 17]} shape={disc(2)} deep={18} look="ink" />
        <Solid on="right" at={[43, 17, 17]} shape={disc(11)} deep={14} look="accent" />
        <Solid on="right" at={[57, 17, 17]} shape={disc(4)} deep={12} look="ink" />
      </g>
    </>,
  ],
  book: [
    -46,
    -25,
    81,
    <>
      <Box at={[0, 0, 0]} size={[38, 50, 3]} look="mid" />
      <Box at={[2, 1, 3]} size={[34, 46, 8]} />
      <path d={line([2, 47, 7], [36, 47, 7])} className="art-soft" />
      <g {...go("move", { by: [0, 0, 5] })}>
        <Box at={[0, 0, 11]} size={[38, 50, 3]} look="mid">
          <path d="M6 0V50" />
          <path d="M14 13h16M14 21h10" className="art-mark" style={{ strokeWidth: 3 }} />
        </Box>
      </g>
    </>,
  ],
  swatches: [
    -24,
    -8,
    61,
    <>
      {(["ink", "mid", "paper", "accent"] as const).map((look, i) => (
        <g key={look} {...go("move", { by: [-i * 3, 0, 0], delay: i * 0.1 })}>
          <Box at={[i * 7, i * 11, i * 3]} size={[42, 16, 3]} round={3} look={look}>
            <circle cx={35} cy={8} r={2} />
          </Box>
        </g>
      ))}
    </>,
  ],
  canvas: [
    -48,
    -23,
    96,
    <>
      <Box at={[0, 0, 0]} size={[54, 54, 3]} round={3} />
      <path
        d={line([12, 12, 3], [42, 12, 3], [42, 42, 3], [12, 42, 3]) + "z"}
        strokeDasharray="2.5 2.5"
      />
      <g {...go("move", { by: [0, 0, 6] })}>
        <Box at={[12, 12, 5]} size={[30, 30, 5]} look="mid" />
        {[
          [12, 12],
          [42, 12],
          [12, 42],
          [42, 42],
        ].map(([x, y]) => (
          <Box
            key={`${x} ${y}`}
            at={[x - 3.5, y - 3.5, 10]}
            size={[7, 7, 2]}
            look={x + y > 80 ? "accent" : "paper"}
          />
        ))}
      </g>
    </>,
  ],
} satisfies Record<string, Drawing>;
