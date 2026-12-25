import { DestinationCard } from "@/components/dashlet/destination-card";

export default function Demo() {
  return (
    <div className="flex w-full flex-wrap justify-center gap-6">
      <DestinationCard
        name="Spiti Valley"
        country="India"
        rating={4.9}
        code="KUU"
        src="/demo/peaks.svg"
        alt="Green mountains at dawn"
        facts={[
          { label: "From", value: "₹8,400" },
          { label: "Best in", value: "June" },
        ]}
      />
      <DestinationCard
        name="Jaisalmer"
        country="India"
        rating={4.7}
        code="JSA"
        src="/demo/dunes.svg"
        alt="Orange dunes under a pale sun"
        facts={[
          { label: "From", value: "₹5,900" },
          { label: "Best in", value: "January" },
        ]}
      />
    </div>
  );
}
