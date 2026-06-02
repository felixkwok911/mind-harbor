# Architecture Notes

Mind Harbor is intentionally local-first.

## Current shape

- state lives in `localStorage`
- the UI is rendered by a single TypeScript entry point
- notes are plain objects with `title`, `body`, `tags`, `kind`, and timestamps
- activities are a short audit trail of edits and captures
- tasks are extracted from markdown-style checklist lines and `todo:` lines
- links are extracted from `[[Note title]]` references
- backlinks are computed at render time from note bodies
- the app has no server or account system

## Data model

The current workspace state contains:

- `notes`: note records with body text, tags, type, timestamps, and local source metadata
- `selectedId`: active note in the detail panel
- `activeView`: current high-level filter
- `activeTag`: optional tag filter
- `query`: search input
- `activity`: recent capture, edit, pin, archive, and delete events

## Local-first boundary

The first version stores data in browser `localStorage`. That keeps the app easy to run and inspect, but it also means data is browser-profile local. Future file-backed storage should make export, backup, and sync choices explicit instead of hiding them behind a remote account.

## Planned next steps

- move the workspace data into a file-backed store
- add markdown import and export
- let notes reference attachments and external sources
- add a graph view for backlinks and related notes
- add fixture-based tests for extraction and filtering logic
