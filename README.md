# Mind Harbor

Mind Harbor is a local-first second brain for notes, tasks, and linked ideas.

It starts as a rich single-page workspace that feels useful on day one instead of opening as a blank shell. The app ships with sample content, lets you capture and edit notes, and stores workspace data in the browser with `localStorage`.

![Mind Harbor workspace screenshot](docs/screenshots/mind-harbor-desktop.png)

The Chinese version lives in [README-zh.md](./README-zh.md).

## What it includes

- quick capture into an inbox
- searchable note cards
- tags, filters, archived notes, and pinned notes
- task extraction from note bodies
- backlinks and linked notes
- lightweight activity tracking
- editable note metadata and note type classification
- a sample vault for import/export design work

## Why it exists

Most personal knowledge tools are either too empty at the start or too heavy before the workflow has earned it. Mind Harbor explores a smaller local-first workspace for people who want notes, tasks, source links, and project ideas in one place without committing to a remote service first.

The current version is intentionally simple:

- no account system
- no server
- no default network sync
- no external AI calls
- browser-local persistence only

## Use cases

- quick capture for loose ideas
- project notes with open tasks
- review notes that link back to related material
- lightweight daily or weekly review
- local-first experiments before a file-backed vault

## Run it

```bash
npm install
npm run dev
```

## Build it

```bash
npm run build
```

## Documentation

- [Architecture notes](docs/architecture.md)
- [Product use cases](docs/product-use-cases.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Sample vault](examples/sample-vault.json)

## Project status

Mind Harbor is an early open source application prototype. The current version focuses on a usable local-first workspace and a clear product direction. Future work will move toward markdown import/export, a file-backed vault, richer backlinks, attachments, and optional AI-assisted organization while preserving local control as the default.

## What is next

- markdown import and export
- richer backlink graph view
- attachment support for screenshots and PDFs
- smarter task extraction
- note templates for meetings, ideas, and project plans
- filtered views for daily review and project status
