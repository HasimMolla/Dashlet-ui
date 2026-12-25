import { Button } from "@/components/dashlet/button";
import { InsightCard } from "@/components/dashlet/insight-card";

export default function Demo() {
  return (
    <InsightCard
      className="w-full max-w-lg"
      mood="happy"
      title="Friday sells twice as much as Monday."
      action={
        <Button size="sm" variant="secondary">
          Plan more staff
        </Button>
      }
    >
      It has done so for six weeks in a row.
    </InsightCard>
  );
}
