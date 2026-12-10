# 10. Privacy and security

The site is for children and families. The rule is simple: **collect nothing that identifies anyone**. No
accounts, no forms, no cookies, no advertising, no third-party trackers.

## 10.1 Data inventory

| Data | Where it lives | Who can see it | How long | Why |
| --- | --- | --- | --- | --- |
| Language choice (`garabatos-lang`) | visitor's browser (localStorage) | only the visitor | until they clear it | remember Spanish/English, shared with the game |
| Colouring progress (`garabatia-colores`) | visitor's browser | only the visitor | until they clear it | the cover stays in colour after the first visit |
| Stars found (`garabatia-estrellas`, `garabatia-mis-estrellas`) | visitor's browser | only the visitor | until they clear it | hidden stars and "your" stars in Lucas's sky |
| Game progress | visitor's browser (game's own keys) | only the visitor | until they clear it | save the game |
| Visit statistics | Cloudflare Web Analytics | site owner | Cloudflare's retention (aggregated) | how many people visit; no cookies, no fingerprinting, no IP stored by us |
| Rainbow total | D1 table `contador` | anyone (public number) | forever | the shared counter |
| Daily limiter key | D1 table `visitas` | site owner | the day it was made (old rows deleted) | stop one connection adding more than 40 rainbows a day |
| Drawings in the gallery | `galeria/` in the repository (public) | anyone | until the family asks to remove them | only with the family's permission; no personal details; photo metadata stripped by `tools/add_drawing.py` |
| E-mails to `hola@` | the owner's Gmail (forwarded, not stored by Cloudflare) | site owner | as long as the owner keeps them | families send drawings and messages |
| Server logs | GitHub Pages, Cloudflare | GitHub, Cloudflare | their policies | normal web hosting |

Nothing in the browser is sent anywhere. The only requests the pages make to other hosts are the analytics
beacon (`static.cloudflareinsights.com`, `cloudflareinsights.com`) and the counter (`api.garabatia.com`).

## 10.2 The counter key

`visitas.clave` = first 16 bytes of `SHA-256(IP | YYYY-MM-DD | SALT)`, in hex.

- The IP is never written anywhere.
- The date makes the key change every day, so keys cannot be linked across days.
- The secret `SALT` (a Worker secret, never in the repository) stops anyone from rebuilding the key from a
  list of IPs. If the salt ever leaks, rotate it (see [7.3](07-cloudflare-services.md)).
- About 2 % of POST requests delete every row older than today, so the table holds at most one day.

## 10.3 Browser protections

Every page has a Content-Security-Policy in a `<meta>` tag:

```
default-src 'self';
script-src 'self' https://static.cloudflareinsights.com;
connect-src 'self' https://cloudflareinsights.com https://api.garabatia.com;
img-src 'self' data: blob:;
style-src 'self' 'unsafe-inline';
font-src 'self'; manifest-src 'self'; worker-src 'self';
object-src 'none'; base-uri 'self'; form-action 'none'
```

- No inline scripts: every script is a file under `js/`. `'unsafe-inline'` is only for styles (a few
  `style=` attributes).
- `data:` and `blob:` images are needed by the colouring page and the licence (canvas exports).
- `form-action 'none'`: the site has no forms.
- GitHub Pages does not allow custom response headers, so `frame-ancestors`, HSTS preload and similar
  header-only protections are not available. HTTPS is enforced by GitHub Pages.
- `tools/check_site.py` fails the build if a page lacks the CSP or loads something from a host that is not
  allowed.

When adding a new outside service: add its host to the CSP of **every** page (and to `ALLOWED_HOSTS` in
`tools/check_site.py`), update the privacy page (`legal.html`, Spanish and English), and this chapter.

## 10.4 The Worker

- Only `GET` and `POST` on `/arcoiris`; anything else is 404 or 405.
- `POST` only from `https://garabatia.com` (and `http://localhost:8000` for local testing); other origins get 403.
  This stops other websites from adding rainbows from their visitors' browsers; it does not stop a script
  calling the API directly, which is why the daily limit exists.
- SQL uses bound parameters only.
- Responses are `no-store`.
- The worst case of abuse is a counter that grows too fast. Fix: correct the number with SQL
  (see [7.3](07-cloudflare-services.md)) and lower `PER_DAY`.

## 10.5 Accounts and secrets

| Secret | Where | Used by |
| --- | --- | --- |
| Worker `SALT` | Cloudflare › Workers › garabatia-api › Settings › Variables (encrypted) | the Worker |
| `GARABATIA_DISPATCH_TOKEN` | GitHub › serbenda/garabatos › Settings › Secrets | the game's workflow, to tell this site to republish |
| Porkbun, Cloudflare, GitHub logins | owner's password manager, with two-factor authentication | the owner |

The analytics token (`0a0c96cf…`) is public by design: it is in every page.

Never put a secret in the repository, in a commit message, in an issue or in these docs.

## 10.6 Children and the law (Spain / EU)

- No personal data is collected from visitors, so no consent banner is needed: localStorage keeps only
  what the visitor's own page needs to work (allowed without consent under the ePrivacy rules for
  strictly necessary storage), and the analytics are cookieless and aggregated.
- The legal page (`legal.html`) names the person responsible, explains every item in 10.1 and gives the
  contact address.
- Drawings sent by families to `hola@` are only published with the family's permission, without
  children's names, faces or other personal details.
- The story and the site never mention illness. Lucas is the only real name; the other children appear as
  characters.
