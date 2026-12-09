# 7. Cloudflare services

All of these live in the Cloudflare **Default account** of `serbenda@gmail.com`, Free plan.

## 7.1 Web Analytics (visit counts)

- **What:** counts page views and visits without cookies and without storing IP addresses.
- **Where to see it:** *Cloudflare › Observability › Analytics › Web analytics › garabatia.com*. Data appears within a few minutes.
- **Setup:** *Web analytics* › **Add a site** › hostname `garabatia.com` › **Done**. Because the website is not proxied by Cloudflare, automatic injection cannot work; in *Manage site* the mode was changed to **Enable with JS Snippet installation**. The snippet is pasted before `</body>` of every page:

  ```html
  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "0a0c96cf1a56464a876840a06eb01a5e"}'></script>
  ```

  The token is public by design (it only identifies the site). The Content-Security-Policy allows `static.cloudflareinsights.com` (script) and `cloudflareinsights.com` (data).
- **To stop analytics:** remove the snippet from the pages and the two hosts from the CSP, then *Manage site* › **Delete**.

## 7.2 Email Routing (hola@garabatia.com)

- **What:** mail sent to `hola@garabatia.com` is forwarded to `serbenda@gmail.com`. Other addresses are dropped (catch-all: Drop, disabled).
- **Setup:** zone `garabatia.com` › **Email** › **Email Routing**:
  1. *Settings* › **Add missing records** (adds the three MX, SPF and DKIM records of chapter 6; they appear as *Locked*).
  2. **Destination addresses** › add `serbenda@gmail.com` and confirm the verification email.
  3. **Routing rules** › **Create routing rule**: pattern `hola` @ `garabatia.com`, action **Send to an email**, destination `serbenda@gmail.com` › **Save**.
- **Replying:** replies come from Gmail. To reply *as* `hola@garabatia.com` you would need an outgoing service (Gmail "Send mail as" with an SMTP provider); not set up.
- **Add another address:** another routing rule (e.g. `dibujos@` for the friends' drawings).

## 7.3 The rainbow counter (Worker + D1)

### Pieces

| Piece | Value |
| --- | --- |
| Worker | `garabatia-api` (*Compute › Workers & Pages*) |
| Code | `worker/contador.js` in this repository (the dashboard holds the deployed copy) |
| Public URLs | `https://api.garabatia.com/arcoiris` (custom domain) and `https://garabatia-api.serbenda.workers.dev/arcoiris` |
| Database | D1 `garabatia`, jurisdiction **European Union**, id `e4e90b6e-5bfc-499d-a090-07aa9f6aca12` |
| Binding | variable `DB` → database `garabatia` |
| Secret | `SALT`: a long random string used in the visitor hash. Never written anywhere else |
| Tables | `contador (id, n)` one row `arcoiris`; `visitas (clave, dia, n)` one row per connection per day |

### API

| Request | Answer |
| --- | --- |
| `GET /arcoiris` | `{"total": n}` |
| `POST /arcoiris` from `https://garabatia.com` or `http://localhost:8000` | adds one, `{"total": n}`; past 40 today from the same connection `{"total": n, "limited": true}` without adding |
| `POST` from another origin | `403 {"error":"origin"}` |
| `OPTIONS` | `204` (CORS preflight) |
| other paths / methods | `404` / `405` |

The connection key is `SHA-256(IP + "|" + date + "|" + SALT)`, first 32 hex characters. Without the salt it
cannot be reversed to an IP; it changes every day; rows of previous days are deleted on about 2 % of requests.

### How it was created in the dashboard

1. *Storage & databases › D1 SQLite Database* › **Create Database** › name `garabatia`, **Specify jurisdiction** › *The European Union* › **Create**.
2. Database › **Console**: run each statement of `worker/schema.sql`, then `SELECT * FROM contador;` → `arcoiris | 0`.
3. *Workers & Pages* › **Create application** › *Start with Hello World* › name `garabatia-api` › **Deploy**.
4. Worker › **Settings** › **Bindings** › **Add binding** › *D1 database* › variable `DB`, database `garabatia` › **Add Binding**.
5. **Settings** › **Variables and secrets** › **Add** › key `SALT`, value = a random string (e.g. `python3 -c "import secrets; print(secrets.token_urlsafe(32))"`), **Secret** ticked › **Add variable and deploy**.
6. **Edit code**, replace everything with `worker/contador.js`, **Deploy**.
7. **Domains** › **Add Domain** › `garabatia.com` › subdomain `api` › **Add domain**. Cloudflare creates the `api` record and its certificate.
8. Test: `curl https://api.garabatia.com/arcoiris` → `{"total":0}`.

### Changing the code

- Edit `worker/contador.js`, run `node --test worker/contador.test.mjs`, merge.
- Deploy **either** in the dashboard (*Edit code*, paste, **Deploy**) **or** with wrangler from a computer:
  ```bash
  cd worker
  npx wrangler login
  npx wrangler deploy          # uses wrangler.toml: name, D1 binding, custom domain
  ```
  The secret is not in `wrangler.toml`; it stays in Cloudflare. To set it with wrangler: `npx wrangler secret put SALT`.
- Allowed origins and the daily cap are constants at the top of the file (`ORIGINS`, `PER_DAY`).

### Looking at the data

D1 › `garabatia` › **Console**:

```sql
SELECT n FROM contador WHERE id = 'arcoiris';         -- total
SELECT dia, COUNT(*), SUM(n) FROM visitas GROUP BY dia; -- connections and rainbows per day (recent days only)
```

### Fixing the total by hand

```sql
UPDATE contador SET n = 1234 WHERE id = 'arcoiris';
```

### Backups

D1 keeps a 30-day history: database › **Time Travel** › restore to a point in time. For a manual copy:
`npx wrangler d1 export garabatia --remote --output garabatia.sql`.

### Rotating the salt

Changing `SALT` only resets the daily caps (keys change); totals are not affected. Do it if you think it leaked.

## 7.4 Redirect of garabatos.bendi.dev

Described in [chapter 6](06-domain-dns-https.md#old-address-of-the-game-garabatosbendidev). To remove it,
delete the redirect rule and set the `garabatos` record back to DNS only (or delete it).
