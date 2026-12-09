# 11. Operations runbook

## 11.1 Monitoring

| What | How | Where you see it |
| --- | --- | --- |
| Pages up | `uptime.yml` every 30 minutes: `/`, `/en/`, `/colorear.html`, `/game/`, and the `garabatos.bendi.dev` redirect; 3 tries 20 s apart | an issue labelled `web-caida` is opened (and closed when it is back); GitHub e-mails the owner |
| Build and checks | `ci.yml` on every pull request | the pull request page |
| Deploy | `pages.yml` | *Actions › Deploy*; GitHub e-mails on failure |
| Visits | Cloudflare Web Analytics | Cloudflare › Analytics & Logs › Web Analytics |
| Counter | `curl https://api.garabatia.com/arcoiris` | Cloudflare › Workers › garabatia-api › Metrics / Logs |
| Mail | send a test to `hola@garabatia.com` | Cloudflare › Email › Email Routing › Activity log |
| Domain renewal | Porkbun e-mails before renewal | Porkbun › Domain Management |

## 11.2 Health check (5 minutes)

```bash
curl -sI https://garabatia.com/ | head -1                  # HTTP/2 200
curl -sI https://garabatia.com/en/ | head -1               # HTTP/2 200
curl -sI https://garabatia.com/game/ | head -1             # HTTP/2 200
curl -sI https://garabatos.bendi.dev/ | grep -i location   # https://garabatia.com/game/
curl -s  https://api.garabatia.com/arcoiris                # {"total":…}
dig +short NS garabatia.com                                # hassan/magali.ns.cloudflare.com
dig +short MX garabatia.com                                # route1/2/3.mx.cloudflare.net
echo | openssl s_client -connect garabatia.com:443 -servername garabatia.com 2>/dev/null \
  | openssl x509 -noout -dates                             # certificate dates
```

## 11.3 Troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Whole site down, DNS error | nameservers changed at Porkbun, or domain expired | Porkbun › domain: nameservers must be the Cloudflare pair; check expiry and auto-renew |
| Certificate error | GitHub Pages lost the domain, or a record was set to *Proxied* | Cloudflare DNS: apex A/AAAA and `www` must be **DNS only**; GitHub › Settings › Pages: custom domain `garabatia.com`, wait for the check, tick *Enforce HTTPS* |
| 404 on every page | Pages source changed, or a deploy published an empty folder | *Settings › Pages* source = *GitHub Actions*; re-run the last good Deploy |
| Old version shown | browser/service worker cache | the service worker updates on next visit; hard reload; check the commit in *Actions* |
| `/game/` old or missing | game repo dispatch failed | run *Actions › Deploy › Run workflow*; check `GARABATIA_DISPATCH_TOKEN` has not expired in `serbenda/garabatos` |
| `/en/` text in Spanish | missing key in `i18n/en.json` | CI warns; add the key |
| Counter shows nothing | fewer than 100 rainbows (hidden by design), or API down | `curl` the API; Worker › Logs; D1 › Console `SELECT * FROM contador` |
| Counter error 403 in console | page not served from `https://garabatia.com` | expected on other hosts; add the origin to `ORIGINS` if needed |
| Counter jumps | abuse | lower `PER_DAY`, correct the total with SQL, rotate `SALT` |
| `hola@` mail not arriving | MX/SPF/DKIM changed, destination unverified, Gmail spam | Email Routing › Settings: all records green; Activity log; check Gmail spam |
| Analytics empty | beacon blocked by CSP, or ad blockers | check the CSP still allows Cloudflare hosts; ad blockers are expected |
| `garabatos.bendi.dev` not redirecting | rule disabled or `garabatos` record not proxied | bendi.dev zone › Rules › Redirect Rules; DNS `garabatos` must be **Proxied** |
| Uptime issue opened then closed | short GitHub/Cloudflare outage | nothing; look at the times in the issue |
| CI red | see [8.4](08-deployment-ci.md) | |

## 11.4 Regular tasks

| When | Task |
| --- | --- |
| Every pull request | read the CI result and the Lighthouse report |
| Monthly | merge Dependabot pull requests (they target `development`) |
| Every 60 days without commits | GitHub turns off scheduled workflows in inactive repositories: any commit, or *Actions › workflow › Enable*, turns them back on |
| Before the token expires | renew `GARABATIA_DISPATCH_TOKEN` (fine-grained, *Contents: read and write* on `serbenda/garabatia`) and save it in `serbenda/garabatos` secrets |
| 1 December | Christmas starts on its own; check the snow and hat |
| 7 January | check Christmas has ended |
| Before 8 December each year | the domain renews automatically: make sure the Porkbun card is valid |
| Yearly | export D1 (see [7.3](07-cloudflare-services.md)); review this documentation |

## 11.5 Costs

| Item | Plan | Cost |
| --- | --- | --- |
| garabatia.com | Porkbun | yearly renewal (see Porkbun for the current price) |
| GitHub Pages and Actions | free for public repositories | 0 |
| Cloudflare DNS, Analytics, Email Routing | free plan | 0 |
| Worker + D1 | free plan (100 000 requests/day, 5 GB D1) | 0 |

## 11.6 Accounts inventory

| Service | Account | What it holds |
| --- | --- | --- |
| Porkbun | owner | domain registration, nameservers |
| Cloudflare | owner (serbenda) | zones `garabatia.com` and `bendi.dev`, Analytics, Email Routing, Worker, D1 |
| GitHub | `serbenda` | repositories `garabatia` and `garabatos`, Pages, Actions, verified domain |
| Gmail | `serbenda@gmail.com` | destination of `hola@garabatia.com` |
