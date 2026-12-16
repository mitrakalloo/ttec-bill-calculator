# ApplyOn Design System

## Company & product context

**AI Workspace** from **ApplyOn** — a compliance-first AI operating system for credit unions, mortgage brokers, and other regulated financial institutions. ApplyOn ships a pre-configured, ring-fenced AI suite that lives natively inside the tools these institutions already use: Outlook, Word, Teams, Gmail, and Docs.

**The core dilemma it answers:** generic AI tools solve workload problems but create regulatory exposure (Shadow AI, regulator crackdown, runaway spend). ApplyOn's answer: zero-data-retention APIs, immutable audit ledgers, and strict human-in-the-loop enforcement — the AI drafts, but never sends a message or approves a decision without sign-off.

**Audience:** compliance officers, CFOs, credit union executives, mortgage brokerage leadership. Skeptical, numbers-literate, allergic to hype.

## No logo provided

No logo file or mark was supplied. Wherever a mark would go, the system renders the wordmark **ApplyOn** in the display sans (Roboto) (see `assets/`). Do not draw or approximate a logo — swap in the real one as soon as it's available.

## Intentional additions

The component set below is the standard primitive set (Button, Input, Select, Checkbox, Radio, Switch, Card, Badge, Tabs, Dialog, Tooltip) sized to this brand, plus brand-specific pattern components called out directly in the brief:

- **StatCallout** — big number + label, for the stat strip (93% faster, $14k saved, etc).
- **DilemmaCard** — icon + label card for the 3-column Shadow AI / Regulator crackdown / Runaway spend section.
- **DataFlowDiagram** — the Client input → Isolated tenant → Audit ledger → Private LLM step diagram.
- **ComparisonTable** — Public AI vs Legacy OCR vs ApplyOn.
- **PersonaTabs** — "By seat at the table" tabbed persona layout (Credit unions / Brokers / CFOs).

## Font substitution — flagged

No brand font files were provided. Nearest Google Fonts matches were substituted, chosen for the "institutional trust" brief:

- **Roboto** — the single typeface for the whole system: h1–h6, the wordmark, body, UI, labels, and data/stat figures.

## Content fundamentals

**Voice:** confident, numbers-forward, slightly formal. Declarative, not conversational — headlines state a fact or an outcome, they don't ask questions or hype.

- "45-minute intake → 8 minutes." not "Ready to save time on intake?"
- "0 data retained." not "Your data stays private!"

**Person:** mostly third-person/institutional ("credit unions," "compliance teams") for descriptive copy; second-person ("you," "your team") only in direct CTAs and persona-facing copy ("See what changes for your CFO").

**Casing:** sentence case for headlines and body; title case for buttons and for short UI labels (form field labels, tabs, badges, menu items, tweak controls — e.g. "Full Name," "Show Icons"); sentence case for longer labels like questions or instructional/helper copy (e.g. "What are you drafting?", "I agree to the audit terms"); small caps or all-caps only for short eyebrow labels (tracked out, e.g. "THE DILEMMA", "BY SEAT AT THE TABLE").

**Specificity over hype:** lean on real regulation names as credibility signals, not jargon to soften — Reg B, UDAAP, CFPB, NCUA appear plainly in body copy and captions.

**Numbers:** stats are the primary rhetorical device — large figures (93%, $14k, 0, 100%) stand alone as proof points, always paired with a short, literal label underneath, never an adjective ("93% faster" not "93% incredibly faster").

**No emoji, no exclamation points, no rhetorical questions.** This audience responds to restraint.

## Visual foundations

**Color:** navy (`--navy-900` / `--navy-950`) as the primary dark, used for dark sections, headers, and inverse text; a slate neutral scale for body text, borders, and light surfaces; a single sky accent (`--sky-500`) reserved strictly for CTAs, links, and stat highlights — it should never appear as a decorative fill. Max two background colors per composition: `--bg-page` (slate-50) for light sections, `--bg-inverse` (navy-900) for dark/contrast sections (e.g. the data-flow diagram, footer). No gradients, no purple/blue blends.

