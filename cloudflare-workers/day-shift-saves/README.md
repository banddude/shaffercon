# Day Shift LA saves

This Worker runs in the same Cloudflare account as Shaffer’s contact form. Its only data binding is a dedicated D1 database. The static game on GitHub Pages calls `https://shaffercon-day-shift-saves.mikejshaffer.workers.dev/api/save` when a player chooses an online operation. Gameplay, local autosave and file transfer work without it.

## Deploy

From this directory with an authenticated Wrangler CLI in the Shaffer account, run the following. The tests use an in-memory database and need Node 22.13 or newer. GitHub Pages deployment does not publish Workers.

```sh
node test.mjs
wrangler deploy --dry-run
wrangler d1 execute shaffercon-day-shift-saves --remote --file=schema.sql
wrangler deploy
```

The existing database ID in wrangler.toml is a resource identifier. Do not put API credentials here. The schema bootstrap only creates missing tables. Keep the binding and database ID when updating the Worker.

## Behavior

- A randomly generated private code grants access to a single snapshot. The browser sends it only in a POST body. The database key uses a SHA-256 digest. Never print codes, snapshots or incoming request bodies to logs.
- Writes and deletes require the current revision. A 409 leaves the current copy intact. A player can preview the online save before loading it.
- No player email or marketing consent is required. Newsletter requests use the separate contact form service.
- Verify a deployment with a new synthetic save. Load it on a second device, update it, check that a stale update fails, then delete only the test save and check for a 404. Never expose a list of codes or use a player’s save for testing.
