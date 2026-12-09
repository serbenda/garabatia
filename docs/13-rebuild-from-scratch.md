# 13. Rebuild from scratch

A checklist to recreate everything in new accounts, by hand, in about two hours. Tick each line. Details for
each step are in the chapter in brackets.

## 13.1 Before you start

- [ ] A GitHub account, a Cloudflare account, a registrar account (Porkbun), a mailbox for `hola@`.
- [ ] Two-factor authentication on all of them.
- [ ] On your computer: `git`, Python 3.12, Node 22 ([4](04-local-development.md)).

## 13.2 Code

- [ ] Create repositories `garabatia` and `garabatos` (public) and push the code; create branch `development`.
- [ ] Settings › Pages › Source: **GitHub Actions** (in `garabatia`). In `garabatos` Pages is off.
- [ ] Settings › Actions › General: allow Actions; workflow permissions *read and write*.
- [ ] Protect `main` (pull request required, CI must pass).
- [ ] Locally: `make test`, `make build`, `make check`, `make serve` → all good.

## 13.3 Domain and DNS ([6](06-domain-dns-https.md))

- [ ] Buy the domain; turn on auto-renew, lock and WHOIS privacy.
- [ ] Cloudflare › Add a site › free plan; note the two nameservers.
- [ ] Registrar › nameservers → the Cloudflare pair; wait until Cloudflare says *Active*.
- [ ] DNS (all **DNS only**): four A records to `185.199.108–111.153`, four AAAA to `2606:50c0:8000–8003::153`,
      `www` CNAME `serbenda.github.io`.
- [ ] SSL/TLS: Full.
- [ ] GitHub › Settings › Pages › Verified domains: add the domain, create the TXT record it asks for, verify.
- [ ] Repository › Settings › Pages › Custom domain: `garabatia.com`; wait for the DNS check; tick *Enforce HTTPS*.

## 13.4 First deploy ([8](08-deployment-ci.md))

- [ ] Merge to `main` (or *Actions › Deploy › Run workflow*).
- [ ] `https://garabatia.com/`, `/en/` and `/game/` load.

## 13.5 Game republish token

- [ ] GitHub › Settings › Developer settings › Fine-grained token: repository `garabatia`, *Contents: read and write*.
- [ ] `garabatos` › Settings › Secrets › Actions: `GARABATIA_DISPATCH_TOKEN` = the token.
- [ ] Push a change to `garabatos` → Deploy runs in `garabatia`.

## 13.6 Cloudflare services ([7](07-cloudflare-services.md))

- [ ] Web Analytics › Add site › manual JS snippet; put the new token in every page's beacon (`data-cf-beacon`).
- [ ] Email Routing › enable; add the MX, SPF and DKIM records it proposes; destination address verified;
      rule `hola@` → mailbox; catch-all off.
- [ ] D1 › Create database `garabatia`, location **EU**; Console: run `worker/schema.sql`.
- [ ] Workers › Create `garabatia-api`; paste `worker/contador.js`; binding `DB` → `garabatia`;
      secret `SALT` = a long random string (do not write it down anywhere but the dashboard); deploy.
- [ ] Worker › Settings › Domains: custom domain `api.garabatia.com`.
- [ ] `curl https://api.garabatia.com/arcoiris` → `{"total":0}`.
- [ ] Update `database_id` in `worker/wrangler.toml`.

## 13.7 Old address (optional)

- [ ] In the old zone: `garabatos` CNAME (Proxied) and the redirect rule to `https://garabatia.com/game/`
      (301, keep query string) ([7.4](07-cloudflare-services.md)).

## 13.8 Final checks

- [ ] Health check in [11.2](11-operations-runbook.md) all green.
- [ ] Send a mail to `hola@`; it arrives.
- [ ] Draw a rainbow on the cover; the counter goes up (`curl` the API).
- [ ] Analytics shows the visit within a few minutes.
- [ ] Run *Actions › Uptime* by hand; no issue opened.
- [ ] Lighthouse report in the last CI run is green.
