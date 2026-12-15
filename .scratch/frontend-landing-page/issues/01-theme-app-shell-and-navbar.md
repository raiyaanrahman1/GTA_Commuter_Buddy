# 01: Unified Light/Dark Theme, App Shell & Responsive Navbar

**What to build:** Establish the three-page application shell (`/`, `/navigator`, `/under-the-hood`) with a unified dark-default light/dark color scheme and a persistent desktop and mobile Navbar branded as **GTA CommuterBuddy**. Move the existing full-screen map view to `/navigator` so all three routes are immediately navigable and theme-toggleable end to end.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `@tabler/icons-react` is installed and used for Navbar icons (map/navigation logo icon, light/dark toggle, GitHub icon, mobile menu trigger).
- [ ] Application defaults to dark mode on first load without a light-mode flash, with Mantine color scheme (`createTheme` using `highwayBlue` / `ontarioTeal`) and semantic CSS tokens in `globals.css` (**407 Navy & Warm Paper** in light mode with a subtle top radial tint wash; **Midnight Slate** with brightened 407 Blue & Ontario Teal in dark mode) synchronized across all pages.
- [ ] Desktop Navbar displays the **`GTA CommuterBuddy`** logo + map/navigation icon on the left, links to **Overview** (`/`), **Navigator** (`/navigator`), and **Under the Hood** (`/under-the-hood`) in the center with the currently active page highlighted, and a light/dark mode toggle + GitHub repository link (`https://github.com/raiyaanrahman1/GTA_Commuter_Buddy`) on the right.
- [ ] Mobile Navbar keeps the logo and light/dark toggle visible in the top bar and opens a right-side Mantine `Drawer` via a hamburger button containing the three page links (active page highlighted) and the GitHub link.
- [ ] The existing full-screen map experience is served at `/navigator`, while `/` and `/under-the-hood` render clean theme-aware shells ready for subsequent tickets.
- [ ] Production build (`next build`) and linting (`eslint`) pass with zero errors, and live desktop/mobile browser checks confirm navigation and theme toggling work across all three routes.
