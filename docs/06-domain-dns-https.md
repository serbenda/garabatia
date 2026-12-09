# 6. Domain, DNS and HTTPS

## 6.1 The chain in one sentence

`garabatia.com` is **registered** at Porkbun, which **delegates** it to Cloudflare's nameservers; Cloudflare
**answers** DNS questions with GitHub Pages' addresses; GitHub Pages **serves** the site and its HTTPS
certificate. Cloudflare does **not** proxy the website (records are *DNS only*, grey cloud); it only proxies
`api.garabatia.com` (the counter Worker).

## 6.2 Current state (9 December 2026)

| Item | Value |
| --- | --- |
| Registrar | Porkbun, account `serbenda` |
| Registered / expires | 2026-12-08 / 2027-12-08, **auto-renew on** |
| Domain lock | on (prevents transfers) |
| WHOIS privacy | on (Porkbun's privacy service) |
| Nameservers | `hassan.ns.cloudflare.com`, `magali.ns.cloudflare.com` |
| DNSSEC | off at the registry (0 DS records) |
| Cloudflare zone | `garabatia.com`, Free plan, status Active |
| Cloudflare SSL/TLS mode | Full (automatic) — only matters for proxied records (`api`) |
| GitHub Pages | repo `serbenda/garabatia`, source *GitHub Actions*, custom domain `garabatia.com`, *Enforce HTTPS* on |
| GitHub verified domain | `garabatia.com` verified on the `serbenda` account |

## 6.3 Every DNS record of garabatia.com (16)

| Type | Name | Content | Proxy | Purpose |
| --- | --- | --- | --- | --- |
| A | `@` | `185.199.108.153` | DNS only | GitHub Pages |
| A | `@` | `185.199.109.153` | DNS only | GitHub Pages |
| A | `@` | `185.199.110.153` | DNS only | GitHub Pages |
| A | `@` | `185.199.111.153` | DNS only | GitHub Pages |
| AAAA | `@` | `2606:50c0:8000::153` | DNS only | GitHub Pages (IPv6) |
| AAAA | `@` | `2606:50c0:8001::153` | DNS only | GitHub Pages (IPv6) |
| AAAA | `@` | `2606:50c0:8002::153` | DNS only | GitHub Pages (IPv6) |
| AAAA | `@` | `2606:50c0:8003::153` | DNS only | GitHub Pages (IPv6) |
| CNAME | `www` | `serbenda.github.io` | DNS only | `www.garabatia.com` → GitHub redirects it to `garabatia.com` |
| TXT | `_github-pages-challenge-serbenda` | (verification code from GitHub) | DNS only | proves to GitHub the domain is ours |
| Worker | `api` | `garabatia-api` | Proxied | counter API, created automatically by the Worker's custom domain |
| MX | `@` | `route1.mx.cloudflare.net` (priority 35) | — | Email Routing |
| MX | `@` | `route2.mx.cloudflare.net` (priority 45) | — | Email Routing |
| MX | `@` | `route3.mx.cloudflare.net` (priority 76) | — | Email Routing |
| TXT | `@` | `v=spf1 include:_spf.mx.cloudflare.net ~all` | — | SPF for Email Routing |
| TXT | `cf2024-1._domainkey` | `v=DKIM1; h=sha256; k=rsa; p=…` | — | DKIM for Email Routing |

The MX, SPF and DKIM records are managed (locked) by Email Routing; the `api` record by the Worker.
GitHub's addresses come from <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>; check that page if GitHub ever announces new ones.

### Why *DNS only* (grey cloud) for the website

GitHub Pages issues and renews the HTTPS certificate itself (Let's Encrypt) and needs to see visitors arrive
directly. With Cloudflare's proxy (orange cloud) in front, GitHub cannot renew the certificate and shows
*domain not properly configured*. Cloudflare's "not fully protected" warning about this can be ignored.

## 6.4 How it was set up (repeat these steps to set it up again)

### At Cloudflare: add the domain
1. <https://dash.cloudflare.com> › **Domains** › **Add domain** › **Connect an existing domain**.
2. Domain name `garabatia.com`. In *Import DNS records* choose **Manually enter DNS records** (so nothing from the registrar's parking page is imported). **Continue**.
3. Plan: **Free** › **Select plan**.
4. **Add record** for each A, AAAA and the `www` CNAME of the table above, each with **Proxy status off** (grey cloud, *DNS only*).
5. **Continue to activation** › *I'll do this later* on the proxy warning. Cloudflare shows the two nameservers assigned to the zone (`hassan`, `magali`). Write them down.

### At Porkbun: delegate to Cloudflare
1. <https://porkbun.com/account/domainsSpeedy>, sign in.
2. In the `garabatia.com` row, click **NS** (next to DNS).
3. Replace the four `*.ns.porkbun.com` lines with the two Cloudflare nameservers, one per line, and **Save Nameservers**. Open the row again and check that the details show the Cloudflare names under *NAMESERVERS*.
4. In the same details, *REGISTRY DNSSEC* must say **0 records**; if not, turn DNSSEC off before changing nameservers.
5. Back in Cloudflare, **Check nameservers now**. Activation took about ten minutes (it can take up to 24 hours); Cloudflare emails when the zone is active.

### At GitHub: publish on the domain
1. Repo `serbenda/garabatia` › **Settings** › **Pages**: *Source* = **GitHub Actions**.
2. *Custom domain* = `garabatia.com` › **Save**. With a workflow deploy no `CNAME` file is needed in the repository.
3. Account **Settings** (your profile, not the repo) › **Pages** › **Add a domain** › `garabatia.com`. GitHub shows a TXT name (`_github-pages-challenge-serbenda`) and a code. Add that TXT record in Cloudflare, wait for DNS, click **Verify**. A verified domain cannot be taken over by another GitHub account.
4. When the DNS check turns green, tick **Enforce HTTPS** in the repo's Pages settings (the certificate can take up to 24 hours; here it took minutes).

### Old address of the game: garabatos.bendi.dev
The game used to live at `garabatos.bendi.dev` (zone `bendi.dev`, also on this Cloudflare account). Now:

1. Zone `bendi.dev` › **DNS**: record `garabatos` CNAME `serbenda.github.io` with **Proxy on** (orange). Without the proxy the redirect rule below would never run.
2. Zone `bendi.dev` › **Rules** › **Redirect Rules** › rule *garabatos.bendi.dev a garabatia.com/game*:
   custom filter expression `(http.host eq "garabatos.bendi.dev")`, type **Static**, URL `https://garabatia.com/game/`, status **301**, **Preserve query string** on.
3. Repo `serbenda/garabatos` › **Settings** › **Pages**: source branch **None** (Pages turned off) and its `CNAME` file removed, so the game is no longer published from that repository.

Nothing else in `bendi.dev` was changed.

## 6.5 Checking from a terminal

```bash
dig +short NS garabatia.com            # hassan / magali .ns.cloudflare.com
dig +short A garabatia.com             # the four 185.199.x.153
dig +short CNAME www.garabatia.com     # serbenda.github.io.
dig +short MX garabatia.com            # route1/2/3.mx.cloudflare.net
curl -sI https://garabatia.com | head -1                 # HTTP/2 200
curl -sI https://garabatos.bendi.dev | grep -i location  # https://garabatia.com/game/
curl -s https://api.garabatia.com/arcoiris               # {"total":…}
```
