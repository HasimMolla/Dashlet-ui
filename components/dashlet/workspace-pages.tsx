"use client";

import * as React from "react";
import { PikaIcon, type IconSvgElement } from "@pikaicons/react";
import {
  ArrowLeftIcon,
  ChatIcon,
  ChevronDownIcon,
  CreditCardIcon,
  NotificationBellOnIcon,
  QuestionMarkCircleIcon,
  Settings01Icon,
  UserCircleIcon,
} from "@pikaicons/core-free";
import { cn } from "@/lib/utils";
import type { AccountPageProps } from "@/components/dashlet/account-page";
import { Avatar } from "@/components/dashlet/avatar";
import type { BillingPageProps } from "@/components/dashlet/billing-page";
import { Breadcrumbs } from "@/components/dashlet/breadcrumbs";
import { Button } from "@/components/dashlet/button";
import type { ChatPageProps } from "@/components/dashlet/chat-page";
import type { DashboardShellProps } from "@/components/dashlet/dashboard-shell";
import { Menu } from "@/components/dashlet/menu";
import type { NotificationsPageProps } from "@/components/dashlet/notifications-page";
import type { SettingsPageProps } from "@/components/dashlet/settings-page";
import { Skeleton } from "@/components/dashlet/skeleton";
import type { SupportPageProps } from "@/components/dashlet/support-page";

/* Each page is loaded when someone opens it for the first time. */
const AccountPage = React.lazy(() =>
  import("@/components/dashlet/account-page").then(m => ({ default: m.AccountPage })),
);
const SettingsPage = React.lazy(() =>
  import("@/components/dashlet/settings-page").then(m => ({ default: m.SettingsPage })),
);
const BillingPage = React.lazy(() =>
  import("@/components/dashlet/billing-page").then(m => ({ default: m.BillingPage })),
);
const NotificationsPage = React.lazy(() =>
  import("@/components/dashlet/notifications-page").then(m => ({ default: m.NotificationsPage })),
);
const SupportPage = React.lazy(() =>
  import("@/components/dashlet/support-page").then(m => ({ default: m.SupportPage })),
);
const ChatPage = React.lazy(() =>
  import("@/components/dashlet/chat-page").then(m => ({ default: m.ChatPage })),
);

const pages = {
  account: {
    label: "Account",
    about: "Your profile, how you sign in, and where you are signed in.",
    icon: UserCircleIcon,
  },
  settings: {
    label: "Settings",
    about: "What everyone in the company shares.",
    icon: Settings01Icon,
  },
  billing: {
    label: "Billing",
    about: "Your plan, how you pay for it, and every invoice.",
    icon: CreditCardIcon,
  },
  notifications: {
    label: "Notifications",
    about: "Choose what reaches you, and how. Changes are saved as you make them.",
    icon: NotificationBellOnIcon,
  },
  support: {
    label: "Support",
    about: "Find an answer, or write to someone who has one.",
    icon: QuestionMarkCircleIcon,
  },
  chat: {
    label: "AI chat",
    about: "Ask about your work in plain words.",
    icon: ChatIcon,
  },
} satisfies Record<string, { label: string; about: string; icon: IconSvgElement }>;
export type WorkspacePage = keyof typeof pages;
const ids = Object.keys(pages) as WorkspacePage[];

export interface AccountMenuProps extends Omit<React.ComponentProps<"button">, "name"> {
  name: string;
  /** A line under the name, such as the role or the email. */
  detail?: string;
  src?: string;
  /** Where "Back to …" leads. */
  company: string;
  /** The page that is open, if any. */
  page?: WorkspacePage;
  onOpen: (page: WorkspacePage) => void;
  onBack: () => void;
}

/**
 * The person who is signed in, with a menu of the pages every product needs: account, settings,
 * billing, notifications, support and AI chat. The hook useWorkspacePages brings this menu, the
 * pages behind it and the links from your navigation in one go.
 */
export function AccountMenu({
  name,
  detail,
  src,
  company,
  page,
  onOpen,
  onBack,
  className,
  ...props
}: AccountMenuProps) {
  // Only a sidebar has room for the name. Elsewhere the picture stands alone.
  const wide = "hidden in-data-[layout=sidebar]:@3xl:block";
  return (
    <Menu
      {...props}
      variant="ghost"
      aria-label={`Account of ${name}`}
      className={cn(
        "hover:bg-foreground/5 h-auto gap-2.5 rounded-md p-1.5 text-left text-[13px] leading-tight active:scale-100 in-data-[layout=sidebar]:@3xl:w-full in-data-[layout=sidebar]:@3xl:justify-start",
        className,
      )}
      panelClassName="w-60"
      button={
        <>
          <Avatar aria-hidden name={name} src={src} size="sm" />
          <span className={cn("min-w-0 flex-1", wide)}>
            <span className="block truncate">{name}</span>
            {detail && (
              <span className="text-muted-foreground block truncate text-xs font-normal">
                {detail}
              </span>
            )}
          </span>
          <PikaIcon icon={ChevronDownIcon} className={cn("text-muted-foreground", wide)} />
        </>
      }
      header={
        <>
          <p className="truncate font-medium">{name}</p>
          <p className="text-muted-foreground truncate text-xs">{detail ?? company}</p>
        </>
      }
      items={[
        ...ids.map(id => ({
          label: pages[id].label,
          icon: <PikaIcon icon={pages[id].icon} />,
          hint: id === page ? "Open" : undefined,
          onSelect: () => onOpen(id),
        })),
        ...(page
          ? [
              "divider" as const,
              {
                label: `Back to ${company}`,
                icon: <PikaIcon icon={ArrowLeftIcon} />,
                onSelect: onBack,
              },
            ]
          : []),
      ]}
    />
  );
}

