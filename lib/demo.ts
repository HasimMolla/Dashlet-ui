/** Sample data helpers for the dashboard demos. Delete once you connect your own data. */

/** Repeatable noise from 0 to 1, so the server and the browser draw the same demo. */
export const noise = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const TODAY = "2026-12-25";
export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"));

export const PEOPLE = [
  "Asha Rao",
  "Theo Lind",
  "Maya Osei",
  "Ken Ito",
  "Lucia Vega",
  "Omar Haddad",
  "Ines Duarte",
  "Raj Patel",
  "Nora Quinn",
  "Bo Chen",
  "Sana Malik",
  "Eli Stone",
];
export const COMPANIES = [
  "Harbor Foods",
  "Mint Clinic",
  "Volt Garage",
  "Pinecrest Hotels",
  "Tidewater Bank",
  "Koyo Robotics",
  "Lumen Schools",
  "Oakline Homes",
  "Fable Studio",
  "North Dairy",
  "Orbit Travel",
  "Quarry & Sons",
];

/** Percent change from one value to the next. */
export const change = (from: number, to: number) => ((to - from) / from) * 100;
