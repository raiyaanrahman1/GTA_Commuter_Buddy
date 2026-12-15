export interface NavLinkItem {
  label: string;
  href: string;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Overview', href: '/' },
  { label: 'Navigator', href: '/navigator' },
  { label: 'Under the Hood', href: '/under-the-hood' },
];

export const GITHUB_REPO_URL = 'https://github.com/raiyaanrahman1/GTA_Commuter_Buddy';

export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