/** One page with its heading and the way back. It stays in the document while it is closed, so nothing typed is lost. */
function View({
  id,
  open,
  company,
  onBack,
  children,
}: {
  id: WorkspacePage;
  open: boolean;
  company: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const top = React.useRef<HTMLDivElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (!open) return;
    title.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [open]);
  const { label, about } = pages[id];
  return (
    <section hidden={!open} aria-label={label}>
      <div ref={top} className="mb-4 flex items-center gap-2">
        <Button
          size="icon-sm"
          variant="secondary"
          aria-label={`Back to ${company}`}
          title={`Back to ${company}`}
          onClick={onBack}
        >
          <PikaIcon icon={ArrowLeftIcon} />
        </Button>
        <Breadcrumbs items={[{ label: company, onSelect: onBack }, { label }]} />
      </div>
      <h2
        ref={title}
        tabIndex={-1}
        className="text-[22px] leading-tight font-medium tracking-tight outline-none"
      >
        {label}
      </h2>
      <p className="text-muted-foreground mt-0.5 text-[13px]">{about}</p>
      <div className="mt-6 max-w-5xl">
        <React.Suspense
          fallback={
            <div role="status" className="space-y-4">
              <span className="sr-only">Loading {label}</span>
              <Skeleton className="h-10" />
              <Skeleton className="h-48 opacity-60" />
            </div>
          }
        >
          {children}
        </React.Suspense>
      </div>
    </section>
  );
}

export interface WorkspacePagesOptions {
  /** Who is signed in. */
  name: string;
  email: string;
  /** Name of the company or the product, for the way back and the settings. */
  company: string;
  /** A line under the name in the sidebar. The email if you leave it out. */
  detail?: string;
  src?: string;
  /** Changes the menu itself, for example `onOpen` when some pages live elsewhere in your app. */
  menu?: Partial<AccountMenuProps>;
  /** Your own data and callbacks for each page. Without them the pages show samples. */
  props?: {
    account?: AccountPageProps;
    settings?: SettingsPageProps;
    billing?: BillingPageProps;
    notifications?: NotificationsPageProps;
    support?: SupportPageProps;
    chat?: ChatPageProps;
  };
}

/**
 * Account, settings, billing, notifications, support and AI chat for any dashboard. Spread `frame`
 * on DashboardShell for the menu and the pages, and wrap your navigation in `nav` to link to them.
 */
export function useWorkspacePages({
  name,
  email,
  company,
  detail,
  src,
  menu,
  props = {},
}: WorkspacePagesOptions) {
  const [page, setPage] = React.useState<WorkspacePage>();
  const [seen, setSeen] = React.useState<WorkspacePage[]>([]);
  const [me, setMe] = React.useState({ name, email, src });
  const [firm, setFirm] = React.useState(company);
  const button = React.useRef<HTMLButtonElement>(null);

  const open = (id: WorkspacePage) => {
    setPage(id);
    if (!seen.includes(id)) setSeen([...seen, id]);
  };
  const close = () => setPage(undefined);
  /** For buttons that vanish with the page: the focus moves to the menu. */
  const back = () => {
    close();
    button.current?.focus({ preventScroll: true });
  };

  const domain = email.split("@")[1];
  const content: Record<WorkspacePage, React.ReactNode> = {
    account: (
      <AccountPage
        person={{ name, email, src }}
        {...props.account}
        onSave={person => {
          setMe({ name: person.name, email: person.email, src: person.src });
          props.account?.onSave?.(person);
        }}
      />
    ),
    settings: (
      <SettingsPage
        {...props.settings}
        company={{ name: company, website: `https://${domain}`, ...props.settings?.company }}
        onSave={next => {
          setFirm(next.name);
          props.settings?.onSave?.(next);
        }}
      />
    ),
    billing: <BillingPage company={company} email={`accounts@${domain}`} {...props.billing} />,
    notifications: <NotificationsPage {...props.notifications} />,
    support: <SupportPage name={name} {...props.support} />,
    chat: <ChatPage {...props.chat} />,
  };

  return {
    /** The open page. */
    page,
    open,
    close,
    /** Everything the shell needs: `<DashboardShell {...pages.frame}>`. */
    frame: {
      account: (
        <AccountMenu
          ref={button}
          name={me.name}
          detail={detail ?? me.email}
          src={me.src}
          company={firm}
          page={page}
          onOpen={open}
          onBack={back}
          {...menu}
        />
      ),
      page: seen.length > 0 && (
        <>
          {seen.map(id => (
            <View key={id} id={id} open={id === page} company={firm} onBack={back}>
              {content[id]}
            </View>
          ))}
        </>
      ),
      pageOpen: page !== undefined,
    },
    /** Links items of the navigation to pages by their label, and the open item to the dashboard. */
    nav: (
      links: Record<string, WorkspacePage>,
      groups: DashboardShellProps["nav"],
    ): DashboardShellProps["nav"] =>
      // Several labels may lead to one page. The first of them is marked.
      groups.map(g => ({
        ...g,
        items: g.items.map(item => {
          const to = links[item.label];
          if (to)
            return {
              ...item,
              active: Object.keys(links).find(l => links[l] === page) === item.label,
              onClick: () => open(to),
            };
          return item.active ? { ...item, active: !page, onClick: close } : item;
        }),
      })),
  };
}
