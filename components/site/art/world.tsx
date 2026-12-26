import { arc, Ball, Box, Cone, disc, go, line, On, rect, Solid } from "./draw";
import type { Drawing } from "./scenes";

const wheel = (x: number, y: number, r = 5) => (
  <Solid on="left" at={[x, y, r]} shape={disc(r)} deep={3} look="ink">
    <circle r={r * 0.45} className="art-paper art-0" />
  </Solid>
);

/** A person as a plain token. */
const person = (x: number, y: number, look: "paper" | "mid" | "accent" | "ghost" = "paper") => {
  const [sx, sy] = [(x - y) * 0.866, (x + y) / 2];
  return (
    <g className={`art-${look}`}>
      <path
        d={`M${sx - 9.8} ${sy - 9}a9.8 9.8 0 0 1 19.6 0v9a9.8 5.66 0 0 1-19.6 0z`}
        className="art-1"
      />
      <path
        d={`M${sx + 1.5} ${sy - 18.7}a9.8 9.8 0 0 1 8.3 9.7v9a9.8 5.66 0 0 1-8.3 5.6z`}
        className="art-3 art-band"
      />
      <path
        d={`M${sx + 5} ${sy - 17.4}a9.8 9.8 0 0 1 4.8 8.4v9a9.8 5.66 0 0 1-4.8 4.9z`}
        className="art-5 art-band"
      />
      <path
        d={`M${sx + 7.7} ${sy - 15}a9.8 9.8 0 0 1 2.1 6v9a9.8 5.66 0 0 1-2.1 3.5z`}
        className="art-7 art-band"
      />
      <path
        d={`M${sx - 9.8} ${sy - 9}a9.8 9.8 0 0 1 19.6 0v9a9.8 5.66 0 0 1-19.6 0z`}
        className="art-line"
      />
      <Ball at={[x, y, 25]} r={5.5} look={look} />
    </g>
  );
};

const gear = (r: number, teeth: number) =>
  Array.from({ length: teeth }, (_, i) => {
    const step = 360 / teeth;
    return [
      ...arc(0, 0, r, (i - 0.2) * step, (i + 0.2) * step, 2),
      ...arc(0, 0, r * 0.76, (i + 0.32) * step, (i + 0.68) * step, 2),
    ];
  }).flat();

