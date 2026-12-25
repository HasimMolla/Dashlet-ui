import { Button } from "@/components/dashlet/button";
import { ImageCard } from "@/components/dashlet/image-card";

export default function Demo() {
  return (
    <div className="grid w-full max-w-2xl gap-3 sm:grid-cols-2">
      <ImageCard
        src="/demo/dunes.svg"
        alt="Orange dunes under a pale sun"
        title="Sleeping in the dunes"
        subtitle="Two nights, by camel"
        action={
          <Button size="sm" variant="secondary">
            View
          </Button>
        }
      />
      <ImageCard
        src="/demo/harbour.svg"
        alt="A sailing boat in a harbour"
        title="Harbour at dusk"
        subtitle="Photo by Ines Duarte"
      />
    </div>
  );
}