**Type:** Roboto throughout — headlines (h1–h6), body, UI, labels, and stat figures, timestamps, and audit/ledger-style data.

**Spacing:** generous whitespace, 4px base scale up to 128px section rhythm. Sections breathe; content max-width 1200px.

**Imagery:** backgrounds are flat color or a very subtle 1px grid/hairline texture on dark sections — never a gradient mesh or blob. Professional icons are used as quick visual indicators.

**Motion:** minimal and utilitarian — short fades/opacity transitions (\~150–200ms, standard ease-out) on hover and on-scroll reveal. Animations should remain simple and non-distracting.

**Hover/press states:** hover = slightly darker fill (`--sky-600` on accent surfaces) or a 1px border-color shift to sky on cards/rows; no scale/shrink on press — press states are a subtle darken only. Links underline on hover, not by default.

**Borders & shadows:** 1px hairline borders (`--border-default`) are the primary separator, not shadows. Shadows are used sparingly and softly (`--shadow-sm`/`--shadow-md`) only on elevated surfaces like dialogs and dropdowns; a colored or "glow" shadow is used sparingly around AI related actions.

**Corners:** small, restrained radii — 4–6px on inputs and full radii for buttons/badges, `--radius-md` on cards and dialogs. Nothing pill-shaped except true pills (tags, status badges).

**Cards:** white surface, 1px slate-200 border, `--radius-md` radius, `--shadow-sm` at most. No colored left-border accent strip — a motif to actively avoid here.

**Transparency/blur:** none by default; reserved only for a dialog scrim (`rgba(navy,0.4)`), never on cards or nav.

