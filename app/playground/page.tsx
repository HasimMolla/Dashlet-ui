import type { Metadata } from "next";
import { Header } from "@/components/site/header";
import { Workspace } from "@/components/site/playground/workspace";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Put a dashboard together from live parts, change its numbers, colours and fonts, run it, and copy the code.",
};

export default function PlaygroundPage() {
  return (
    <>
      <Header />
      <main id="main">
        <Workspace />
      </main>
    </>
  );
}
