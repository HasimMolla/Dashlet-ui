/* eslint-disable @next/next/no-img-element */
import { Carousel } from "@/components/dashlet/carousel";

export default function Demo() {
  return (
    <Carousel label="Places to stay" className="w-full max-w-xl" slideClassName="aspect-3/2">
      <img src="/demo/harbour.svg" alt="A sailing boat in a harbour in the evening" />
      <img src="/demo/dunes.svg" alt="Orange dunes under a pale sun" />
      <img src="/demo/peaks.svg" alt="Green mountains at dawn" />
      <img src="/demo/city.svg" alt="City towers at night" />
    </Carousel>
  );
}
