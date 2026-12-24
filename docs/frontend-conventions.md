# Frontend Code Conventions & Modularity Rules

1. Component Decomposition & Colocation

- Build Single-Purpose Components: Break new UIs into focused, single-purpose components from the start. Extract distinct UI sections, repetitive blocks, and heavily customized third-party wrappers (e.g., custom map controls, search inputs) into their own files rather than writing monolithic JSX.
- Colocate by Scope: Place shared, app-wide UI in a top-level /components directory. Group feature-specific sub-components inside dedicated feature folders (e.g., components/Map/) or alongside their specific App Router segments.

2. Logic & State Extraction

- Isolate Stateful Logic: Keep UI components focused on rendering. Place complex useState groupings, useEffect lifecycles, timers/polling, and multi-step event handlers into custom hooks (e.g., useRouteRefresh).
- See `docs/frontend-architecture.md` for a detailed explanation on how to separate stateful logic into custom hooks.
- Separate Pure Functions & Data: Write standalone helpers, data transformers, TypeScript interfaces, and API fetch calls in dedicated /utils, /types, and /services modules rather than inside .tsx files.

3. Scalable Prop Sharing (Avoid Prop Drilling)

- Component Composition: Pass JSX via children or named slot props (e.g., `headerAction={<Button />}`) instead of threading data through intermediate layout components that do not use it.
- Config & State Containers: Group related primitives and callbacks into cohesive configuration objects (e.g., routingConfig, mapControls) rather than designing components with long lists of individual props.
- Compound Components: For tightly coupled UI groups (like custom cards, panels, or forms), build dot-notation sub-components (`<FilterPanel.Search />`) backed by a localized, single-purpose Context provider.
- Guard Against Re-renders: Never introduce app-wide useContext just to avoid passing props if frequent state updates will trigger broad, unnecessary re-renders across the tree.

4. TypeScript, Dependencies & Formatting

- Strict Typing: Define explicit interfaces for all component props, hook returns, and API payloads. Avoid any and ensure zero TypeScript compiler warnings or errors.
- Version-Accurate Imports: Align imports and APIs strictly with the versions in package.json (e.g., using subpath exports like react-map-gl/mapbox for react-map-gl v8+, and App Router conventions for Next.js 16+).
- Consistent Formatting: Terminate every statement with an explicit semicolon (;).

5. Side Effects
- Avoid calling setState synchronously within an effect (useEffect), as it can cause cascading re-renders. User events should be managed in an event handler. Refer to the following React documentation for more info
    https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect
    https://react.dev/learn/you-might-not-need-an-effect
