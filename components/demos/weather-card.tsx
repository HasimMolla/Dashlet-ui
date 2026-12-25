import { WeatherCard } from "@/components/dashlet/weather-card";

const temps = [15, 15, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9];
const rain = [0, 0, 0.6, 1.9, 2.4, 1.6, 0.7, 0.2, 0, 0, 0, 0];

export default function Demo() {
  return (
    <WeatherCard
      className="w-full max-w-lg"
      place="Lisbon"
      time="Friday 14:00"
      now={{ temp: 15, feels: 13, sky: "cloud", text: "Rain from four, dry again by ten" }}
      facts={[
        { label: "Wind", value: "22 km/h" },
        { label: "Humidity", value: "81%" },
        { label: "Sunset", value: "17:20" },
      ]}
      hours={temps.map((temp, i) => ({
        time: `${String((14 + i) % 24).padStart(2, "0")}:00`,
        temp,
        rain: rain[i],
      }))}
      days={[
        { day: "Today", sky: "rain", low: 9, high: 16, rain: 80 },
        { day: "Sat", sky: "some-cloud", low: 8, high: 14, rain: 20 },
        { day: "Sun", sky: "sun", low: 6, high: 15, rain: 0 },
        { day: "Mon", sky: "sun", low: 7, high: 17, rain: 0 },
        { day: "Tue", sky: "cloud", low: 10, high: 17, rain: 30 },
        { day: "Wed", sky: "storm", low: 11, high: 15, rain: 90 },
      ]}
    />
  );
}
