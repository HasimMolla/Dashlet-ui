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
  logistics: ["Where is my cargo right now?", "Which flight is late?", "Is there enough fuel?"],
  manufacturing: [
    "Why did the line stop?",
    "How far behind are we?",
    "Which machine needs a service?",
  ],
  energy: [
    "Do we make enough power ourselves?",
    "How full are the batteries?",
    "When is power cheap?",
  ],
  "real-estate": ["Which homes are empty?", "Who has not paid the rent?", "What needs fixing?"],
  support: ["Who has waited the longest?", "What happened to this parcel?", "Are customers happy?"],
  cloud: ["What is broken?", "When did it start?", "Was it the last release?"],
  ai: [
    "What will this month cost?",
    "Which model is good enough?",
    "How long do people wait for an answer?",
  ],
  projects: ["Will we make the date?", "Who has too much to do?", "What is on for today?"],
};
