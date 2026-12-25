import { PikaIcon } from "@pikaicons/react";
import { TagIcon } from "@pikaicons/core-free";
import { Footer } from "@/components/dashlet/footer";

export default function Demo() {
  return (
    <Footer
      className="w-full"
      brand={
        <>
          <PikaIcon icon={TagIcon} className="size-5" /> Pedal
        </>
      }
      tagline="City bikes that are where you need them."
      columns={[
        {
          label: "Product",
          links: [
            { label: "Stations", href: "#" },
            { label: "Prices", href: "#" },
            { label: "Status", href: "#" },
          ],
        },
        {
          label: "Company",
          links: [
            { label: "About us", href: "#" },
            { label: "Jobs", href: "#" },
            { label: "Press", href: "#" },
          ],
        },
        {
          label: "Help",
          links: [
            { label: "Lost and found", href: "#" },
            { label: "Contact", href: "#" },
          ],
        },
      ]}
      note="Made in Pune, 2026"
    />
  );
}
