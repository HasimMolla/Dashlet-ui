import { TickerTape } from "@/components/dashlet/ticker-tape";

export default function Demo() {
  return (
    <TickerTape
      className="w-full max-w-2xl"
      label="Freight rates today"
      items={[
        "Rotterdam to Santos $2,410 ↑1.8%",
        "Shanghai to Hamburg $3,125 ↓0.6%",
        "Mumbai to Lagos $1,890 ↑2.4%",
        "Bergen to Gdansk $640 ↓1.1%",
        "Accra to Lisbon $1,275 ↑0.3%",
      ]}
    />
  );
}
