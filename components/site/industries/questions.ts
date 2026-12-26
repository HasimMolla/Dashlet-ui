import type { dashboards } from "@/config/catalog";

/** What people come to each screen to find out. Shown at the top of its page. */
export const questions: Record<(typeof dashboards)[number]["slug"], string[]> = {
  admin: ["Who has access, and with which role?", "Is sign-in safe enough?", "Who changed what?"],
  crm: ["Who needs an answer from us?", "What changed this week?", "What is on offer?"],
  erp: ["What waits for my decision?", "Where are orders stuck?", "Can we pay for it?"],
  assistant: ["How did last week go?", "Which shops sell less?", "How was this worked out?"],
  settings: ["What do we pay each month?", "Who has access?", "Which messages reach me, and how?"],
  banking: ["How much do I have left?", "Where did the money go?", "How full is the holiday pot?"],
  trading: [
    "What is the price right now?",
    "Who is buying, and how much?",
    "What are my shares worth today?",
  ],
  accounting: [
    "Did we make money this month?",
    "Who still owes us?",
    "What is waiting for a signature?",
  ],
  saas: ["Are we growing?", "Why do customers leave?", "Which plan earns the most?"],
  retail: [
    "Which order has to leave next?",
    "Are we ahead of last Friday?",
    "What runs out before a delivery can arrive?",
  ],
  marketing: [
    "Which channel earns its money?",
    "Will the budget last the month?",
    "Where do visitors drop out?",
  ],
  sales: ["Will we reach the target?", "Which deals went quiet?", "Who is behind on their target?"],
  media: [
    "What is being read right now?",
    "Where do people stop reading?",
    "Which story needs a decision?",
  ],
  healthcare: ["Who needs someone first?", "Which beds are free?", "Who is on shift?"],
  education: [
    "Who is here today?",
    "Which pupils need someone, and why?",
    "Which lessons have no teacher?",
  ],
  hotel: [
    "Who arrives and leaves today?",
    "Which rooms are ready?",
    "How full are we, and at what rate?",
  ],
  people: [
    "Who is away, and which requests wait?",
    "How has the team grown?",
    "Where is hiring stuck?",
  ],
  logistics: [
    "Which shipments are late?",
    "Which trucks will miss their dock slot?",
    "Which carrier keeps its promise?",
  ],
  manufacturing: [
    "Which line stands still, and why?",
    "How well do the machines run?",
    "Which orders are behind?",
  ],
  energy: [
    "How much of our power is our own?",
    "When should the battery charge?",
    "Which site needs someone now?",
  ],
  "real-estate": ["Who has not paid?", "Which leases end next?", "Which building earns the most?"],
  support: ["Who has waited the longest?", "What happened to this parcel?", "Are customers happy?"],
  cloud: ["What is broken?", "Was it the last release?", "Will we stay in budget?"],
  ai: [
    "What waits for my decision?",
    "Which agent failed, and where?",
    "Is the new version better?",
  ],
  projects: ["Will we make the date?", "Who has too much to do?", "What is on for today?"],
};
