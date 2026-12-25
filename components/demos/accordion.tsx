import { Accordion } from "@/components/dashlet/accordion";

export default function Demo() {
  return (
    <Accordion
      className="w-full max-w-lg"
      items={[
        {
          title: "Can I bring my dog?",
          content: "Yes, on the lower deck. Keep them on a lead.",
          open: true,
        },
        {
          title: "What if it rains?",
          content:
            "The boat has a roof. We only cancel in a storm, and then you get your money back.",
        },
        {
          title: "Where do we meet?",
          content: "At pier 3, next to the clock. Come 15 minutes early.",
        },
      ]}
    />
  );
}
