# Pages

Whole pages for every dashboard: account, settings, billing, notifications, support, chat.

## account-page

**`AccountPage`** Everything about one person: profile, password, two-step sign-in, signed-in devices and closing the account.

- `person?: Person` = `{ name: "Maya Osei", email: "maya@linden.example" }`
- `languages?: string[]` = `languageNames`
- `timeZones?: string[]` = `zones`
- `passwordChanged?: string` = `"14 August"`. When the password was last changed, as text.
- `twoStep?: boolean` = `false`. Two-step sign-in is on.
- `setupKey?: string` = `"KZ4M 9QTX 2HWD 7RLB"`. The key people type into their authenticator app.
- `devices?: Device[]` = `signedIn`
- `onSave?: (person: Person) => void`
- `onPassword?: (current: string, next: string) => void`
- `onTwoStep?: (code?: string) => void`. Called with the six digits when it is turned on, and with nothing when it is turned off.
- `onSignOut?: (ids: string[]) => void`. Called with the ids of the devices to sign out.
- `onDelete?: (planned: boolean) => void`. Called with true once the email was typed to confirm, and with false to keep the account.

Also takes every prop of <div>.

## settings-page

**`SettingsPage`** The settings of a company: name, logo, address, appearance and what new people start with. Nothing changes until it is saved.

- `company?: Partial<CompanySettings>`. What is saved now. Anything you leave out is filled with sample values.
- `options?: Partial< Record<"country" | "language" | "timeZone" | "currency" | "weekStart", string[]> >`. What the lists offer. A saved value that is not in its list is added to it.
- `onSave?: (company: CompanySettings) => void`. Called with every value, changed or not.

Also takes every prop of <form>.

## billing-page

**`BillingPage`** What a company pays for: plan and seats, how much is used, how it pays, and every invoice. A change shows the new monthly sum first.

- `plans?: SeatPlan[]` = `offers`. Every plan on offer, cheapest first.
- `plan?: string` = `"team"`. Id of the plan in use.
- `seats?: number` = `20`. Seats paid for.
- `seatsUsed?: number` = `17`. Seats taken by people. Nobody can go below this.
- `usage?: { label: string; used: number; unit?: string }[]` = `usedNow`. What is used up so far. The limits come from the plan.
- `renews?: string` = `"14 January 2027"`. Day of the next payment.
- `methods?: PaymentMethod[]` = `ways`. The one that is charged comes first.
- `email?: string` = `"accounts@linden.example"`. Where invoices are sent.
- `company?: string` = `"Linden Works"`. Name printed on the sample invoices.
- `invoices?: Invoice[]` = `past(company, plans.find(p => p.id === plan)!.seat, seats)`
- `format?: (v: number) => string` = `v => money(v, 2)`. Turns a value into text.
- `onChangePlan?: (plan: string, seats: number) => void`. Called after the new monthly sum was shown and confirmed.
- `onCancel?: (cancel: boolean) => void`. Called with true to cancel, and with false to keep the plan after all.
- `onMethod?: (id: string) => void`. Called with the id of the method to charge from now on.
- `onRemoveMethod?: (id: string) => void`
- `onAddMethod?: () => void`. Adds a button that opens the page of your payment provider.
- `onEmail?: (email: string) => void`

Also takes every prop of <div>.

## notifications-page

**`NotificationsPage`** Which messages someone gets and on which way, as a table to tick, with hours of rest.

- `groups?: NotificationGroup[]` = `topics`
- `channels?: { id: string; label: string }[]` = `ways`. Ways to reach someone, one column each.
- `value?: Record<string, string[]>` = `defaults`. The channels that are on at first, by notification id.
- `defaults?: Record<string, string[]>` = `usual`. What "Reset to defaults" goes back to.
- `quiet?: QuietHours` = `{ on: true, from: "19:00", to: "07:30", days: "Every day" }`
- `onChange?: (value: Record<string, string[]>) => void`. Called after every change. There is nothing to save.
- `onQuiet?: (quiet: QuietHours) => void`

Also takes every prop of <div>.

## support-page

**`SupportPage`** Help in one place: search the articles, write to support, follow your tickets and see whether everything runs.

- `name?: string` = `"Maya Osei"`. Who writes.
- `articles?: { title: string; text: string }[]` = `help`. Help articles. The search looks at the title and the text.
- `tickets?: SupportTicket[]` = `sample(name)`. Newest first.
- `topics?: string[]` = `["Account", "Billing", "Reports", "Something else"]`
- `services?: { name: string; status: Status; note: string }[]` = `running`. The parts of your product and how they run.
- `answerTime?: string` = `"about 2 hours"`. How long the first answer takes, as text.
- `onSend?: (ticket: SupportTicket) => void`
- `onReply?: (id: string, text: string) => void`
- `onSolved?: (id: string, solved: boolean) => void`. Called with true when a ticket is closed, and with false when it is opened again.

Also takes every prop of <div>.

## chat-page

**`ChatPage`** A conversation with an assistant: earlier chats, answers with their sources, what the agent is doing, and a field for questions and files.

- `assistant?: string` = `"Assistant"`. What the assistant is called.
- `conversations?: Conversation[]` = `saved`. Newest first.
- `attachments?: ContextItem[]` = `things`. Things people can attach to a question, besides files from their device.
- `suggestions?: string[]` = `starters`. Questions to start from in a new conversation.
- `onAsk?: ( question: string, ask: { context: ContextItem[]; signal: AbortSignal; phase: (phase: ChatPhase) => void }, ) => Promise<ChatAnswer>` = `answerFromSamples`. Your model. Return the answer, call `phase` when the work moves on, and give up when `signal` is aborted. Without it the page knows three prepared answers and says so.

Also takes every prop of <div>.