**Variables:** ppt for using colours, border-radii, spacing increments, and typography sizes variables instead of fixed values. Component-level properties should reference variables using \`var(--variable-name, fallback)\`.

**Accessibility:** components should follow WCAG 2.1 AA accessibility compliance whenever possible.

## Mobile-First Design Strategy

All designs, components, and layout specifications in this project must adhere to a **mobile-first** approach. Desktop screens are treated as an expansion of the mobile base.

### Requirements

* **Baseline Viewport:** Standard design specifications must start at small screens (`375px` width) before expanding to higher viewports.
* **Layout Adaptation:** Default component structures must stack vertically in a single column. Introduce side-by-side or multi-column grids exclusively via min-width breakpoint rules (`≥768px` tablet, `≥1024px` desktop).
* **Touch & Usability:** Interactive elements must meet a minimum touch target of 44×44px on mobile views. Do not rely on `hover` states as primary interaction triggers.
* **Progressive Enhancement:** Hide or collapse secondary content (e.g., behind drawers or accordions) on mobile to preserve visual hierarchy, surfacing expanded UI patterns as screen real estate increases.

## Components

- `components/core/` — Button, ButtonGroup, Card, Container
- `components/forms/` — Input, PhoneInput, Select, Toggles (Checkbox/Radio/Switch), Textarea, RichTextEditor (WYSIWYG editor with per-tool enable/disable), DatePicker, FileDropzone, Fieldset, FieldLabel
- `components/feedback/` — BadgeTag (Badge/Tag), Overlays (Tooltip/Dialog/Modal/ConfirmDialog), Drawer (side panel, left/right position, narrow/medium/wide size), FilePreviewModal (document-title modal with embedded file preview), ProgressBar, Skeleton (SkeletonCard/SkeletonTable), Toast/ToastProvider, Banner (semantic heading/description/icon/CTA banner)
- `components/navigation/` — Tabs, Menu (vertical/horizontal list menu), UserAvatar (initials avatar + account dropdown), NavSearch (⌘K navbar search), BadgeFilter (pill single-select filter row), StackedList (record rows with badges), PageSidebar (responsive primary app nav), StepProgress (chevron process stepper), Breadcrumbs, Pagination, DropdownMenu, NotificationBell, Navbar (sidebar-collapse toggle + search + notification bell + avatar)
- `components/data/` — SearchField (search input), FilterOptions (filter dropdowns + Clear All), FilterDropdown (single status/type filter button + option menu), DataTable (sortable/selectable table), EmptyState, FloatingActionBar (bulk-action bar shown on row selection)

## Iconography

Lucide should be used as the icon library. Use outline-only, 1.5–2px stroke weight, no color fills except on status icons (sky/amber/red matching semantic tokens). No emoji anywhere in product or marketing surfaces. No unicode-glyph icons.

## Index

- `styles.css` — global entry point (imports `tokens/`)
- `tokens/` — `colors.css`, `typography.css`, `spacing.css`, `base.css` (resets)
- `guidelines/` — 11 foundation specimen cards (Colors, Type, Spacing, Brand groups)
- `components/core/` — Button, ButtonGroup, Card, Container
- `components/forms/` — Input, PhoneInput, Select, MultiSelect (searchable + creatable chip field), Toggles (Checkbox/Radio/Switch), Textarea, RichTextEditor, DatePicker, Fieldset, FieldLabel
- `components/feedback/` — BadgeTag (Badge/Tag), Overlays (Tooltip/Dialog/Modal/ConfirmDialog), Drawer (side panel, left/right position, narrow/medium/wide size), FilePreviewModal (document-title modal with embedded file preview), ProgressBar, Skeleton (SkeletonCard/SkeletonTable), Toast/ToastProvider, Banner (semantic heading/description/icon/CTA banner)
- `components/navigation/` — Tabs, Menu (vertical/horizontal list menu), UserAvatar (initials avatar + account dropdown), NavSearch (⌘K navbar search), BadgeFilter (pill single-select filter row), StackedList (record rows with badges), PageSidebar (responsive primary app nav), StepProgress (chevron process stepper), Breadcrumbs, Pagination, DropdownMenu, NotificationBell, Navbar (sidebar-collapse toggle + search + notification bell + avatar)
- `components/data/` — SearchField, FilterOptions, FilterDropdown, DataTable, EmptyState, FloatingActionBar
- `components/patterns/` — StatCallout/StatStrip, DilemmaCard, DataFlowDiagram, ComparisonTable, PersonaTabs, Conversation/ConversationScrollButton/ConversationEmptyState, FindingsSummary, Message/MessageAvatar/M, AuditTrailCardessageAvatar/MessageContent (MessageActions is an internal helper behind ResponseActions, not exported standalone), ResponseActions (feedback/copy/retry action row), AddToContact (response action: search-or-create contact modal, then attach), ContactSearch (contact search field with badged results), PromptInput, PromptSession, TaskCard/TaskGrid/ToolSelector, Suggestions, Sources, InlineCitation (clickable in-text source marker; popover with favicon/title/quoted excerpt per source), Reasoning, FloatingAskAI (floating launcher that expands into a chat panel), ClarifyingQuestions (structured multiple-choice intent check before running a task), MasterDetail (list + detail two-pane layout with sorting and selection), Note (body/snippet + author/role + timestamp card), NoteInput (composer with @mention autocomplete and a live character counter), NoteDrawer (paginated most-recent-first notes list in a Drawer, with NoteInput pinned at the bottom), NotesCard (inline Card version of the same pattern — header with View All link, recent notes, NoteInput pinned at the bottom), Timeline/TimelineActivity (icon + category + description + user + timestamp activity feed row), AuditTrailDrawer (per-record change history in a Drawer — user and date-range filters, over a Timeline of edits) — the brand-specific structural sections called out in the brief, atomized to follow Vercel AI Elements conventions
- `thumbnail.html` — homepage tile
- `SKILL.md` — portable skill file for use outside this environment
