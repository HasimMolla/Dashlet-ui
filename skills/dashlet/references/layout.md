# Layout

The frame of a screen, ways to move through it, and the site around it.

## dashboard-shell

**`Account`** The person who is signed in, for the foot of the sidebar. Only the picture stays when the sidebar is a rail.

**`DashboardShell`** The frame of a dashboard. It adapts to the space it is given rather than to the screen, so it also works inside a split view, an embed or a preview.

- `brand: React.ReactNode`. Logo and product name.
- `nav: { label?: string; items: NavItem[] }[]`. Pages, in one or more groups. Leave a group's label out to hide it.
- `layout?: "sidebar" | "rail" | "top"` = `"sidebar"`. "sidebar" for many pages, "rail" for dense screens, "top" for few pages.
- `side?: "left" | "right"` = `"left"`. The edge where the sidebar or rail stands.
- `navLook?: "card" | "line" | "tint" | "dark" | "solid"` = `layout === "top" ? "line" : "card"`. How the navigation looks. "card" is a grey sheet with room around it, "line" is flat with a thin line, "tint" has a hint of the theme colour, "dark" and "solid" stand out.
- `mark?: "key" | "soft" | "bar"` = `layout === "top" ? "soft" : "key"`. How the open page is marked: a filled key, a grey field or a bar at the edge.
- `tools?: React.ReactNode`. Under the brand: a search field or a switch between workspaces.
- `account?: React.ReactNode`. Bottom of the sidebar, or end of the top bar: usually the account.
- `bar?: React.ReactNode`. A bar above the page for breadcrumbs, search and notifications.
- `title?: React.ReactNode`. Page heading. Leave it out if the page brings its own.
- `description?: React.ReactNode`. A line under the heading.
- `actions?: React.ReactNode`. Date range, filters and buttons at the right of the heading.
- `tabs?: NavLink[]`. Views of this page, as tabs under the heading.
- `page?: React.ReactNode`. Another page in the same frame, such as Settings. While `pageOpen` is set it stands in place of the bar, the heading and the content, which stay as they were. See useWorkspacePages.
- `pageOpen?: boolean`
- `status?: React.ReactNode`. A thin line at the bottom: when the data was loaded, the version, the time zone.
- `spacing?: "tight" | "normal" | "roomy"` = `"normal"`. Room around the page and between the cards. Use gap-(--gap) for your own grids.
- `navClassName?: string`. Classes for the navigation area.
- `mainClassName?: string`. Classes for the area with the heading and the content.
- `theme?: "page" | "light" | "dark"`. "dark" for screens made for a dark room, "light" to stay light. Otherwise the page decides.

Also takes every prop of <div>.

## workspace-pages

**`AccountMenu`** The person who is signed in, with a menu of the pages every product needs: account, settings, billing, notifications, support and AI chat. The hook useWorkspacePages brings this menu, the pages behind it and the links from your navigation in one go.

- `name: string`
- `company: string`. Where "Back to …" leads.
- `onOpen: (page: WorkspacePage) => void`
- `onBack: () => void`
- `detail?: string`. A line under the name, such as the role or the email.
- `src?: string`
- `page?: WorkspacePage`. The page that is open, if any.

Also takes every prop of <button>.

## page-bar

**`PageBar`** The line above a page: where you are, search, messages, help and your account. Pass it to DashboardShell as `bar`.

- `path: BreadcrumbsProps["items"]`. The way to the page on screen, which comes last.
- `onSearch?: () => void`. Adds a search button. Open your CommandMenu here; it listens to the shortcut itself.
- `notices?: Notice[]`. Adds a bell with a count of what is unread.
- `onNotice?: (notice: Notice) => void`. Called with the message someone opens.
- `onReadAll?: () => void`. Adds a button that marks every message as read.
- `help?: MenuProps["items"]`. Adds a question mark with these links.
- `account?: { name: string; detail?: string; src?: string; items: MenuProps["items"] }`. Who is signed in, and what they can do about it.

Also takes every prop of <div>.

## breadcrumbs

**`Breadcrumbs`** The way to the page on screen. When there is little room, the middle folds into a menu.

