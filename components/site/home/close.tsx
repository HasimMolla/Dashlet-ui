import Link from "next/link";
import { buttonStyles } from "@/components/dashlet/button";
import { Picked } from "@/components/site/frame";

export const Close = () => (
  <div className="relative px-4 py-24 text-center sm:px-10 sm:py-32">
    <div className="bg-dots absolute inset-0 [mask-image:radial-gradient(42rem_20rem_at_50%_50%,black,transparent)]" />
    <div className="relative">
      <h2 className="font-display mx-auto max-w-[18ch] text-[2.4rem] leading-[1.05] font-medium tracking-[-0.04em] text-balance sm:text-6xl">
        Your next dashboard is{" "}
        <Picked className="bg-primary/6 text-primary-text inline-block px-[0.14em]">
          half done
        </Picked>
      </h2>
      <p className="text-muted-foreground mx-auto mt-5 max-w-[46ch] text-[17px] leading-relaxed text-pretty">
        Pick a screen from your trade, change what does not fit, and connect your data.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/docs" className={buttonStyles({ size: "lg" })}>
          Get started
        </Link>
        <Link href="/industries" className={buttonStyles({ variant: "secondary", size: "lg" })}>
          See all screens
        </Link>
      </div>
    </div>
  </div>
);
