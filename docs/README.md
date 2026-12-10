# Garabatia — the complete guide

This guide explains **everything** about garabatia.com: what it is, how every piece is built, where it is
hosted, how each external service is configured click by click, how to change it, how to publish it, how to
keep it running and how to rebuild it from nothing. It is written so that a person with basic web skills
(HTML, CSS, a terminal) can maintain the site **without any AI assistant**.

## Read in this order

| # | Chapter | Read it when you want to… |
| --- | --- | --- |
| 1 | [Overview](01-overview.md) | understand what the site is and what it is made of |
| 2 | [Architecture](02-architecture.md) | see how the pieces connect (diagrams) |
| 3 | [Repository](03-repository.md) | find a file, follow the code conventions and the branch flow |
| 4 | [Local development](04-local-development.md) | run the site on your computer and test a change |
| 5 | [Features](05-features.md) | understand or change a feature (drawing, colouring, sky, stars…) |
| 6 | [Domain, DNS and HTTPS](06-domain-dns-https.md) | touch the domain, a DNS record or the certificate |
| 7 | [Cloudflare services](07-cloudflare-services.md) | manage analytics, email, the counter Worker or its database |
| 8 | [Deployment and CI](08-deployment-ci.md) | publish, understand a workflow, fix a red check, roll back |
| 9 | [Content](09-content.md) | change a text, a translation, an image or add a colouring page |
| 10 | [Privacy and security](10-privacy-security.md) | know what data exists and how the site is protected |
| 11 | [Operations and runbook](11-operations-runbook.md) | something broke, or a yearly task is due |
| 12 | [Decisions](12-decisions.md) | understand *why* things are the way they are |
| 13 | [Rebuild from scratch](13-rebuild-from-scratch.md) | recreate everything in new accounts |
| 14 | [Ideas for later](14-ideas.md) | agreed ideas not built yet: drawings by e-mail published after review |

## Conventions in this guide

- `code` is something you type or a file name. **Bold** is a button or menu in a web dashboard.
- *Dashboard › Section › Page* is the path of clicks inside a web dashboard.
- Paths are relative to the root of this repository (`serbenda/garabatia`) unless they start with another repo name.
- Secret values (tokens, salts, passwords) are **never** written here. The guide says where they live and how to replace them.

## Accounts involved

| Service | Account | Used for |
| --- | --- | --- |
| GitHub | `serbenda` | code of the site (`serbenda/garabatia`) and the game (`serbenda/garabatos`), hosting (GitHub Pages), automation (GitHub Actions) |
| Porkbun | `serbenda` | registrar of `garabatia.com` (where the domain is bought and renewed) |
| Cloudflare | Default account of `serbenda@gmail.com` | DNS, web analytics, email forwarding, the counter Worker and its database, the redirect of `garabatos.bendi.dev` |
| Gmail | `serbenda@gmail.com` | receives `hola@garabatia.com` and every alert |
