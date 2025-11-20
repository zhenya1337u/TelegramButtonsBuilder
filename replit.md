# Telegram Message Builder

A beautiful web-based visual editor for creating Telegram bot messages with inline keyboards and Python code generation.

## Overview

This application allows developers to:
- Visually build Telegram bot messages with rich formatting (HTML and MarkdownV2)
- Add images/GIFs via URL
- Create complex inline keyboards with multiple rows and buttons
- Preview messages in real-time with Telegram-style rendering
- Generate ready-to-use Python code for aiogram 3.x or pyTelegramBotAPI libraries
- Copy generated code to clipboard with one click

## Project Architecture

### Frontend (React + TypeScript)
- **Pages:**
  - `home.tsx` - Main application page with two-column layout
  
- **Components:**
  - `MessageEditor.tsx` - Left panel with text editor, format selector, media input, keyboard builder
  - `TelegramPreview.tsx` - Right panel showing real-time Telegram-style message preview
  - `KeyboardBuilder.tsx` - Interactive inline keyboard builder with drag-and-drop rows
  - `ButtonEditDialog.tsx` - Modal dialog for configuring button text, type (callback/URL), and value
  - `CodeGeneratorDialog.tsx` - Modal showing generated Python code with copy functionality
  
- **Utilities:**
  - `lib/formatters.ts` - Converts MarkdownV2 and HTML formatting to preview HTML
  - `lib/codeGenerator.ts` - Generates Python code for both aiogram and pyTelegramBotAPI

### Design System
- **Colors:** Telegram blue theme (primary: hsl(213 94% 48%))
- **Typography:** 
  - Body: Inter font family
  - Code: JetBrains Mono font family
- **Components:** Shadcn UI with custom Telegram-inspired styling
- **Layout:** Two-column 60/40 split (editor/preview) on desktop, stacked on mobile

### Data Models
All TypeScript interfaces defined in `shared/schema.ts`:
- `MessageConfig` - Complete message configuration
- `InlineButton` - Single keyboard button (text, type, value)
- `KeyboardRow` - Row of buttons in the keyboard
- `ParseMode` - HTML or MarkdownV2
- `CodeLibrary` - aiogram 3.x or pyTelegramBotAPI

### State Management
- React useState for local component state
- No backend persistence needed - all client-side
- Real-time preview updates on every change

## Features Implemented

### ✅ Message Editor
- Large textarea with character counter (4096 max)
- Parse mode selector (HTML / MarkdownV2) with format hints
- Real-time input validation

### ✅ Media Support
- URL input for images and GIFs
- Image preview in Telegram-style bubble
- Error handling for invalid URLs

### ✅ Inline Keyboard Builder
- Add/remove rows dynamically
- Add buttons to any row
- Click button chips to edit configuration
- Visual feedback on hover
- Delete buttons individually

### ✅ Button Configuration
- Modal dialog for each button
- Text input with validation
- Type selector: Callback Data or URL
- Value input with type-specific validation (64 bytes for callback)

### ✅ Live Preview
- Telegram-style dark theme message bubble
- Proper text formatting rendering
- Image display with fallback
- Interactive button layout matching Telegram
- Timestamp and read receipt indicators

### ✅ Code Generation
- Support for aiogram 3.x (async/await style)
- Support for pyTelegramBotAPI (sync style)
- Proper escaping and formatting
- Handles text-only, photo-only, and combined messages
- Inline keyboard serialization
- Copy to clipboard functionality

## Technology Stack

- **Frontend Framework:** React 18 with TypeScript
- **Styling:** Tailwind CSS + Shadcn UI components
- **Routing:** Wouter (lightweight React router)
- **State Management:** React useState hooks
- **Build Tool:** Vite
- **Backend:** Express (minimal, no API endpoints needed)
- **Deployment:** Replit Deployments ready

## Development Guidelines

### Running Locally
```bash
npm run dev
```
Starts both Express backend and Vite frontend on the same port.

### Testing Approach
- All interactive elements have `data-testid` attributes
- E2E tests can validate the full user journey
- Preview rendering can be tested with various text formats

### Future Enhancements (Not in MVP)
- Local file upload for images
- Save/load message templates
- Export keyboard layouts as JSON
- Additional Telegram features (polls, location, contact)
- Syntax highlighting in code preview
- Dark/light mode toggle for editor UI

## User Journey

1. User enters message text in the editor
2. Selects HTML or MarkdownV2 format mode
3. (Optional) Adds image URL
4. Builds inline keyboard:
   - Adds rows
   - Adds buttons to rows
   - Configures each button (text, type, value)
5. Previews message in real-time on the right panel
6. Selects Python library (aiogram or pyTelegramBotAPI)
7. Clicks "Generate Code"
8. Reviews generated code in modal
9. Copies code to clipboard
10. Uses code in their Telegram bot project

## Accessibility

- Proper ARIA labels on all interactive elements
- Keyboard navigation support
- Focus indicators visible
- Semantic HTML structure
- Responsive design for all screen sizes

## Recent Changes

- **2025-11-20:** Initial MVP implementation with all core features
- Configured Telegram blue theme and Inter/JetBrains Mono fonts
- Implemented complete frontend with editor, preview, and code generation
- Added proper TypeScript types and Zod schemas
