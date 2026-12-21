# luaja.com

luaja.com, the language course site (German, English, Japanese, TOEFL and IELTS). Master AXTO Final Gabungan v2,
Phase 1.1: moved from the ulyah.com repository (`luaja/`) as it was, and deployed from THIS repository to THIS
repository's own Cloudflare account (its `CF_LUAJA_*` secrets only). Storage: R2 only (`luaja-data`, `luaja-media`,
`luaja-backups`); KV only for rate limits.

| Path | What |
|---|---|
| `luaja/` | the Worker and site (unchanged from ulyah.com, except `workers_dev = false`: this account has no workers.dev subdomain) |
| `adsense-stack.json` | AdSense accounts, copied from ulyah.com |
| `scripts/lepas-domain-lain.sh` | frees luaja.com from another Worker before attaching it, copied from ulyah.com |
| `.github/workflows/deploy.yml` | typecheck, tests, buckets, deploy, domain, smoke test |
| `.github/workflows/audit.yml` | read-only audit of this repository's Cloudflare account |

The old Worker and its data in the old account stay as they are until the new site and the copied data are verified.
