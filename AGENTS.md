# Project overview

This project is "Google Keep to Markdown extractor",a lightweight Chrome extension that scrapes
specific Google Keep notes and converts them into a clean Markdown block copied to the clipboard.

## Tech stack

This project uses **TypeScript** for type safety and **Vite** for a modern, instant build process.

- **Build tool:** [Vite](https://vitejs.dev/) + [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin)
  (for Hot Module Replacement in extensions).
- **HTML to Markdown:** [Turndown](https://github.com/mixmark-io/turndown) (handles links, bolding,
  and list sanitization).
- **Testing:** [Vitest](https://vitest.dev/) + **JSDOM** (for testing the parser logic against HTML
  fixtures without a browser).

## Dev process

Always follow this process when developing in this project:

1. Before developing a feature, make sure to do the planning and know exactly what you want to
   achieve and have a task list.
2. Before touching code of a specific domain, read the related docs within `/docs` or similar. List
   folders if you need to. Example: `docs/backend/auth.md` for auth logic,
   `backend/migrations/*.sql` for DB schema.
3. Do the changes, in small iterations. Adhere to the [style guide](docs/style-guide.md)!
4. Use `pnpm format` and `pnpm lint` to ensure that everything is still working.
    - Or use a subset, for example, if you only touch the front end.
    - Even fix gocyclo's cyclomatic complexity warnings! I know it's a pain, but it's helpful to
      keep Go funcs simple.
5. Make sure to add tests for the new code. Think about unit tests, integration tests, and
   end-to-end tests.
6. Check if you added new patterns, external dependencies, or architectural changes. Update all
   related docs.
7. Also consider updating `AGENTS.md` (incl. this very process) to keep the next agent's work
   streamlined.
8. Before you call it done, see the diff of your changes (`git diff`) and make sure all changes are
   actually needed. Revert unneeded changes.
9. Rerun `pnpm format` and `pnpm lint` to make sure everything is still up to standards.
10. Suggest a commit message, in the format seen in the style guide.

Always keep the dev process and style guide in mind.

## Style guide highlights

- **Commits**: First line max 50 chars. Blank line. Detailed description, usually as concise
  bullets.
- **Writing**: Friendly, active voice, and ALWAYS sentence case titles and labels!
- **Complexity**: Max cyclomatic complexity of 15 per function.
- **No classes**: Use modules and functional components only.
- **Strict types**: `no-explicit-any` is enforced.
- **Imports**: Organized by groups (builtin, external, internal, parent, sibling, index).
- **Formatting**: Prettier is the authority.
