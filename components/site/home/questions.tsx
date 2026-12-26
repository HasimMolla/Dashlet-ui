import { site } from "@/config/site";
import { Accordion } from "@/components/dashlet/accordion";

const answers: [question: string, answer: React.ReactNode][] = [
  [
    "What do I get when I install a part?",
    "Its source file, and the files of the parts it uses. They land in components/dashlet, in your repository, and nothing on your side points back to us.",
  ],
  [
    "Can I use it in client work and in products I sell?",
    "Yes. Everything on this site is under the MIT licence: use it, change it, sell what you build with it. You do not have to mention us.",
  ],
  [
    "Do I need shadcn/ui?",
    "No. Installing uses its command line tool because it does that job well. Your project needs React 19 and Tailwind CSS 4. If you already use shadcn/ui, both live next to each other and share your colours.",
  ],
  [
    "Which packages come with it?",
    "Pika icons, clsx and tailwind-merge. Charts, tables, menus and dialogs are written with what React and the browser already have.",
  ],
  [
    "How do I bring in our own brand?",
    "Set one hue and one radius, and every surface, chart and button follows in light and dark. Seven colours, eight fonts and eleven card styles are ready to use.",
  ],
  [
    "How do I get an update?",
    "Run the same command again. It asks before it replaces a file you already have, so you decide what comes in.",
  ],
  [
    "Is it ready for people who use a screen reader or no mouse?",
    "Parts are built on native elements, charts can be read with the arrow keys and shown as tables, and colour never carries a meaning alone.",
  ],
];

export const Questions = () => (
  <div className="grid gap-x-16 gap-y-8 px-4 py-16 sm:px-10 sm:py-20 lg:grid-cols-[1fr_1.6fr]">
    <div>
      <h2 className="font-display text-[2.1rem] leading-[1.06] font-medium tracking-[-0.035em] sm:text-5xl">
        Questions
      </h2>
      <p className="text-muted-foreground mt-4 max-w-[34ch] text-base leading-relaxed">
        Something else?{" "}
        <a
          href={`${site.repo}/issues`}
          className="text-foreground decoration-foreground/25 underline underline-offset-4 hover:decoration-current"
        >
          Ask on GitHub
        </a>
        .
      </p>
    </div>
    <Accordion
      className="bg-tray [&>details]:bg-card [&>details]:shadow-raised rounded-xl border-0 p-1.5 [&_details::details-content]:duration-100 [&>details]:mb-1.5 [&>details]:rounded-lg [&>details]:border-0 [&>details:last-child]:mb-0"
      items={answers.map(([title, content], i) => ({
        title,
        open: i === 0,
        content: <p className="max-w-[62ch] leading-relaxed text-pretty">{content}</p>,
      }))}
    />
  </div>
);
