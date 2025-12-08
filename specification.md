# Technical spec: Google Keep markdown extractor

## 1. Project overview

**Goal:** Create a Chrome Extension for personal use that scrapes specific notes from keep.google.com and converts them
into a single Markdown text block copied to the system clipboard.

**Core Logic:**

1. User opens Google Keep.
2. User clicks the Extension icon.
3. Extension identifies all notes visible on the screen that have the "Blue" background color (#284255).
4. Extension parses the HTML content of these notes (Title, Body, Dates).
5. Extension converts the content to Markdown.
6. Extension copies the result to the Clipboard.

## 2. Tech stack & tooling

**Reasoning:** We are using a modern, zero-config build stack to ensure type safety and fast development loops.

- **Language:** TypeScript
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Extension Plugin:** [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin) (Handles HMR and manifest generation
  automatically).
- **Testing:** [Vitest](https://vitest.dev/) + [JSDOM](https://github.com/jsdom/jsdom) (For testing parsing logic
  without needing to run the browser).
- **Libraries:**
    - [turndown](https://github.com/mixmark-io/turndown): For reliable HTML-to-Markdown conversion.

## 3. Architecture

The extension consists of two main parts:

1. **Popup (popup.html / popup.ts):** A simple UI with a button "Export Blue Notes". When clicked, it sends a message to
   the active tab.
2. **Content Script (content.ts):** Injected into keep.google.com. It listens for the message, performs the DOM
   traversal, parsing, and clipboard action.

## 4. Key technical challenges & solutions

### A. Selector strategy (the "Obfuscation" problem)

Google Keep uses dynamic class names (e.g., IZ65Hb-n0tgWb) that change frequently.

- **Constraint:** Do **not** rely on specific class names (like .IZ65Hb...) unless absolutely necessary.
- **Solution:** Use semantic selectors, ARIA attributes, and structure.
    - _Note Container:_ Select elements with role="button" or tabindex="0" that appear to be note wrappers.
    - _Title:_ Look for role="textbox" inside the note.
    - _Metadata:_ Look for data-tooltip-text or aria-label.

### B. Identifying blue notes

The background color is applied via CSS classes that we cannot predict.

- **Solution:** Use window.getComputedStyle(element).backgroundColor.
- **Target:** The specific HEX is #284255.
- **Important:** Browsers return computed colors in RGB. You must check for rgb(40, 66, 85).
- **Note:** You may need to check the note container **or** its immediate child to find which one actually holds the
  background color.

### C. Date parsing (the "Missing Year" problem)

Google Keep displays dates like "Nov 20" or "Edited 13:00". It omits the year if it is the current year.

- **Requirement:** Output format must be ISO (YYYY-MM-DD).
- **Logic:**
    - If the text contains a year (e.g., "Nov 20, 2023"), parse normally.
    - If the text is "Nov 20" (no year):
        - Assume currentYear.
        - If ParsedDate > Today (e.g., it's Jan 2025 and we parse "Nov 20"), assume it implies the _previous_ year
          (currentYear - 1).

### D. HTML to markdown

- **Constraint:** Do not write Regex to parse HTML links and bold text.
- **Solution:** Use turndown.
- **Config:** Configure Turndown to preserve newlines if Google Keep uses non-standard block elements.

## 5. Data structures

**Input (HTML Structure hint, real data is obfuscated):**

```html
<div role="button" ...>
    <div role="textbox">My Title</div>
    <div>
        <a href="...">Link</a>
        <div>Some text</div>
    </div>
    <div data-tooltip-text="Created Nov 20">Edited Nov 20</div>
</div>
```

Actual input is in `data/example.html` and the accompanying `data/example.css`.

**Output (TypeScript Interface):**

```typescript
interface KeepNote {
    title: string // Defaults to "Untitled" if empty
    body: string // Markdown string
    createdDate: string // YYYY-MM-DD
    editedDate: string // YYYY-MM-DD
}
```

**Final Clipboard Output Format:**

```markdown
## Title of Note 1

[Link](http://...) Body text here...

{metadata: created: "2025-11-20", edited: "2025-11-20"}

---

## Title of Note 2

...
```

## 6. Development & testing workflow

We will use a **Fixture-based TDD (Test Driven Development)** approach. This is faster than reloading the extension
constantly.

1. **Capture Fixtures:**
    - Open Google Keep.
    - Inspect Element on a blue note.
    - Copy the outerHTML of the note container.
    - Save this as src/fixtures/blue-note.html.
    - Do the same for a non-blue note (white-note.html).
2. **Write Unit Tests (parser.test.ts):**
    - Use fs to read the HTML files.
    - Use JSDOM to turn string HTML into a DOM object.
    - Pass the DOM element to your parseNote(element) function.
    - Assert that the JSON output matches expectations.
3. **Browser Testing:**
    - Only after unit tests pass, load the extension in Chrome to test the "Selection" and "Clipboard" logic.

## 7. Step-by-step implementation plan (milestones)

### Phase 1: setup

- [x] Initialize project (npm init vite@latest -> Select React or Vanilla -> TypeScript). _Note: CRXJS works best with
      the Vite React template, even if we don't use React, but a plain TS config is fine too._
- [x] Install dependencies: npm i -D @crxjs/vite-plugin vitest jsdom and npm i turndown.
- [x] Configure vite.config.ts with CRXJS.
- [x] Create manifest.json (Manifest V3, permissions: activeTab, scripting).

### Phase 2: The parser (pure logic)

- [x] Create src/utils/date-parser.ts. Implement the "missing year" logic. Write a test for it.
- [x] Create src/utils/note-parser.ts.
- [x] **Task:** Implement extractNoteData(element: HTMLElement): KeepNote.
- [x] **Test:** Load the `data/example.html` (that references `data/example.css`) fixture in Vitest/JSDOM and verify the
      title, body (markdown), and dates are extracted correctly.

### Phase 3: The filter (DOM interaction)

- [x] Create content.ts.
- [x] Implement findBlueNotes():
    - document.querySelectorAll('div[role="button"]') (or similar broad selector).
    - Loop through results.
    - Check window.getComputedStyle(el).backgroundColor === 'rgb(40, 66, 85)'.
- [x] console.log the number of found notes to verify it works on the real site.

### Phase 4: Integration

- [ ] Wire up popup.html button to send a message scrape_notes to the active tab.
- [ ] In content.ts, listen for the message.
- [ ] On signal: Find notes -> Parse notes -> Join with --- -> navigator.clipboard.writeText(...).
- [ ] Alert the user: alert(notes.length + " notes copied!").

## 8. Important guardrails for junior dev

1. **No Network Requests:** Do not try to fetch() data. We only scrape what is currently DOM-rendered.
2. **Lazy Loading:** If the user hasn't scrolled down, those notes don't exist in the DOM. This is expected behavior. We
   do not need to implement auto-scrolling.
3. **Safety:** If a note structure is unexpected (e.g., missing title), fail gracefully (e.g., return "Untitled") rather
   than crashing the script.
