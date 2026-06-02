# Contributing

Thanks for looking at Mind Harbor. The project is early, but it already has a clear direction: a local-first workspace for notes, tasks, links, and related ideas.

## Local setup

```bash
npm install
npm run build
npm run dev
```

## Useful contributions

- markdown import and export
- file-backed vault storage
- clearer backlink and related-note views
- note templates for common workflows
- accessibility improvements
- fixture-based tests for task extraction, link extraction, filtering, and persistence
- documentation for local-first workflows

## Contribution guidelines

- Preserve the local-first default.
- Avoid adding required accounts, servers, or network calls.
- Keep data ownership and export paths visible to users.
- Prefer small product improvements that make the workspace easier to use repeatedly.
- Include screenshots or short notes for visible UI changes.
- Run `npm run build` before opening a pull request.

## Opening issues

Helpful issues include:

- what workflow you were trying to complete
- what felt missing or confusing
- the browser and operating system
- steps to reproduce, for bugs
- screenshots for layout or interaction issues
