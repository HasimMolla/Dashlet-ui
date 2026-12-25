import { Panel } from "@/components/dashlet/panel";
import { Thread } from "@/components/dashlet/thread";

export default function Demo() {
  return (
    <Panel className="w-full max-w-md" title="Late parcel" hint="Order 4821">
      <Thread
        label="Conversation with Lena Fox"
        messages={[
          { from: "Lena Fox", time: "09:42", text: "My parcel has not arrived. Can you check?" },
          { from: "Omar", time: "09:44", text: "Third late parcel this week.", internal: true },
          {
            from: "Omar",
            time: "09:45",
            text: "Of course. It is in Lyon and will be with you tomorrow before noon.",
            mine: true,
          },
        ]}
      />
    </Panel>
  );
}
