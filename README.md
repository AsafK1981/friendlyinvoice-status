# friendlyinvoice-status

Public status page for https://friendlyinvoice.co.il, hosted on GitHub Pages so it stays up when the site is down.

- `check.yml` probes the public health endpoint every 20 minutes and rewrites `status.json`.
- During an incident, edit `incident.json` (works from the GitHub phone app): set `active` to `true`, fill `title`, `text` and `updatedAt` (ISO time). `level` is `outage` or `notice`. The page shows it instead of the automatic result. Set `active` back to `false` when it ends.
- This repo is public. Never put customer data, internal details or secrets here.
