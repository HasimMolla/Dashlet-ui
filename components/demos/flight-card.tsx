import { FlightCard } from "@/components/dashlet/flight-card";

export default function Demo() {
  return (
    <FlightCard
      className="w-full max-w-lg"
      date="Friday 25 December"
      home={{ city: "Lisbon", offset: "+00:00" }}
      legs={[
        {
          number: "NV 218",
          airline: "Nordvik Air",
          seat: "12A",
          delay: 25,
          progress: 0.6,
          next: "Lands in 1 h 50 min",
          from: {
            code: "LIS",
            city: "Lisbon",
            time: "2026-12-25T11:20+00:00",
            terminal: "1",
            gate: "14",
          },
          to: {
            code: "HEL",
            city: "Helsinki",
            time: "2026-12-25T17:55+02:00",
            terminal: "2",
          },
        },
        {
          number: "NV 704",
          airline: "Nordvik Air",
          seat: "27K",
          next: "Boards in 2 h 30 min",
          from: {
            code: "HEL",
            city: "Helsinki",
            time: "2026-12-25T19:45+02:00",
            terminal: "2",
            gate: "52B",
          },
          to: {
            code: "KIX",
            city: "Osaka",
            time: "2026-12-26T15:35+09:00",
            terminal: "1",
          },
        },
      ]}
    />
  );
}
