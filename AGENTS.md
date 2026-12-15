# Project overview

This project is "Google Keep to Markdown extractor", a lightweight Chrome extension that scrapes specific Google Keep
notes and converts them into a clean Markdown block copied to the clipboard.

## Tech stack

This project uses **TypeScript** for type safety and **Vite** for a modern, instant build process.

- **Build tool:** [Vite](https://vitejs.dev/) + [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin) (for Hot Module
  Replacement in extensions).
- **HTML to Markdown:** [Turndown](https://github.com/mixmark-io/turndown) (handles links, bolding, and list
  sanitization).
- **Testing:** [Vitest](https://vitest.dev/) + **JSDOM** (for testing the parser logic against HTML fixtures without a
  browser).
- **Tooling:** Node and pnpm are pinned in `.mise.toml`. TypeScript stays on `~6.0` until `typescript-eslint` supports
  TypeScript 7. Import ordering uses `eslint-plugin-import-x` (the maintained fork; the original doesn't support ESLint
  10).

## Dev process

Always follow this process when developing in this project:

1. Before developing a feature, plan, know exactly what you want to achieve, and have a task list.
2. Do the changes in small iterations. Adhere to the [style guide](docs/style-guide.md).
3. Use `pnpm format`, `pnpm lint`, and `pnpm test` to check that everything is up to standards.
4. Add tests for new code. Think about unit and integration tests.
5. If you added new patterns, external deps, or made architectural changes, update the related docs. Even consider
   updating `AGENTS.md` (incl. this very process) to keep the next agent's work streamlined.
6. Before you call it done, reflect on the diff of your changes and make sure all changes are actually needed. Revert
   unneeded changes. Simplify.
7. Suggest a commit message, in the format seen in the [style guide](docs/style-guide.md).

Always keep the dev process and style guide in mind.

## Style guide highlights

- **Commits**: First line max 50 chars. Blank line. Detailed description, usually as concise bullets.
- **Writing**: Friendly, active voice, and ALWAYS sentence case titles and labels!
- **Complexity**: Max cyclomatic complexity of 15 per function.
- **No classes**: Use modules and functional components only.
- **Strict types**: `no-explicit-any` is enforced.
- **Imports**: Organized by groups (builtin, external, internal, parent, sibling, index).
- **Formatting**: Prettier is the authority.

## Documentation

- **[README.md](README.md)** — Project overview, installation, usage.
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — Development setup and workflow.
- **[docs/tech-details.md](docs/tech-details.md)** — Architecture, technical challenges, data structures.
- **[docs/style-guide.md](docs/style-guide.md)** — Code and writing style conventions.
