# Google Keep to Markdown extractor

A lightweight Chrome extension that scrapes specific Google Keep notes and converts them into a clean Markdown block
copied to your clipboard.

## Overview

**Problem:** Google Keep has no public API, making it difficult to export data programmatically.

**Solution:** This extension! ✨ It runs in the browser and scrapes the DOM.

It is designed for a specific workflow: The "Blue Note" export.

It filters the visible notes for a specific background color (blue), parses their content (including dates and links),
and formats them into a single Markdown text ready for pasting into other tools like Obsidian or Notion.

**Design constraints:**

- **Zero network activity:** It does not fetch data or send data anywhere. It only reads what is currently rendered on
  the screen.
- **DOM-based scraping:** It relies on window.getComputedStyle and semantic HTML structure (role="textbox") rather than
  fragile, obfuscated class names.

## Installation (local)

Since this is for personal use, it is not hosted on the Chrome Web Store. You must install it in "Developer Mode."

1. `git clone git@github.com:vdavid/google-keep-extractor.git` to clone the repo
2. `cd google-keep-extractor`
3. `pnpm install` to install dependencies
4. `pnpm run build` to build the extension
5. Load into Chrome:
    - Open Chrome and go to [chrome://extensions](chrome://extensions).
    - Toggle **Developer mode** in the top right.
    - Click **Load unpacked** (top left).
    - Select the `google-keep-extractor/dist` folder

## Usage

1. Go to [keep.google.com](https://keep.google.com).
2. Color the notes you want to export "Storm" blue.
3. Scroll down until all your "Blue" notes are visible. This loads them into the browser.
4. Click the extension icon in the toolbar.
5. Click **"Scrape blue notes"**.
6. Accept the browser permission if asked (Clipboard write).
7. The result is now in your clipboard!

**Output Format:**

```markdown
## My note title (or "Untitled" if none)

[Link to video](https://youtu.be/...) Some body text here.

{metadata: created: "2025-11-20", edited: "2025-11-20"}

---

## Next note title

...
```

## Tech stack

This project uses **TypeScript** for type safety and **Vite** for a modern, instant build process.

- **Build tool:** [Vite](https://vitejs.dev/) + [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin) (for Hot Module
  Replacement in extensions).
- **HTML to Markdown:** [Turndown](https://github.com/mixmark-io/turndown) (handles links, bolding, and list
  sanitization).
- **Testing:** [Vitest](https://vitest.dev/) + **JSDOM** (for testing the parser logic against HTML fixtures without a
  browser).

## Development

- `pnpm run dev`: Runs the build in watch mode. Changes reload the extension automatically.
- `pnpm test`: Runs the unit tests against captured HTML fixtures.

Happy scraping!
