# AI agents

For products where software does the work and people stay in charge: ask, follow, approve, check.

## agent-run

**`AgentRun`** One run of an agent, step by step: what it thought, which tools it called, what failed, what came out and what it cost.

- `task: string`. What the agent was asked to do.
- `agent: string`
- `state: "running" | "done" | "failed" | "stopped"`
- `steps: RunStep[]`. In the order they happen. Steps that are still to come have the state "waiting".
- `seconds: number`. Seconds since the start.
- `tokens: number`
- `cost: number`. In dollars.
- `onStop?: () => void`. Shows a Stop button while the agent works.
- `onRunAgain?: () => void`. Shows a Run again button when the agent is not working.

Also takes every prop of <section>.

## approval-card

**`ApprovalCard`** Something an agent wants to do that needs a person: what will happen, why, what it costs if wrong, and three ways to answer.

- `agent: string`. The agent that asks.
- `title: string`. What it wants to do, in a few words.
- `facts: { label: string; value: string; note?: string; edit?: boolean; more?: React.ReactNode; }[]`. Exactly what will happen, line by line.
- `reason: React.ReactNode`. Why the agent thinks this is right.
- `risk: { status: Status; text: React.ReactNode }`. What it costs if this is wrong, and whether it can be taken back.
- `onApprove: (changes: Record<string, string>) => void`. Receives the corrected values by their label. Empty when nothing was changed.
- `onDecline: (reason: string) => void`
- `closes?: { text: string; left: number }`. How long the request stays open: a short text, and the share of the time that is left, from 1 to 0.
- `approveLabel?: string` = `"Approve"`. Says what the main button does.
- `reasons?: string[]` = `[]`. Reasons to decline with one click.
- `decision?: { approved: boolean; by: string; time: string; note?: string }`. Folds the card into one line.
- `onUndo?: () => void`. Shows an Undo button after the decision.

Also takes every prop of <section>.

## composer

**`Composer`** The field where people ask an agent something: it grows with the text and shows what the question is about.

- `onSend: (text: string) => void`. Receives the text. The field empties itself.
- `label?: string` = `"Your question"`. Names the field for screen readers.
- `placeholder?: string` = `"Ask a question"`
- `context?: ContextItem[]` = `[]`. What the question is about: tables, files and dates, shown as chips.
- `onRemove?: (id: string) => void`. Called with the id of a chip that was removed.
- `attach?: MenuProps["items"]`. Entries of the menu that adds context. Leave out to hide the menu.
- `model?: React.ReactNode`. A control to choose the model, such as a ModelPicker.
- `suggestions?: string[]` = `[]`. Questions to start from, shown above the field while it is empty.
- `busy?: boolean` = `false`. An answer is on its way. Send turns into Stop.
- `onStop?: () => void`

Also takes every prop of <form>.

## thinking

**`Thinking`** One line that says what an agent is doing right now, with squares that keep moving while it works.

- `children: React.ReactNode`. The work in words, such as "Reading 14 invoices". Read aloud when it changes.
- `doing?: "think" | "search" | "read" | "write" | "wait"` = `"think"`. What the agent is busy with. Every kind of work has its own rhythm.
- `time?: string`. How long it has been going on, such as "8 s".

Also takes every prop of <span>.

## image-loader

**`ImageLoader`** The place of a picture that a model is still making. It counts the seconds, then shows the picture.

- `label: string`. What is being made. It becomes the description of the picture.
- `src?: string`. The finished picture. While it is missing, the squares keep turning.
- `shape?: string` = `"1 / 1"`. Width by height, such as "4 / 3".

Also takes every prop of <figure>.

## answer-card

**`AnswerCard`** A question in plain words and its answer: the finding, a chart, the data it came from and how it was worked out.

- `question: string`. What was asked, in the words of the person.
- `answer: string`. The finding, in one sentence.
- `sources: { name: string; rows: number; updated: string; }[]`. The tables or files the answer was computed from.
- `method: React.ReactNode`. How the answer was worked out, in plain words.
- `query?: string`. The query behind the answer.
- `followUps?: string[]` = `[]`. Questions that make sense next.
- `onAsk?: (question: string) => void`. Called with the follow-up question that was picked.
- `pinned?: boolean` = `false`. The answer is on a dashboard already.
- `onPin?: () => void`. Shows a button that puts the answer on a dashboard, or takes it off again.
- `loading?: boolean` = `false`. Shows placeholders while the answer is worked out.
- `children?: React.ReactNode`. A figure or a chart that shows the finding.

Also takes every prop of <section>.

## trace-chart

**`TraceChart`** Where the time of one request went: every step on a time axis, nested, with the slowest path in full colour.

- `label: string`. Names the chart for screen readers and titles its table.
- `root: Span`. The whole request, with everything it called inside.
- `className?: string`. Classes for the outer element.

## eval-table

**`EvalTable`** Test cases against the versions of a model or prompt: which ones pass, what got worse, and the answers side by side.

- `versions: { name: string; note?: string }[]`. Oldest first. The last one is compared with the others.
- `cases: EvalCase[]`
- `pass?: number` = `80`. Lowest score that passes.
- `defaultOpen?: string`. Id of the case that is open at the start.

Also takes every prop of <Panel>.

## agent-roster

**`AgentRoster`** Every agent at work: what each is doing right now, what it got done and spent today, and a switch to pause it.

- `agents: Agent[]`
- `onPause: (id: string) => void`
- `onResume: (id: string) => void`. Also called to start a failed agent again.
- `onReview?: (id: string) => void`. Shows a Review button for agents that wait for a person.

Also takes every prop of <Panel>.

## change-card

**`ChangeCard`** Changes an agent proposes to a record, each with its reason. Accept or reject them one by one, or all at once.

- `agent: string`. The agent that proposes the changes.
- `record: string`. What is changed: a customer, an order, a product.
- `changes: Change[]`
- `onSave: (accepted: string[]) => void`. Called with the ids of the accepted changes, once every change has an answer.
- `saved?: { by: string; time: string }`. Who saved and when. The card then shows the record as it is now.
- `onUndo?: () => void`. Shows an Undo button after saving.

Also takes every prop of <section>.

## question-card

**`QuestionCard`** What an agent needs to know before it can go on: one question at a time, then a summary to check and send.

- `agent: string`. The agent that asks.
- `questions: Question[]`
- `onSend: (answers: Record<string, string[]>) => void`. Receives the answers by the id of their question. A skipped question has an empty list.
- `sent?: boolean` = `false`. The answers were sent. The card then shows only the summary.
- `onUndo?: () => void`. Shows an Undo button after sending.

Also takes every prop of <form>.

## model-picker

**`ModelList`** The same choice without the menu, for a settings page. It takes the model and effort props of ModelPicker.

Also takes every prop of <div>.

**`ModelPicker`** A menu to choose a model by what matters: strength, speed, price or context, with an effort slider and the cost of an answer.

- `models: Model[]`
- `value: string`. Name of the chosen model.
- `onChange: (name: string) => void`. Called with the new value.
- `efforts: { label: string; tokens: number }[]`. Steps of the effort slider, from least to most, with the tokens a typical answer takes at each.
- `effort: number`. Index of the chosen step.
- `onEffortChange: (step: number) => void`

Also takes every prop of <Popover>.
