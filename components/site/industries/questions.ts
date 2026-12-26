import type { dashboards } from "@/config/catalog";

/** What people come to each screen to find out. Shown at the top of its page. */
export const questions: Record<(typeof dashboards)[number]["slug"], string[]> = {
  admin: ["Who has access, and with which role?", "Is sign-in safe enough?", "Who changed what?"],
  crm: ["Who needs an answer from us?", "What changed this week?", "What is on offer?"],
  erp: ["What waits for my decision?", "Where are orders stuck?", "Can we pay for it?"],
  assistant: ["How did last week go?", "Which shops sell less?", "How was this worked out?"],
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
  retail: ["What needs packing next?", "Is today better than usual?", "What is about to run out?"],
  marketing: [
    "What does a dollar bring back?",
    "Which channel is worth it?",
    "What goes out next?",
  ],
  sales: ["Will we reach the target?", "Which deals went quiet?", "Who is behind on their target?"],
  media: ["What are people reading?", "Where do they come from?", "When are they here?"],
  healthcare: ["Is every bed taken?", "Who needs a doctor now?", "How long is the wait?"],
  education: ["Which lesson is next?", "Who has been away a lot?", "Whose marks are falling?"],
  hotel: [
    "Which rooms are free tonight?",
    "Who still has to arrive?",
    "Which rooms need cleaning?",
  ],
  people: ["Who is off this week?", "Which jobs are still open?", "Who works in which team?"],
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
  "real-estate": ["Which homes are empty?", "Who has not paid the rent?", "What needs fixing?"],
  support: ["Who has waited the longest?", "What happened to this parcel?", "Are customers happy?"],
  cloud: ["What is broken?", "Was it the last release?", "Will we stay in budget?"],
  ai: [
    "What waits for my decision?",
    "Which agent failed, and where?",
    "Is the new version better?",
  ],
  projects: ["Will we make the date?", "Who has too much to do?", "What is on for today?"],
};
