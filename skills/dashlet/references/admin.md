# Admin

The pages every product needs: people, access, plans, invoices and settings.

## member-table

**`MemberTable`** The people in a workspace: who has access, with which role, and since when they were gone.

- `members: Member[]`
- `roles: string[]`. Roles to choose from, least access last. Someone with any other role, such as the owner, is locked.
- `onRole: (ids: string[], role: string) => void`. Called with one person, or with everyone who is selected.
- `onStatus: (ids: string[], status: "active" | "suspended") => void`. Called to suspend people and to let them back in.
- `onRemove: (ids: string[]) => void`
- `onInvite: (emails: string[], role: string) => void`. Called for new people, and to send an open invitation again.
- `label?: string` = `"Members"`. Name shown on the frame and read to screen readers.

Also takes every prop of <Panel>.

## permission-table

**`PermissionTable`** Who may do what: roles across, permissions down. Changed boxes stay marked until they are saved.

- `roles: { id: string; name: string; note?: string; locked?: boolean; }[]`
- `groups: { label: string; items: { id: string; label: string }[] }[]`
- `value: Record<string, string[]>`. What each role may do now: permission ids by role id.
- `onSave: (value: Record<string, string[]>) => void`. Called with the permissions of every role, changed or unchanged.
- `label?: string` = `"Permissions"`. Name shown on the frame and read to screen readers.

Also takes every prop of <Panel>.

## key-list

**`KeyList`** Keys for an API: what each one may do and when it was last used. A new key is shown once.

- `keys: ApiKey[]`
- `scopes: string[]`. Everything a new key can be allowed to do.
- `onCreate: (name: string, scopes: string[]) => string | Promise<string>`. Makes the key and gives back its value. The list shows it once and then forgets it.
- `onRevoke: (id: string) => void`
- `label?: string` = `"API keys"`. Name shown on the frame and read to screen readers.

Also takes every prop of <Panel>.

## integration-card

**`IntegrationCard`** One connected service: what it moves, whether it works, and the settings people change most.

- `name: string`
- `kind: string`. What kind of service it is, such as "Accounting".
- `syncs: string`. What moves, and which way: "Sends invoices and refunds".
- `status: Status`. Sets the lamp and its colour.
- `statusText: string`. What the status means here, such as "Up to date".
- `lastSync: string`. When it last ran and what came through.
- `on: boolean`
- `onSwitch: (on: boolean) => void`
- `monogram?: string` = `name.slice(0, 2)`. Two letters in place of a logo. Taken from the name if you leave it out.
- `live?: boolean`. Pulse the lamp while it is running.
- `fix?: { label: string; onClick: () => void }`. A way out when the connection needs someone, such as "Sign in again".
- `settings?: { label: string; value: string; options: string[] }[]` = `[]`. One or two choices, shown while it is on.
- `onSetting?: (label: string, value: string) => void`

Also takes every prop of <section>.

## notification-list

**`NotificationList`** What happened while someone was away, by day, with the quick answers right in the list.

- `items: NotificationItem[]`. Newest first. Items with the same day share a heading.
- `onRead: (ids: string[], read: boolean) => void`. Called with everything that was marked as read, or as unread again.
- `label?: string` = `"Notifications"`. Name shown on the frame and read to screen readers.
- `onAnswer?: (id: string, answer: "approve" | "decline") => void`
- `onReply?: (id: string, text: string) => void`

Also takes every prop of <Panel>.

## plan-card

**`PlanCard`** What a workspace pays for and how much of it is used, with the ways to change it.

- `plans: Plan[]`. Every plan on offer, cheapest first.
- `plan: string`. Id of the plan in use.
- `renews: string`. Day of the next payment, such as "14 January 2027".
- `limits: { label: string; used: number; limit: number; unit?: string }[]`. Seats first, then the other limits. The bar warns from 90 percent.
- `onPlan: (id: string) => void`
- `onCancel: (cancel: boolean) => void`. Called with true to cancel, and with false to keep the plan after all.
- `period?: string` = `"a month"`. Word after the price.
- `ends?: boolean`. The plan was cancelled and runs until that day.
- `addon?: { name: string; about: string; price: number; on: boolean }`
- `format?: (v: number) => string` = `v => money(v, 2)`. Turns a value into text.
- `onAddon?: (on: boolean) => void`

