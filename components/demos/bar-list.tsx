import { BarList } from "@/components/dashlet/bar-list";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Most read pages" hint="Today">
      <BarList
        share
        items={[
          { label: "/menu", value: 4120, href: "#" },
          { label: "/book-a-table", value: 2874, href: "#" },
          { label: "/", value: 2310, href: "#" },
          { label: "/opening-hours", value: 1190, href: "#" },
          { label: "/gift-cards", value: 412, href: "#" },
        ]}
      />
    </Panel>
  );
}
