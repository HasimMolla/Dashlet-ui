import { arc, Bar, Box, Cone, disc, go, line, On, rect, Solid } from "./draw";
import type { Drawing } from "./scenes";

/** Head and shoulders, flat, for cards and lists. */
const face = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={3} className="art-dot" />
    <path d="M-5.5 10a5.5 5.5 0 0 1 11 0z" className="art-dot" />
  </g>
);

/** Rows of writing, flat: each is [x, y, length]. */
const rows = (...list: [number, number, number][]) => (
  <path d={list.map(([x, y, l]) => `M${x} ${y}h${l}`).join("")} className="art-mark art-soft" />
);

const coin = (x: number, y: number, z: number, look: "paper" | "accent" = "paper", r = 8) => (
  <Solid at={[x, y, z]} shape={disc(r)} deep={3} look={look}>
    <circle r={r * 0.62} />
  </Solid>
);

export const office = {
  // A padlock in front of the list of people it lets in.
  admin: [
    -31,
    -66,
    120,
    <>
      <Solid on="left" at={[0, 0, 64]} shape={rect(70, 58, 4)} deep={4}>
        <path d="M0 9H70" />
        {[20, 34, 48].map(y => (
          <g key={y}>
            {face(9, y - 3, 0.7)}
            {rows([18, y, y === 34 ? 14 : 20])}
          </g>
        ))}
      </Solid>
      <Solid on="left" at={[37, 16, 30]} shape={rect(36, 30, 4)} deep={15}>
        <circle cx={18} cy={12.5} r={4} className="art-lamp" />
        <path d="M18 13v7.5" className="art-mark art-pen" style={{ strokeWidth: 3 }} />
      </Solid>
      {[44, 61.5].map(x => (
        <Box key={x} at={[x, 21, 30]} size={[4.5, 4.5, 8]} look="mid" />
      ))}
      <g {...go("move", { by: [0, 0, 7] })}>
        <Solid
          on="left"
          at={[55, 21, 39]}
          shape={[
            ...arc(0, 0, 11, 180, 360, 16),
            [11, 9],
            [6.5, 9],
            ...arc(0, 0, 6.5, 360, 180, 16),
            [-6.5, 9],
            [-11, 9],
          ]}
          deep={4.5}
          look="mid"
        />
      </g>
    </>,
  ],
  // A box of contact cards. One is pulled up.
  crm: [
    -43,
    -42,
    94,
    <>
      <Box at={[0, 0, 0]} size={[54, 44, 2]} />
      <Solid on="left" at={[0, 0, 26]} shape={rect(54, 26)} deep={3} />
      <Solid on="right" at={[0, 44, 26]} shape={rect(44, 26)} deep={3} />
      {[8, 15].map((y, i) => (
        <Solid
          key={y}
          on="left"
          at={[5, y, 36]}
          shape={[
            [0, 0],
            [4 + i * 14, 0],
            [6 + i * 14, -5],
            [16 + i * 14, -5],
            [18 + i * 14, 0],
            [44, 0],
            [44, 32],
            [0, 32],
          ]}
          deep={1.5}
          look="mid"
        />
      ))}
      <g {...go("move", { by: [0, 0, -16] })}>
        <Solid on="left" at={[5, 23, 54]} shape={rect(44, 40, 3)} deep={1.5}>
          <circle cx={11} cy={12} r={7} />
          {face(11, 10, 0.75)}
          {rows([23, 9, 14], [23, 15, 9])}
          <path d="M6 24h32" className="art-mark art-soft" />
        </Solid>
      </g>
      <Solid
        on="left"
        at={[5, 31, 34]}
        shape={[
          [0, 0],
          [30, 0],
          [32, -5],
          [40, -5],
          [42, 0],
          [44, 0],
          [44, 30],
          [0, 30],
        ]}
        deep={1.5}
        look="mid"
      />
      <Solid on="right" at={[51, 44, 26]} shape={rect(44, 26)} deep={3} />
      <Solid on="left" at={[0, 41, 26]} shape={rect(54, 26)} deep={3}>
        <rect x={17} y={8} width={20} height={9} rx={1} />
        <path d="M21 12.5h12" className="art-mark art-pen" />
      </Solid>
    </>,
  ],
  // Goods, money, orders and machines around one core.
  erp: [
    -78,
    -47,
    157,
    <>
      <Box at={[-6, -6, 0]} size={[90, 90, 3]} round={8} />
      <path
        d={line([38, 12, 3], [38, 64, 3]) + line([12, 38, 3], [64, 38, 3])}
        strokeDasharray="2.5 2.5"
      />
      <path
        d={line([13, 13, 3], [63, 13, 3], [63, 63, 3], [13, 63, 3]) + "z"}
        strokeDasharray="2.5 2.5"
      />
      <Box at={[2, 2, 3]} size={[22, 22, 18]}>
        <path d="M8 0h6v22H8z" className="art-mid art-0" />
      </Box>
      {[3, 6.5, 10, 13.5].map(z => (
        <Solid key={z} at={[63, 13, z]} shape={disc(10.5)} deep={3.5}>
          <circle r={6.5} />
        </Solid>
      ))}
      <Box at={[27, 27, 3]} size={[22, 22, 0]} round={4} look="ghost" />
      <g {...go("move", { by: [0, 0, 8] })}>
        <Box at={[27, 27, 5]} size={[22, 22, 9]} round={4} look="accent" />
      </g>
      {[3, 6].map(z => (
        <Box key={z} at={[2, 50, z]} size={[22, 26, 3]}>
          {z > 3 && rows([5, 7, 12], [5, 13, 12], [5, 19, 7])}
        </Box>
      ))}
      <Solid
        at={[63, 63, 3]}
        shape={Array.from({ length: 8 }, (_, i) => [
          ...arc(0, 0, 13, i * 45 - 9, i * 45 + 9, 2),
          ...arc(0, 0, 9.5, i * 45 + 14, i * 45 + 31, 2),
        ]).flat()}
        deep={6}
        look="mid"
      >
        <circle r={4} className="art-paper art-0" />
      </Solid>
    </>,
  ],
  // A question over the chart that answers it.
  assistant: [
    -46,
    -76,
    130,
    <>
      <Box at={[0, 4, 0]} size={[74, 24, 3]} round={3} />
      <g {...go("move", { by: [0, 0, 4] })}>
        <Solid
          on="left"
          at={[2, -6, 72]}
          shape={[
            ...arc(6, 6, 6, 180, 270),
            ...arc(56, 6, 6, 270, 360),
            ...arc(56, 30, 6, 0, 90),
            [24, 36],
            [13, 46],
            [13, 36],
            ...arc(6, 30, 6, 90, 180),
          ]}
          deep={5}
        >
          <path
            d="M25 13.5a6 6 0 1 1 9 5.2c-2.2 1.2-3 2.4-3 4.8"
            className="art-mark"
            style={{ strokeWidth: 3 }}
          />
          <circle cx={31} cy={29} r={2} className="art-dot" />
        </Solid>
      </g>
      <Bar at={[6, 11, 3]} size={[11, 10, 12]} from={0.5} />
      <Bar at={[23, 11, 3]} size={[11, 10, 21]} from={0.3} delay={0.15} />
      <Bar at={[40, 11, 3]} size={[11, 10, 17]} from={0.6} delay={0.3} />
      <Bar at={[57, 11, 3]} size={[11, 10, 32]} from={0.25} delay={0.45} look="accent" />
    </>,
  ],
  // A bank with columns, and a coin on its way in.
  banking: [
    -48,
    -40,
    103,
    <>
      <Box at={[0, 0, 0]} size={[60, 46, 3]} />
      <Box at={[3, 3, 3]} size={[54, 40, 3]} />
      <Box at={[8, 8, 6]} size={[44, 24, 26]} look="mid" />
      {[10, 22, 34, 46].map(x => (
        <Solid key={x} at={[x + 2, 37, 6]} shape={disc(3)} deep={26} />
      ))}
      <Box at={[4, 4, 32]} size={[52, 38, 4]} />
      <Solid
        on="left"
        at={[4, 4, 36]}
        shape={[
          [0, 0],
          [26, -15],
          [52, 0],
        ]}
        deep={38}
      >
        <circle cx={26} cy={-6} r={3} />
      </Solid>
      <g className="art-ghost">
        <On at={[30, 64, 0]}>
          <path d="M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
        </On>
      </g>
      <g {...go("move", { by: [0, 0, -7] })}>{coin(30, 64, 7, "accent", 9)}</g>
    </>,
  ],
  // Candlesticks in front of their grid.
  trading: [
    -20,
    -66,
    114,
    <>
      <Solid on="left" at={[0, 0, 64]} shape={rect(88, 64, 3)} deep={3}>
        <path d="M0 16H88M0 32H88M0 48H88" className="art-soft" strokeDasharray="2.5 2.5" />
      </Solid>
      {(
        [
          [14, 16, 12, "ink"],
          [29, 12, 16, "paper"],
          [44, 24, 14, "paper"],
          [59, 20, 12, "ink"],
        ] as const
      ).map(([x, z, h, look], i) => (
        <g key={x} {...go("move", { by: [0, 0, i % 2 ? 6 : -5], delay: i * 0.2 })}>
          <path d={line([x + 4, 8, z - 6], [x + 4, 8, z])} className="art-mark" />
          <Box at={[x, 6, z]} size={[8, 5, h]} look={look} />
          <path d={line([x + 4, 8, z + h], [x + 4, 8, z + h + 7])} className="art-mark" />
        </g>
      ))}
      <path d={line([78, 8, 21], [78, 8, 27])} className="art-mark" />
      <Bar at={[74, 6, 27]} size={[8, 5, 22]} from={0.25} look="accent" />
      <g {...go("move", { by: [0, 0, -16.5] })}>
        <path d={line([78, 8, 49], [78, 8, 56])} className="art-mark" />
      </g>
    </>,
  ],
  // An adding machine that prints its strip.
  accounting: [
    -58,
    -49,
    104,
    <>
      <Box at={[0, 0, 0]} size={[46, 60, 8]} round={4} />
      <Box at={[2, 3, 8]} size={[42, 16, 11]} round={3} look="mid" />
      <On side="left" at={[9, 9, 53]}>
        <svg width={28} height={35} x={-1} y={-1} overflow="hidden">
          <g {...go("move", { flat: [0, 24] })}>
            <path
              d="M1 1l2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2V36H1z"
              className="art-paper art-0"
            />
            {rows([5, 9, 10], [5, 14, 8], [5, 19, 11], [20, 9, 3], [20, 14, 3], [20, 19, 3])}
            <path d="M5 26h18" className="art-mark art-pen" />
          </g>
        </svg>
      </On>
      <On side="left" at={[2, 19, 19]}>
        <rect x={6} y={2.5} width={30} height={6} rx={1} className="art-ink art-0" />
      </On>
      {[24, 33, 42, 51].map((y, r) =>
        [5, 14, 23, 32].map((x, c) => {
          const enter = r === 3 && c === 3;
          return (
            <g
              key={x}
              {...(enter || (r === 1 && c === 1)
                ? go("move", { by: [0, 0, -2], time: 2, delay: c / 3 })
                : {})}
            >
              <Box
                at={[x, y, 8]}
                size={[7, 6, 3]}
                round={1}
                look={enter ? "ink" : c === 3 ? "mid" : "paper"}
              />
            </g>
          );
        }),
      )}
    </>,
  ],
  // An app in a window whose plan renews, with the other plans behind it.
  saas: [
    -8,
    -67,
    101,
    <>
      <Solid on="left" at={[16, -22, 62]} shape={rect(66, 50, 4)} deep={3} look="ghost" />
      <Solid on="left" at={[8, -10, 58]} shape={rect(66, 50, 4)} deep={3} look="mid" />
      <Solid on="left" at={[0, 2, 54]} shape={rect(66, 50, 4)} deep={3}>
        <path d="M0 9H66" />
        {[6, 11, 16].map(x => (
          <circle key={x} cx={x} cy={4.5} r={1.2} className="art-dot" />
        ))}
        <g transform="translate(23 29)">
          <g {...go("turn", { angle: 360, time: 5 })}>
            <path
              d="M-11.3-4.1A12 12 0 0 1 9.2-7.7M11.3 4.1A12 12 0 0 1-9.2 7.7"
              className="art-mark art-pen"
              style={{ strokeWidth: 3 }}
            />
            <path
              d="M10.5-13.5v7h-7M-10.5 13.5v-7h7"
              className="art-mark art-pen"
              style={{ strokeWidth: 3 }}
            />
          </g>
        </g>
        {rows([43, 20, 16], [43, 27, 11], [43, 34, 14], [43, 41, 8])}
      </Solid>
    </>,
  ],
  // A shop with an awning and a parcel at the door.
  retail: [
    -46,
    -52,
    110,
    <>
      <Box at={[0, 0, 0]} size={[64, 34, 48]} />
      <Box at={[3, 3, 48]} size={[58, 28, 0]} look="mid" />
      <On side="left" at={[0, 34, 48]}>
        <path d="M6 14h28v26H6z" className="art-mid art-4" />
        <path d="M20 14v26" />
        <path d="M41 48V14h16v34" className="art-ink art-4" />
        <circle cx={53.5} cy={34} r={1.5} className="art-paper art-0" />
      </On>
      <On side="right" at={[64, 34, 48]}>
        <path d="M9 16h16v18H9zM17 16v18" className="art-mid art-7" />
      </On>
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <g key={i} className={i % 2 ? "art-paper" : "art-ink"}>
          <path
            d={
              line([i * 8, 34, 44], [i * 8 + 8, 34, 44], [i * 8 + 8, 44, 38], [i * 8, 44, 38]) + "z"
            }
            className="art-0"
          />
          <On side="left" at={[i * 8, 44, 38]}>
            <path d="M0 0H8V1a4 3 0 0 1-8 0z" className="art-3" />
          </On>
        </g>
      ))}
      <path d={line([64, 34, 44], [64, 44, 38], [64, 34, 38]) + "z"} className="art-paper art-8" />
      <g {...go("move", { by: [0, 16, 0] })}>
        <Box at={[42, 40, 0]} size={[14, 14, 12]} look="accent">
          <path d="M7 0v14" />
        </Box>
      </g>
    </>,
  ],
  // A megaphone, heard in rings.
  marketing: [
    -16,
    -66,
    114,
    <>
      <Cone on="right" at={[-8, 0, 30]} r={[7, 9]} deep={14} look="mid" />
      <Solid on="right" at={[12, 4, 28]} shape={rect(8, 40, 3)} deep={9} look="mid" />
      <Cone on="right" at={[6, 0, 30]} r={[9, 25]} deep={40}>
        <circle r={20.5} className="art-mid art-8" />
        <circle r={7} className="art-ink art-0" />
      </Cone>
      {[0, 1, 2].map(i => (
        <On key={i} side="right" at={[58 + i * 9, 0, 30]}>
          <g {...go("fade", { time: 3, delay: i * 0.3 })}>
            <path
              d={`M${20 + i * 4} ${-13 - i * 3}Q${28 + i * 5} 0 ${20 + i * 4} ${13 + i * 3}`}
              className="art-mark art-pen"
            />
          </g>
        </On>
      ))}
    </>,
  ],
  // The sales funnel. Many deals go in, one comes out.
  sales: [
    -56,
    -94,
    112,
    <>
      <On at={[0, 0, 0]}>
        <g className="art-ghost">
          <path d="M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0" />
        </g>
      </On>
      <g {...go("move", { by: [0, 0, 12] })}>{coin(0, 0, 0, "accent", 9)}</g>
      <Cone at={[0, 0, 18]} r={[6, 8]} deep={10} look="mid" />
      <Cone at={[0, 0, 32]} r={[9, 18]} deep={12} shade={4} />
      <Cone at={[0, 0, 48]} r={[19, 32]} deep={16} shade={3}>
        <circle r={27} className="art-mid art-6" />
      </Cone>
      {[
        [-10, -8, 60],
        [10, -4, 62],
        [-4, 10, 61],
      ].map(([x, y, z], i) => (
        <g key={i} {...go("move", { by: [0, 0, 10], delay: i * 0.3 })}>
          {coin(x, y, z, "paper", 7)}
        </g>
      ))}
    </>,
  ],
  // The paper, folded, with the next one coming off the press.
  media: [
    -59,
    -36,
    105,
    <>
      {[0, 4, 8].map(z => (
        <Solid key={z} at={[0, 0, z]} shape={rect(50, 66, 2)} deep={3} look={z ? "paper" : "mid"} />
      ))}
      <Solid at={[0, 0, 13]} shape={rect(50, 66, 2)} deep={0} look="ghost" />
      <g {...go("move", { by: [0, 0, -9] })}>
        <Solid at={[0, 0, 22]} shape={rect(50, 66, 2)} deep={3}>
          <path
            d="M6 14V5l5 9V5M20 5h-5v9h5M15 9.5h4M24 5l2.5 9L29 7l2.5 7L34 5M44 6c-1-1.3-6-1.5-6 1.3 0 3 6 1.5 6 4.2 0 3-5 2.8-6 1"
            className="art-mark"
          />
          <path d="M5 19H45" />
          <rect x={5} y={24} width={22} height={17} className="art-accent art-0" />
          {rows(
            [32, 26, 12],
            [32, 32, 12],
            [32, 38, 9],
            [6, 48, 16],
            [6, 54, 16],
            [6, 60, 11],
            [28, 48, 16],
            [28, 54, 16],
            [28, 60, 16],
          )}
        </Solid>
      </g>
    </>,
  ],
} satisfies Record<string, Drawing>;