export const world = {
  // A ward bed with its monitor.
  healthcare: [
    -38,
    -58,
    111,
    <>
      <Box at={[36, -13, 0]} size={[12, 10, 2]} round={3} look="mid" />
      <Solid at={[42, -8, 2]} shape={disc(1.2)} deep={34} />
      <Solid on="left" at={[26, -10, 64]} shape={rect(34, 27, 3)} deep={5}>
        <rect x={3} y={3} width={28} height={21} rx={1.5} className="art-ink art-4" />
        <svg x={3} y={3} width={28} height={21} overflow="hidden">
          <g {...go("slide", { flat: [-28, 0], time: 3 })}>
            <path d="M0 12h8l2-3 3 9 4-14 3 8h16l2-3 3 9 4-14 3 8h8" className="art-mark art-pen" />
          </g>
        </svg>
      </Solid>
      <Solid on="right" at={[-3, 33, 30]} shape={rect(34, 26, 4)} deep={3} look="mid" />
      {wheel(6, 2, 3)}
      {wheel(66, 2, 3)}
      <Box at={[0, 0, 8]} size={[72, 32, 4]} look="mid" />
      <Box at={[1, 1, 12]} size={[70, 30, 7]} round={4} />
      <Box at={[4, 5, 19]} size={[14, 22, 4]} round={4} />
      <Box at={[26, 0, 18]} size={[45, 32, 3]} round={3} look="mid">
        <path d="M7 0V32" />
      </Box>
      <Solid on="right" at={[72, 33, 26]} shape={rect(34, 20, 4)} deep={3}>
        <path d="M17 5v10M12 10h10" className="art-mark" style={{ strokeWidth: 3.5 }} />
      </Solid>
      {wheel(6, 29, 3)}
      {wheel(66, 29, 3)}
    </>,
  ],
  // A mortarboard on two books.
  education: [
    -41,
    -43,
    97,
    <>
      {[0, 11].map((z, i) => (
        <g key={z} transform={`translate(${i * 3} ${i})`}>
          <Box at={[0, 0, z]} size={[58, 44, 2]} look="mid" />
          <Box at={[1, 1, z + 2]} size={[54, 41, 7]}>
            {null}
          </Box>
          <path d={line([1, 42, z + 4.5], [55, 42, z + 4.5])} className="art-soft" />
          <path d={line([1, 42, z + 7], [55, 42, z + 7])} className="art-soft" />
          <Box at={[0, 0, z + 9]} size={[58, 44, 2]} look="mid" />
        </g>
      ))}
      <g {...go("move", { by: [0, 0, 9] })}>
        <Cone at={[28, 21, 26]} r={[14, 15]} deep={12} look="ink" />
        <Box at={[4, -3, 38]} size={[48, 48, 2.5]} look="ink">
          <circle cx={24} cy={24} r={2} className="art-accent art-0" />
        </Box>
        <path d={line([28, 21, 41], [50, 43, 40.5])} className="art-mark art-pen" />
        <g transform={`translate(${((50 - 43) * 0.866).toFixed(2)} 6)`}>
          <g {...go("swing", { angle: 14, time: 4 })}>
            <path d="M0 0V14" className="art-mark art-pen" />
            <path d="M-2.5 14h5l1 8h-7z" className="art-accent art-0" />
          </g>
        </g>
      </g>
    </>,
  ],
  // The front desk: keys on the board, a bell on the counter.
  hotel: [
    -62,
    -71,
    131,
    <>
      <Solid on="left" at={[0, 0, 68]} shape={rect(62, 60, 3)} deep={4}>
        {[0, 1].map(r =>
          [0, 1, 2].map(c => {
            const mine = r === 0 && c === 2;
            return (
              <g key={`${r}${c}`} transform={`translate(${12 + c * 19} ${8 + r * 23})`}>
                <circle r={1.2} className="art-dot" />
                <g {...(mine ? go("swing", { angle: 16, time: 3 }) : {})}>
                  <path d="M0 0v4" />
                  <path
                    d="M-5 7l5-3 5 3v11h-10z"
                    className={mine ? "art-accent art-0" : "art-mid art-0"}
                  />
                </g>
              </g>
            );
          }),
        )}
      </Solid>
      <Box at={[-2, 22, 0]} size={[66, 26, 18]} look="mid" />
      <Box at={[-4, 20, 18]} size={[70, 30, 3]} round={2} />
      <Solid at={[31, 35, 21]} shape={disc(13)} deep={3} look="ink" />
      <Ball at={[31, 35, 25]} r={11} half />
      <g {...go("move", { by: [0, 0, -2], time: 2 })}>
        <Solid at={[31, 35, 38]} shape={disc(2)} deep={3} look="ink" />
      </g>
    </>,
  ],
  // A team. Someone new joins at the open place.
  people: [
    -41,
    -25,
    82,
    <>
      <path d={line([10, 10], [28, 28], [54, 28])} />
      <path d={line([28, 28], [28, 54])} />
      {[
        [10, 10],
        [54, 28],
        [28, 54],
      ].map(([x, y]) => (
        <Solid
          key={x}
          at={[x, y, -3]}
          shape={disc(13)}
          deep={3}
          look={x === 28 ? "ghost" : "paper"}
        />
      ))}
      {person(10, 10, "mid")}
      {person(54, 28)}
      <g {...go("move", { by: [0, 0, -9] })}>
        <g transform="translate(0 -9)">{person(28, 54, "accent")}</g>
      </g>
    </>,
  ],
  // A lorry and the container that is set down on it.
  logistics: [
    -25,
    -47,
    95,
    <>
      {wheel(10, 1)}
      {wheel(66, 1)}
      <Box at={[0, 2, 6]} size={[76, 20, 4]} look="ink" />
      {wheel(9, 20)}
      {wheel(22, 20)}
      <Solid at={[0, 0, 10]} shape={rect(52, 24)} deep={24} look="ghost" />
      <g {...go("move", { by: [0, 0, -10] })}>
        <Box at={[0, 0, 20]} size={[52, 24, 24]} look="paper">
          {null}
        </Box>
        <On side="left" at={[0, 24, 44]}>
          <path d="M5 3v18M10 3v18M42 3v18M47 3v18" />
          <rect x={15} y={6} width={22} height={12} rx={1} className="art-accent art-0" />
          <path d="M19 12h11M27 8.8l3.2 3.2-3.2 3.2" className="art-mark art-light" />
        </On>
        <On side="right" at={[52, 24, 44]}>
          <path d="M12 0v24M8 4v16M16 4v16" />
        </On>
      </g>
      <Solid
        on="left"
        at={[55, 1, 5]}
        shape={[
          [0, -26],
          [13, -26],
          [20, -14],
          [21, 0],
          [0, 0],
        ]}
        deep={22}
      >
        <path d="M4-22h7.5l5 9H4z" className="art-ink art-0" />
        <path d="M4-9h3" className="art-mark" />
      </Solid>
      <path
        d={line([69.6, 21, 28], [69.6, 3, 28], [74, 3, 20], [74, 21, 20]) + "z"}
        className="art-ink art-0"
      />
      {wheel(67, 20)}
    </>,
  ],
  // A robot arm over the line.
  manufacturing: [
    -30,
    -62,
    108,
    <>
      <Solid at={[38, -24, 0]} shape={disc(13)} deep={5} look="mid" />
      <Solid at={[38, -24, 5]} shape={disc(9)} deep={14} />
      {[4, 64].map(x => (
        <Box key={x} at={[x, 2, 0]} size={[4, 16, 10]} look="mid" />
      ))}
      <Solid
        on="right"
        at={[35, -24, 26]}
        shape={[...arc(0, 0, 5.5, 25, 205, 8), ...arc(10, -28, 4.5, 205, 385, 8)]}
        deep={7}
      >
        <circle r={2} className="art-dot" />
      </Solid>
      <Solid on="left" at={[-6, 0, 18]} shape={rect(88, 9, 4.5)} deep={20} look="mid">
        {[4.5, 24, 44, 64, 83.5].map(x => (
          <circle key={x} cx={x} cy={4.5} r={2} />
        ))}
      </Solid>
      <Box at={[3, 4, 18]} size={[13, 12, 10]} />
      <Box at={[32, 4, 18]} size={[13, 12, 10]} />
      <Box at={[61, 4, 18]} size={[13, 12, 10]} />
      <Box at={[61, 4, 28]} size={[13, 12, 4]} look="mid" />
      <g {...go("move", { by: [0, 0, -7] })}>
        <Box at={[32, 4, 35]} size={[13, 12, 4]} look="accent" />
        <Solid at={[38.5, 10, 39]} shape={disc(4)} deep={3} look="ink" />
        <Solid at={[38.5, 10, 42]} shape={disc(2)} deep={8} />
        <Solid
          on="right"
          at={[35, -34, 54]}
          shape={[...arc(0, 0, 4.5, 270, 450, 8), ...arc(-44, 2, 3.5, 90, 270, 8)]}
          deep={7}
        >
          <circle r={1.8} className="art-dot" />
          <circle cx={-44} cy={2} r={1.5} className="art-dot" />
        </Solid>
      </g>
    </>,
  ],
  // Wind and sun.
  energy: [
    -60,
    -93,
    165,
    <>
      <Solid at={[10, 0, 0]} shape={disc(11)} deep={3} />
      <Cone at={[10, 0, 3]} r={[4, 2]} deep={56} shade={3} />
      <Solid on="left" at={[10, -5, 61]} shape={disc(3.2)} deep={11} look="mid" />
      <On side="left" at={[10, 7, 61]}>
        <g {...go("turn", { time: 6 })}>
          {[-90, 30, 150].map(a => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M2-2C9-7 22-4.5 33 0 22 1.5 10 2.5 2 2z"
              className="art-paper art-0"
            />
          ))}
          <circle r={3} className="art-ink art-0" />
        </g>
      </On>
      <Box at={[62, -12, 0]} size={[22, 18, 38]} round={2} />
      <On side="left" at={[62, 6, 38]}>
        <rect x={5} y={5} width={12} height={20} rx={1} className="art-ink art-4" />
      </On>
      {[0, 1, 2].map(i => (
        <On key={i} side="left" at={[62, 6, 38]}>
          <g {...go("fade", { from: 0.1, delay: i * 0.35 })}>
            <rect x={7} y={7 + i * 5.6} width={8} height={4.4} className="art-lamp" />
          </g>
        </On>
      ))}
      <path d={line([22, 26, 0], [22, 26, 18])} className="art-mark" />
      <path d={line([72, 26, 0], [72, 26, 18])} className="art-mark" />
      <path
        d={line([14, 22, 24], [80, 22, 24], [80, 56, 3], [14, 56, 3]) + "z"}
        className="art-ink art-0"
      />
      <path
        d={line([14, 56, 3], [80, 56, 3], [80, 56, 1], [14, 56, 1]) + "z"}
        className="art-paper art-4"
      />
      <path
        d={line([80, 22, 24], [80, 56, 3], [80, 56, 1], [80, 22, 22]) + "z"}
        className="art-paper art-8"
      />
      {[0, 1, 2, 3].map(c =>
        [0, 1].map(r => {
          const at = (u: number, v: number) => [14 + u, 22 + (v * 34) / 21, 24 - v] as const;
          const [u, v] = [2 + c * 15.8, 1.5 + r * 9.3];
          const cell = line(at(u, v), at(u + 14.6, v), at(u + 14.6, v + 8.4), at(u, v + 8.4)) + "z";
          return (
            <g key={`${c}${r}`}>
              <path d={cell} className="art-mid art-6" />
              <g {...go("fade", { delay: (c + r) * 0.2 })}>
                <path d={cell} className="art-mid art-1" />
              </g>
            </g>
          );
        }),
      )}
    </>,
  ],
  // Flats with the lights on, and the house next door.
  "real-estate": [
    -63,
    -69,
    139,
    <>
      <Box at={[-4, -5, -2]} size={[76, 63, 2]} round={4} />
      <Box at={[2, 0, 0]} size={[32, 30, 66]} />
      <Box at={[5, 3, 66]} size={[26, 24, 0]} look="mid" />
      <Box at={[9, 7, 66]} size={[10, 9, 6]} />
      {[0, 1, 2, 3, 4].map(r =>
        [0, 1, 2].map(c => {
          const lit = (r * 2 + c * 3) % 5 === 1;
          const x = 4 + c * 9;
          const y = 5 + r * 12;
          return (
            <g key={`${r}${c}`}>
              <On side="left" at={[2, 30, 66]}>
                <rect x={x} y={y} width={6} height={7} className="art-mid art-4" />
                {lit && (
                  <g {...go("fade", { delay: r * 0.3 })}>
                    <rect x={x} y={y} width={6} height={7} className="art-accent art-0" />
                  </g>
                )}
              </On>
              <On side="right" at={[34, 30, 66]}>
                <rect x={x - 1} y={y} width={6} height={7} className="art-mid art-7" />
              </On>
            </g>
          );
        }),
      )}
      <Solid
        on="left"
        at={[42, 26, 0]}
        shape={[
          [0, 0],
          [0, -16],
          [12, -28],
          [24, -16],
          [24, 0],
        ]}
        deep={26}
      >
        <path d="M9 0v-11h6v11" className="art-mid art-4" />
        <circle cx={12} cy={-18} r={2} className="art-mid art-4" />
      </Solid>
      <path
        d={line([54, 54, 30], [68, 54, 16], [68, 24, 16], [54, 24, 30]) + "z"}
        className="art-ink art-0"
      />
      <path
        d={
          line(
            [54, 54, 30],
            [40, 54, 16],
            [40, 54, 13.5],
            [54, 54, 27.5],
            [68, 54, 13.5],
            [68, 54, 16],
          ) + "z"
        }
        className="art-ink art-6"
      />
    </>,
  ],
  // A headset and the question that comes in.
  support: [
    -47,
    -89,
    127,
    <>
      <Solid
        on="left"
        at={[0, 0, 34]}
        shape={[...arc(0, 0, 28, 180, 360, 24), ...arc(0, 0, 23, 360, 180, 24)]}
        deep={8}
      />
      <Solid on="right" at={[-33, 4, 30]} shape={disc(13)} deep={8} look="mid" />
      <Solid on="right" at={[-25, 4, 30]} shape={disc(11)} deep={4} look="ink" />
      <Solid on="right" at={[19, 4, 30]} shape={disc(11)} deep={4} look="ink" />
      <Solid on="right" at={[23, 4, 30]} shape={disc(13)} deep={9} look="mid">
        <circle r={7} className="art-mid art-4" />
      </Solid>
      <path d="M20.8 -10Q18 22 -8 14" className="art-mark" style={{ strokeWidth: 2.5 }} />
      <Ball at={[4, 14, -5]} r={4} look="ink" />
      <g {...go("move", { by: [0, 0, 5] })}>
        <Solid
          on="left"
          at={[38, -8, 86]}
          shape={[
            ...arc(4, 4, 4, 180, 270),
            ...arc(38, 4, 4, 270, 360),
            ...arc(38, 22, 4, 0, 90),
            [18, 26],
            [9, 34],
            [9, 26],
            ...arc(4, 22, 4, 90, 180),
          ]}
          deep={4}
          look="accent"
        >
          {[11, 21, 31].map(x => (
            <circle key={x} cx={x} cy={13} r={2.6} className="art-white" />
          ))}
        </Solid>
      </g>
    </>,
  ],
  // A rack of servers under its cloud.
  cloud: [
    -57,
    -73,
    120,
    <>
      {[0, 14, 28].map((z, i) => (
        <g key={z} {...(i === 1 ? go("move", { by: [0, 12, 0] }) : {})}>
          <Box at={[0, 0, z]} size={[48, 40, 12]} round={2} look={i === 1 ? "paper" : "paper"} />
          <On side="left" at={[0, 40, z + 12]}>
            <path d="M22 4h18M22 8h18" className="art-mark art-soft" />
            <g {...go("fade", { from: 0.15, time: 2, delay: i * 0.4 })}>
              <circle cx={8} cy={6} r={2} className="art-lamp" />
            </g>
            <circle cx={14} cy={6} r={2} className="art-mid art-4" />
          </On>
        </g>
      ))}
      <path d={line([24, 20, 40], [24, 20, 56])} strokeDasharray="2.5 2.5" />
      <g {...go("move", { by: [0, 0, 5] })}>
        <Solid
          on="left"
          at={[2, 14, 58]}
          shape={[
            ...arc(8, -8, 8, 90, 250, 8),
            ...arc(19, -17, 11, 190, 335, 10),
            ...arc(35, -10, 10, 280, 450, 10),
          ]}
          deep={10}
        />
      </g>
    </>,
  ],
  // A chip that sends work out along its lines.
  ai: [
    -92,
    -43,
    185,
    <>
      <Box at={[-4, -4, -3]} size={[104, 104, 3]} round={6} />
      {[36, 48, 60].map((a, i) => {
        const out = i % 2 ? 5 : 13;
        return (
          <g key={a}>
            {[
              [a, out, a, 30],
              [out, a, 30, a],
              [a, 96 - out, a, 66],
              [96 - out, a, 66, a],
            ].map(([x, y, fromX, fromY], side) => (
              <g key={side}>
                <path d={line([x, y], [fromX, fromY])} className="art-mark art-soft" />
                <Solid at={[x, y, 0]} shape={disc(4)} deep={2} />
                <g
                  {...go("pass", {
                    by: [x - fromX, y - fromY],
                    time: 3,
                    delay: side * 0.4 + i * 0.25,
                  })}
                >
                  <On at={[fromX, fromY]}>
                    <circle r={2.4} className="art-lamp" />
                  </On>
                </g>
              </g>
            ))}
          </g>
        );
      })}
      <Box at={[27, 27, 0]} size={[42, 42, 9]} round={3} look="ink" />
      <Box at={[36, 36, 9]} size={[24, 24, 4]} round={3} look="accent" />
    </>,
  ],
  // A board with a card on its way to the next column.
  projects: [
    -20,
    -61,
    104,
    <>
      <Solid on="left" at={[0, 0, 60]} shape={rect(78, 60, 4)} deep={4} look="mid">
        {[4, 28.5, 53].map(x => (
          <g key={x}>
            <rect x={x} y={4} width={21} height={52} rx={2} className="art-paper art-1" />
            <path d={`M${x + 4} 9h8`} className="art-mark" />
          </g>
        ))}
      </Solid>
      {(
        [
          [6, 46, 12],
          [6, 31, 14],
          [30.5, 46, 14],
          [55, 46, 10],
          [55, 33, 12],
        ] as const
      ).map(([x, z, h]) => (
        <Solid key={`${x} ${z}`} on="left" at={[x, 4, z]} shape={rect(17, h, 1.5)} deep={2}>
          <path d="M3.5 4.5h9" className="art-mark art-soft" />
        </Solid>
      ))}
      <Solid on="left" at={[55, 4, 18]} shape={rect(17, 13, 1.5)} deep={0} look="ghost" />
      <g {...go("move", { by: [24.5, -6, 0] })}>
        <Solid on="left" at={[30.5, 10, 18]} shape={rect(17, 13, 1.5)} deep={2} look="accent">
          <path d="M3.5 4.5h9M3.5 8.5h5" className="art-mark art-light" />
        </Solid>
      </g>
    </>,
  ],
  // Sliders on a panel, and a gear.
  settings: [
    -55,
    -38,
    129,
    <>
      <Solid at={[36, -14, 0]} shape={gear(22, 9)} deep={9} look="mid">
        <circle r={8} className="art-paper art-0" />
      </Solid>
      <Box at={[0, 12, 0]} size={[72, 50, 7]} round={5} />
      {[
        [23, 47, -18],
        [37, 22, 22],
        [51, 54, -26],
      ].map(([y, x, by], i) => (
        <g key={y}>
          <path d={line([9, y, 7], [63, y, 7])} className="art-mark art-soft" />
          <g {...go("move", { by: [by, 0, 0], delay: i * 0.25 })}>
            <Solid at={[x, y, 7]} shape={disc(5.5)} deep={5} look={i === 1 ? "accent" : "paper"} />
          </g>
        </g>
      ))}
    </>,
  ],
} satisfies Record<string, Drawing>;
