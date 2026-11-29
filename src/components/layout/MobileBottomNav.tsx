"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { useAppStore } from "@/lib/store/app-store";
import {
  BookOpenIcon,
  CheckCircleIcon,
  HomeIcon,
  PhoneCallIcon,
  UserIcon,
} from "../ui/Icons";

export function MobileBottomNav({
  labels,
  signInLabel,
}: {
  labels: {
    home: string;
    schemes: string;
    check: string;
    mySpace: string;
    help: string;
  };
  signInLabel: string;
}) {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const authSession = useAppStore((s) => s.authSession);
  const signedIn = Boolean(user || authSession?.user);

  const items = [
    { href: "/", label: labels.home, Icon: HomeIcon, active: pathname === "/" },
    {
      href: "/schemes",
      label: labels.schemes,
      Icon: BookOpenIcon,
      active: pathname.startsWith("/schemes"),
    },
    {
      href: "/check",
      label: labels.check,
      Icon: CheckCircleIcon,
      active: pathname.startsWith("/check"),
    },
    {
      href: signedIn ? "/me" : "/signin?next=%2Fme",
      label: signedIn ? labels.mySpace : signInLabel,
      subLabel: signedIn ? undefined : labels.mySpace,
      Icon: UserIcon,
      active: pathname.startsWith("/me") || pathname.startsWith("/signin"),
    },
    {
      href: "/help",
      label: labels.help,
      Icon: PhoneCallIcon,
      active: pathname.startsWith("/help"),
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      data-testid="mobile-bottom-nav"
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-[var(--color-surface-white)] px-1 py-1.5 shadow-[var(--shadow-sheet)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {items.map(({ href, label, subLabel, Icon, active }) => (
          <Link
            key={href}
            href={href}
            prefetch={href === "/me" ? false : undefined}
            title={subLabel ? `${label} (${subLabel})` : label}
            className={clsx(
              "flex min-h-12 flex-col items-center justify-center rounded-[var(--radius-input)] px-1 py-1 text-center text-[11px] font-bold transition-colors",
              active
                ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                : "text-[var(--color-text-ink)] hover:bg-[var(--color-surface-cream)]",
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="mt-0.5 truncate">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