Also takes every prop of <section>.

## invoice-table

**`InvoiceTable`** Invoices with what is paid, what is due and the file for each one.

- `invoices: Invoice[]`
- `label?: string` = `"Invoices"`. Name shown on the frame and read to screen readers.
- `format?: (v: number) => string` = `v => money(v, 2)`. Turns a value into text.
- `onPay?: (invoice: Invoice) => void`. Adds a Pay button to every invoice that is not paid.

Also takes every prop of <Panel>.

## settings-list

**`SaveBar`** A bar at the lower edge that appears as soon as something has changed.

- `count: number`. How many things differ from what is saved. At zero the bar folds away.
- `onDiscard: () => void`
- `onSave?: () => void`. Leave it out inside a form, where the button submits.

Also takes every prop of <div>.

**`SettingsList`** Settings in groups, one line each, with the control at the right. Nothing changes until it is saved.

- `groups: { label: string; items: Setting[] }[]`
- `value: Record<string, string | boolean>`. What is saved now, by setting id.
- `onSave: (value: Record<string, string | boolean>) => void`. Called with every value, changed or not.

Also takes every prop of <form>.

**`SettingsSection`** One part of a long settings page: its name and purpose at the left, the fields at the right.

- `title: string`. The heading.
- `help?: React.ReactNode`. One line on what the settings are for.

Also takes every prop of <section>.

**`SettingsRow`** A line in a list of things to manage: a device, a card, a way to sign in. Put it in a `<ul>`.

- `label: React.ReactNode`. Name shown on the frame and read to screen readers.
- `icon?: React.ReactNode`
- `note?: React.ReactNode`. The state right now, or what it does.
- `action?: React.ReactNode`. Buttons or a switch at the right.
- `children?: React.ReactNode`. What opens below the line, such as a form.

Also takes every prop of <li>.

**`PictureField`** A photo or a logo with the ways to replace it and to take it away.

- `label: string`. What the picture is: "Photo", "Logo".
- `name: string`. Gives the initials that stand in while there is no picture.
- `onChange: (src?: string, file?: File) => void`. Called with the address and the file, or with nothing when the picture is removed.
- `src?: string`
- `shape?: "square" | "circle"`
- `limit?: number` = `2`. Largest file, in megabytes.

Also takes every prop of <div>.

## sign-in-card

**`SignInCard`** The way into an app: another service, or email and password followed by a one-time code.

- `title: string`. The heading.
- `onSignIn: ( email: string, password: string, ) => Promise<{ email?: string; password?: string } | void>`. Checks the email and password. Give back what is wrong, by field, or nothing to ask for the code.
- `onCode: (code: string) => Promise<string | void>`. Checks the six digits. Give back what is wrong, or nothing when the reader is in.
- `onResend: () => void`. Sends another code.
- `onForgot: (email: string) => void`. Sends a link to set a new password.
- `about?: string`. A line under the title.
- `providers?: { label: string; icon: React.ReactNode; onClick: () => void }[]` = `[]`. Other ways in, such as a passkey or single sign-on.

Also takes every prop of <Panel>.

## workspace-menu

**`WorkspaceMenu`** The switch between workspaces, for the top of a sidebar.

- `workspaces: Workspace[]`
- `current: string`. Id of the open workspace.
- `onSwitch: (id: string) => void`
- `onCreate: (name: string) => void`
- `onSettings: () => void`. Opens the settings of the current workspace.
- `searchFrom?: number` = `5`. Offer a search field when there are more workspaces than this.

Also takes every prop of <Popover>.
