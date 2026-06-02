# Security Policy

Mind Harbor is currently a browser-local application. It stores workspace data in `localStorage` and does not require a server, account, or network sync by default.

## Reporting a vulnerability

If you find a security issue, please open a GitHub issue with a minimal description and mark it clearly as security-sensitive. Avoid posting secrets, private notes, or exploit details in public issues.

Useful reports include:

- the browser and operating system
- steps to reproduce
- whether private note content could be exposed
- whether unexpected network access occurred
- whether stored workspace data was corrupted or lost

## Security goals

- Keep the default workflow local-first.
- Avoid required accounts, sync, or telemetry.
- Make future import, export, attachment, AI, or networked features explicit.
- Avoid storing secrets in sample data or documentation.
- Preserve clear user control over where workspace data lives.
