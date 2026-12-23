'use client';

import Link from 'next/link';
import { Drawer } from '@mantine/core';
import { IconBrandGithub } from '@tabler/icons-react';
import { BrandLogo } from './BrandLogo';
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
      title={<BrandLogo size="sm" />}
      classNames={{
        content: 'bg-surface text-ink',
        header: 'bg-surface border-b border-edge',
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
                  ? 'bg-brand-soft text-brand-text'
                  : 'text-ink-muted hover:bg-surface-elevated hover:text-ink'
                }`}
            >
              {link.label}
            </Link>
          );
        })}

        <div className="my-3 border-t border-edge" />

        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-ink-muted hover:bg-surface-elevated hover:text-ink transition-colors"
        >
          <IconBrandGithub size={19} stroke={1.75} aria-hidden="true" />
          <span>View GitHub</span>
        </a>
      </nav>
    </Drawer>
  );
}
