# Architecture Notes

Mind Harbor is intentionally local-first.

Current shape:

- state lives in `localStorage`
- the UI is rendered by a single TypeScript entry point
- notes are plain objects with `title`, `body`, `tags`, `kind`, and timestamps
- activities are a short audit trail of edits and captures

Planned next steps:

- move the workspace data into a file-backed store
- add markdown import and export
- let notes reference attachments and external sources
- add a graph view for backlinks and related notes
