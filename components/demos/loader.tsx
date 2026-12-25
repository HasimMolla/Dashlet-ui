import { Loader } from "@/components/dashlet/loader";

export default function Demo() {
  return (
    <div className="flex items-center justify-center gap-10">
      <Loader />
      <Loader className="text-primary-text size-8" label="Loading the map" />
      <Loader className="size-12" />
    </div>
  );
}
