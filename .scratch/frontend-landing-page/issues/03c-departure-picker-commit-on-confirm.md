# 03c: Departure Picker Commit on Confirm or Close

**What to build:** Update `DepartureTimeSelector` so the Mantine `DateTimePicker` holds a local draft value while its popover is open and only calls `handleDepartureChange` when the user confirms (clicks the submit button or closes/focuses out of the picker with a changed date), preventing premature route requests and URL history entries while still editing.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar; 02: Theme-Aware Map Overlays, Mapbox Basemap & Collapsible Mobile Controls

**Status:** ready-for-agent

- [ ] `DepartureTimeSelector` maintains a local draft `Date | null` synchronized with `departureDttm` when closed or updated externally (e.g., via **Clear** or history navigation).
- [ ] Changing the date or time inside the open `DateTimePicker` popover updates only the local draft state without calling `handleDepartureChange` or triggering an API request.
- [ ] Confirming via the picker's submit button or closing/blurring the popover commits `handleDepartureChange(draftDate, ...)` only if the selected timestamp differs from the current `departureDttm`.
- [ ] Switching the `Select` between **Leave Now** and **Depart At** continues to work cleanly without stale draft state.
- [ ] Production build (`next build`), linting (`eslint`), and live browser checks confirming no mid-edit API requests fire pass.
