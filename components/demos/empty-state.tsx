import { Button } from "@/components/dashlet/button";
import { EmptyState } from "@/components/dashlet/empty-state";
import { Panel } from "@/components/dashlet/panel";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md">
      <EmptyState
        mood="sleep"
        title="No orders yet"
        action={<Button size="sm">Share your shop</Button>}
      >
        The first one will show up here.
      </EmptyState>
    </Panel>
  );
}
