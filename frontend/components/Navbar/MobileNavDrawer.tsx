'use client';

import Link from 'next/link';
import { Drawer } from '@mantine/core';
import { IconBrandGithub, IconNavigation } from '@tabler/icons-react';
import { GITHUB_REPO_URL, isNavLinkActive, NAV_LINKS } from './navLinks';

interface MobileNavDrawerProps {
  opened: boolean;
  onClose: () => void;
  pathname: string;
}

export function MobileNavDrawer({ opened, onClose, pathname }: MobileNavDrawerProps) {
  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size="280px"
      title={
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-blue-600 text-white">
            <IconNavigation size={16} stroke={2} aria-hidden="true" />
          </span>
          <span>GTA CommuterBuddy</span>
        </div>
      }
      classNames={{
        content: '!bg-white dark:!bg-slate-950 !text-slate-900 dark:!text-slate-100',
        header: '!bg-white dark:!bg-slate-950 border-b border-slate-200 dark:border-slate-800',
        body: 'pt-4',
      }}
    >
      <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
        {NAV_LINKS.map((link) => {
          const active = isNavLinkActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              aria-current={active ? 'page' : undefined}
              className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
            >
              {link.label}
            </Link>
          );
        })}

        <div className="my-3 border-t border-slate-200 dark:border-slate-800" />

        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 transition-colors"
        >
          <IconBrandGithub size={19} stroke={1.75} aria-hidden="true" />
          <span>View GitHub</span>
        </a>
      </nav>
    </Drawer>
  );
}
