import { TickerTape } from "@/components/dashlet/ticker-tape";

export default function Demo() {
  return (
    <TickerTape
      className="w-full max-w-2xl"
      label="Train departures"
      items={[
        "10:42 Pune on time",
        "10:55 Goa 12 min late",
        "11:10 Surat on time",
        "11:24 Nashik platform 6",
      ]}
    />
  );
}
