"use client";

import * as React from "react";
import { Button } from "@/components/dashlet/button";
import { ImageLoader } from "@/components/dashlet/image-loader";

/* A small drawing in place of what your image model sends back. */
const picture = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#cfe3ff" d="M0 0h80v80H0z"/><circle cx="56" cy="24" r="9" fill="#fff"/><path fill="#5b9bff" d="M0 54 24 28l20 22 12-12 24 24v18H0z"/><path fill="#0b57d0" d="M0 66l22-14 22 12 18-8 18 10v14H0z"/></svg>`,
)}`;

export default function Demo() {
  const [src, setSrc] = React.useState<string>();
  React.useEffect(() => {
    const id = setTimeout(() => setSrc(src ? undefined : picture), src ? 5000 : 6000);
    return () => clearTimeout(id);
  }, [src]);
  return (
    <div className="flex w-full max-w-60 flex-col items-center gap-4">
      <ImageLoader label="Mountains at dawn" src={src} />
      <Button size="sm" variant="secondary" onClick={() => setSrc(undefined)} disabled={!src}>
        Make another
      </Button>
    </div>
  );
}
