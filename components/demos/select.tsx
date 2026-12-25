import { Select } from "@/components/dashlet/select";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      <Select
        label="Language"
        options={["English", "हिन्दी", "বাংলা", "Español"]}
        className="w-48"
      />
      <Select
        label="Sort by"
        inline
        size="sm"
        options={[
          { value: "new", label: "Newest" },
          { value: "low", label: "Lowest price" },
        ]}
      />
    </div>
  );
}