- `items: { label: string; href?: string; onSelect?: () => void }[]`. From the top of the app down to the page on screen, which comes last.

Also takes every prop of <nav>.

## pagination

**`Pagination`** Moves through a long list page by page. It says which rows are on screen, and how many there are.

- `page: number`. The page on screen. The first one is 1.
- `pageSize: number`. Rows on one page.
- `total: number`. Rows on all pages together.
- `onPageChange: (page: number) => void`
- `onPageSizeChange?: (rows: number) => void`. Adds a choice of rows per page. Go back to page 1 when it is called.
- `pageSizes?: readonly number[]` = `[10, 20, 50, 100]`. The numbers of rows to offer.

Also takes every prop of <nav>.

## drawer

**`Drawer`** A sheet from the right for the details of a row, so the list stays in place behind it. On a narrow screen it comes from the bottom.

- `open: boolean`. Whether it is showing.
- `onClose: () => void`. Called when someone asks to close it.
- `title: React.ReactNode`. The heading.
- `description?: React.ReactNode`. A line under the heading.
- `footer?: React.ReactNode`. Stays in view under the scrolling content. The place for the actions.
- `size?: "sm" | "md" | "lg"` = `"md"`. How wide it is on a large screen.
- `closeOnOutsideClick?: boolean` = `true`. Turn off closing by clicking outside, for forms that would lose work.

Also takes every prop of <dialog>.

## hero

**`Hero`** The first screen of a site: the promise, what to do next, and the product itself.

- `title: React.ReactNode`. The promise, in a few words.
- `description?: React.ReactNode`. A line under the heading.
- `eyebrow?: React.ReactNode`. A small line above the title, such as a link to what is new.
- `actions?: React.ReactNode`. One main button, and at most one more. Wrap them in MascotRun for company.
- `layout?: "split" | "center"` = `"split"`. "split" puts the picture at the right, "center" below the text.

Also takes every prop of <section>.

## footer

**`Footer`** The end of the page: where everything is, on a clean grid. Children go below it, edge to edge.

- `brand: React.ReactNode`. Logo and name.
- `columns: { label: string; links: { label: string; href: string }[] }[]`. The columns, from left to right.
- `tagline?: React.ReactNode`. What this is, in one line.
- `note?: React.ReactNode`. The last line: licence, year, who made it.

Also takes every prop of <footer>.

## carousel

**`Carousel`** Slides you swipe, scroll or step through, with marks that show where you are.

- `label: string`. Names the set of slides for screen readers.
- `slideClassName?: string`. Classes for each slide. A width below 100% lets the next one show, such as "w-4/5".

Also takes every prop of <section>.

## image-card

**`ImageCard`** A picture with its caption below, so nothing covers the photo.

- `src: string`
- `alt: string`. What the picture shows. Leave it empty only if the title already says it.
- `title: React.ReactNode`. The heading.
- `subtitle?: React.ReactNode`
- `action?: React.ReactNode`. A button or link at the end of the caption.

Also takes every prop of <figure>.

## destination-card

**`DestinationCard`** A place as a boarding pass: picture on the pass, facts on the tear-off stub.

- `name: string`
- `country: string`
- `src: string`
- `alt?: string` = `""`. What the picture shows.
- `rating?: number`. Out of 5.
- `code?: string`. Three-letter airport code, printed large on the stub.
- `facts?: { label: string; value: string }[]`. Small facts on the stub: price, flight time, best month.

Also takes every prop of <article>.

## flip-card

**`FlipCard`** Two sides of one thing: the picture and the facts, or the question and the answer.

- `front: React.ReactNode`
- `back: React.ReactNode`
- `label: string`. What the card is about, for the button that turns it.
- `hover?: boolean`. Also turn while the pointer rests on it.

Also takes every prop of <div>.

## github-button

**`GitHubMark`** GitHub's mark, so the button needs no icon set of brands.

Also takes every prop of <svg>.

**`GitHubButton`** A link to your repository with the star count beside it.

- `href: string`. Address of the repository.
- `stars?: number`. Star count. Leave it out and only the link shows.
- `size?: Extract<ButtonSize, "sm" | "md" | "lg">` = `"md"`. How big it is.

Also takes every prop of <a>.
