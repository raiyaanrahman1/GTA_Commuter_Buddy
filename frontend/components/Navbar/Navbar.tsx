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
    <header className="sticky top-0 z-50 h-[var(--navbar-height)] shrink-0 border-b border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-none">
      <div className="mx-auto grid h-full max-w-7xl grid-cols-2 items-center px-4 sm:px-6 md:grid-cols-3">
        {/* Left: Brand logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-slate-100 transition-opacity hover:opacity-85"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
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
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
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
            className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <IconBrandGithub size={20} stroke={1.75} aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            <IconMenu2 size={20} stroke={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileNavDrawer opened={drawerOpened} onClose={closeDrawer} pathname={pathname} />
    </header>
  );
}
