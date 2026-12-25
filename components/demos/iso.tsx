import { Iso } from "@/components/dashlet/iso";
import { Panel } from "@/components/dashlet/panel";

/** A small shop with a sign on its front wall. */
export default function Demo() {
  return (
    <Panel className="w-full max-w-md">
      <Iso
        role="img"
        aria-label="A shop between two trees"
        boxes={[
          { at: [0, 0, -0.3], size: [8, 6, 0.3], color: "var(--tray)" },
          {
            at: [1, 1],
            size: [4, 3, 2.4],
            color: "var(--card)",
            left: (
              <>
                <path d="M0.5 1h1.2v1.4h-1.2zM2.2 1h1.3v0.8h-1.3z" className="fill-chart-1" />
                <text x={0.5} y={0.65} className="fill-foreground text-[0.5px] font-medium">
                  Open
                </text>
              </>
            ),
          },
          { at: [0.8, 0.8, 2.4], size: [4.4, 3.4, 0.4], color: "var(--chart-1)" },
          { at: [6.3, 1.3], size: [0.3, 0.3, 0.7], color: "var(--orange, #c60)" },
          { at: [6, 1, 0.7], size: [0.9, 0.9, 1.2], color: "var(--green, #393)" },
          { at: [6.3, 4.3], size: [0.3, 0.3, 0.5], color: "var(--orange, #c60)" },
          { at: [6, 4, 0.5], size: [0.9, 0.9, 0.9], color: "var(--green, #393)" },
        ]}
      />
    </Panel>
  );
}
