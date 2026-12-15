# Contributing

Thanks for helping out! Here's how to contribute.

## Development setup

1. `mise install` to get the pinned Node and pnpm versions (see `.mise.toml`).
2. `pnpm install` to install dependencies. `pnpm-workspace.yaml` holds the supply-chain guardrails: a 3-day minimum
   release age and a trust policy. Vet a flagged package on npmjs.com before adding it to `trustPolicyExclude`.
3. `pnpm dev` to run the build in watch mode. The extension reloads automatically. The dev server runs on
   `127.0.0.1:21847`.
4. Load into Chrome:
    - Open [chrome://extensions](chrome://extensions).
    - Toggle **Developer mode** in the top right.
    - Click **Load unpacked** (top left).
    - Select the `dist` folder.

## Development process

1. Plan the feature first. Know exactly what you want to achieve.
2. Make changes in small iterations. Adhere to the [style guide](docs/style-guide.md).
3. Run quality checks:
    - `pnpm format` — format code.
    - `pnpm lint` — check for issues.
    - `pnpm test` — run unit tests.
4. Add tests for new code.
5. Update docs if you added new patterns, dependencies, or made architectural changes.
6. Review your diff. Remove unneeded changes. Keep things simple.

## Testing

We use a fixture-based approach for faster development:

1. **Capture fixtures:** Inspect a note on keep.google.com. Copy its outerHTML and save it to `src/fixtures/` as an HTML
   file.
2. **Write unit tests:** Load the HTML fixture in Vitest with JSDOM and test your parser logic. See `src/**/*.test.ts`
   for examples.
3. **Browser testing:** Only after unit tests pass, reload the extension in Chrome to test the full flow.

## Commit messages

First line: max 50 characters. Examples: "Add new feature X", "Fix Save button size on Settings page"

Then a blank line and a concise description if needed.

## Style guide

See [style-guide.md](docs/style-guide.md) for writing, code, and formatting conventions.
