import type { Metadata } from "next";
import { Header } from "@/components/site/header";
import { Workspace } from "@/components/site/playground/workspace";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Design a whole dashboard from live cards: layout, navigation, colours, numbers. Then take the code.",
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
