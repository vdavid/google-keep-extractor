# Technical details

## Architecture

The extension consists of two parts:

1. **Popup** (popup.html / popup.ts): A simple button that sends a scrape message to the active tab, then writes the
   returned Markdown to the clipboard with `navigator.clipboard.writeText` (needs the `clipboardWrite` permission).
2. **Content script** (content.ts): Injected into keep.google.com. It listens for the message, performs DOM traversal
   and parsing, and returns the Markdown. It must not copy by itself: the Keep page has no focus or user gesture while
   the popup is open, so Chrome silently refuses `execCommand('copy')` there.

## Tech stack

- **Language:** TypeScript
- **Build tool:** [Vite](https://vitejs.dev/) + [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin) (handles Hot Module
  Replacement and manifest generation automatically)
- **HTML to Markdown:** [Turndown](https://github.com/mixmark-io/turndown)
- **Testing:** [Vitest](https://vitest.dev/) + [JSDOM](https://github.com/jsdom/jsdom)

## Core logic

1. User opens Google Keep and clicks the extension icon.
2. Extension identifies all notes, optionally filtered by color
3. Extension parses the HTML content (title, body, dates).
4. Extension converts to Markdown and copies to clipboard.

## Technical challenges

### Selector strategy

Google Keep uses dynamic class names. We rely on semantic selectors instead:

- **Note Container:** Elements with `role="button"` that appear to be note wrappers.
- **Title:** `role="textbox"` inside the note.
- **Metadata:** `data-tooltip-text` or `aria-label`.

### Date parsing

Google Keep omits the year for current-year dates (e.g., "Nov 20" instead of "Nov 20, 2025").

Logic:

- If there is only a time like 9:05 AM, assume today. "Yesterday 10:05 AM" similarly.
- If the text contains a year, parse normally.
- If no year and the parsed date is in the future, assume the previous year.
- Output as ISO format: YYYY-MM-DD.

## Data structures

**Clipboard Output:**

```markdown
## Note title

[Link](http://...) Body text here...

{metadata: created: "2025-11-20", edited: "2025-11-20"}

---

## Next note title

...
```

## Important guardrails

1. **No Network Requests:** Only scrape what is currently DOM-rendered.
2. **Lazy Loading:** Notes not scrolled into view don't exist in the DOM. This is expected.
3. **Graceful Failures:** If a note structure is unexpected, fail gracefully (e.g., return "Untitled").
