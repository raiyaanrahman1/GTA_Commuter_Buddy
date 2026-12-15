'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDisclosure } from '@mantine/hooks';
import { IconBrandGithub, IconMenu2, IconNavigation } from '@tabler/icons-react';
import { GITHUB_REPO_URL, isNavLinkActive, NAV_LINKS } from './navLinks';
import { ThemeToggleButton } from './ThemeToggleButton';
import { MobileNavDrawer } from './MobileNavDrawer';

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpened, { open: openDrawer, close: closeDrawer }] = useDisclosure(false);

  return (
    <header className="sticky top-0 z-50 h-[var(--navbar-height)] shrink-0 border-b border-edge bg-surface/90 shadow-xs backdrop-blur-md dark:shadow-none">
      <div className="mx-auto grid h-full max-w-7xl grid-cols-2 items-center px-4 sm:px-6 md:grid-cols-3">
        {/* Left: Brand logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-ink transition-opacity hover:opacity-85"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white shadow-sm">
              <IconNavigation size={18} stroke={2} aria-hidden="true" />
            </span>
            <span className="text-base sm:text-lg whitespace-nowrap">GTA CommuterBuddy</span>
          </Link>
        </div>

        {/* Center: Desktop navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center justify-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const active = isNavLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${active
                  ? 'bg-brand-soft text-brand-text'
                  : 'text-ink-muted hover:bg-surface-elevated hover:text-ink'
                  }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Theme toggle, GitHub link (desktop), Drawer trigger (mobile) */}
        <div className="flex items-center justify-end gap-1.5">
          <ThemeToggleButton />

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View GTA CommuterBuddy on GitHub"
            className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <IconBrandGithub size={20} stroke={1.75} aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:hidden"
          >
            <IconMenu2 size={20} stroke={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileNavDrawer opened={drawerOpened} onClose={closeDrawer} pathname={pathname} />
    </header>
  );
}
