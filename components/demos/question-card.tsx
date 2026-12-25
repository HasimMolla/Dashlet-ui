"use client";

import * as React from "react";
import { QuestionCard } from "@/components/dashlet/question-card";

export default function Demo() {
  const [sent, setSent] = React.useState(false);
  return (
    <QuestionCard
      className="w-full max-w-lg"
      agent="Stock counter"
      questions={[
        {
          id: "shade",
          label: "Shade",
          text: "The factory has no 30 cm glass shades. What shall I order?",
          hint: "You sell 9 a week and have 12 left, so they last until 3 January.",
          options: [
            { label: "The 28 cm shade", note: "same price, here on 4 January" },
            { label: "The 30 cm shade in opal", note: "$1.10 more, here on 29 December" },
            { label: "Wait for the 30 cm shade", note: "back on 18 January" },
          ],
          other: "Something else",
        },
        {
          id: "shops",
          label: "Shops first",
          text: "Which shops should be filled up first?",
          hint: "Pick as many as you like.",
          several: true,
          options: [
            { label: "Online store", note: "6 days of stock left" },
            { label: "Rotterdam", note: "9 days" },
            { label: "Ghent", note: "14 days" },
            { label: "Lyon", note: "21 days" },
          ],
        },
        {
          id: "limit",
          label: "Limit",
          text: "How much may this order cost?",
          hint: "Anything above needs your approval again.",
          options: [{ label: "$500" }, { label: "$1,000" }, { label: "$2,000" }],
          other: "Another amount",
        },
        {
          id: "note",
          label: "Note",
          text: "Is there anything else I should know?",
          other: "For example: the Ghent shop is closed until 3 January",
        },
      ]}
      sent={sent}
      onSend={() => setSent(true)}
      onUndo={() => setSent(false)}
    />
  );
}
