# Telegram Message Builder - Design Guidelines

## Design Approach
**Framework:** Material Design-inspired with Telegram design language influence
**Rationale:** Developer productivity tool requiring clear information hierarchy, efficient form interactions, and familiar patterns for technical users.

## Layout System

**Application Structure:**
- Two-column split layout (60/40 ratio)
- Left panel: Message editor and controls (max-w-2xl)
- Right panel: Fixed sticky preview panel
- Responsive: Stack vertically on mobile (editor first, preview below)

**Spacing System:**
Use Tailwind units: 2, 3, 4, 6, 8, 12
- Component padding: p-6
- Section gaps: gap-6
- Form element spacing: space-y-4
- Tight spacing for related items: gap-2

## Typography

**Font Family:**
- Primary: 'Inter' from Google Fonts (400, 500, 600)
- Monospace: 'JetBrains Mono' for code output (400, 500)

**Hierarchy:**
- App title: text-2xl font-semibold
- Section headers: text-lg font-medium
- Labels: text-sm font-medium
- Body/inputs: text-base
- Helper text: text-sm
- Code: text-sm font-mono

## Component Library

### Editor Panel (Left Side)

**Message Text Editor:**
- Large textarea (min-h-48)
- Rounded corners (rounded-lg)
- Clear focus states with ring
- Character count indicator below

**Format Mode Selector:**
- Radio button group inline
- Options: "HTML" | "MarkdownV2"
- Compact horizontal layout with gap-4

**Media Section:**
- Collapsible card (can use details/summary or expandable div)
- URL input with paste icon
- Image preview thumbnail (max-h-32) when URL provided
- Loading state for image validation

**Inline Keyboard Builder:**
- Card container with header "Inline Keyboard"
- Dynamic row system:
  - Each row: flex container with gap-2
  - Buttons rendered as small chips/pills showing text
  - "+" button at end of each row (w-8 h-8 rounded)
  - Click button to edit (modal dialog)
- Row controls below:
  - "Add Row" (primary button)
  - "Remove Last Row" (secondary button)
  - Compact horizontal layout

**Button Edit Modal:**
- Centered modal (max-w-md)
- Form fields:
  - Button text input
  - Type selector (radio): "Callback Data" | "URL"
  - Conditional field based on type
- Action buttons: "Cancel" | "Save" (right-aligned)

**Library Selector:**
- Dropdown at bottom of editor
- Options: "aiogram 3.x" | "pyTelegramBotAPI"

**Generate Code Button:**
- Full-width primary button (w-full)
- Prominent placement at bottom
- Icon: code symbol

### Preview Panel (Right Side)

**Container:**
- Sticky positioning (sticky top-4)
- Card with subtle shadow
- Header: "Preview" text-sm font-medium

**Message Preview:**
- Telegram-style message bubble
- Rounded corners (rounded-2xl on one side)
- Max width constraint (max-w-sm)
- Image display (rounded-t-xl if present)
- Text with proper formatting rendering
- Inline keyboard below with gap-1 between rows
- Keyboard buttons: rounded-md, text-sm, padding px-4 py-2

### Code Output Modal

**Full-screen overlay modal:**
- Large dialog (max-w-4xl, max-h-screen)
- Header with library name
- Code editor area:
  - Monospace font
  - Syntax-style background
  - Read-only textarea (h-96)
  - Scroll on overflow
- Footer actions:
  - "Copy to Clipboard" (primary)
  - "Close" (secondary)

## Interaction Patterns

**Form Inputs:**
- Consistent border radius (rounded-md)
- Clear focus rings (ring-2)
- Proper label placement (above input)
- Inline validation feedback

**Buttons:**
- Primary: Solid fill, medium rounded
- Secondary: Outline style
- Icon buttons: Square (w-10 h-10), centered icon
- Disabled states: reduced opacity

**Dynamic Lists:**
- Smooth transitions when adding/removing rows
- Clear visual feedback on hover
- Delete buttons with icon-only style

## Accessibility

- All form inputs with associated labels
- Keyboard navigation support throughout
- Focus visible indicators on all interactive elements
- ARIA labels for icon-only buttons
- Modal focus trapping
- Proper heading hierarchy (h1 → h2 → h3)

## Icons
**Library:** Heroicons (via CDN)
- Plus/Add: plus-circle
- Remove/Delete: x-circle, trash
- Code: code-bracket
- Copy: clipboard-document
- Image: photo
- Link: link

## Images
No hero images required. This is a functional application interface. Small Telegram logo icon in header optional.