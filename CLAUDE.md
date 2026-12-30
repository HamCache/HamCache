# HamCache home page

The static home page of HamCache at https://www.hamcache.work/. It introduces two public projects, axum-autodoc and Pirap, to developers and to search and answer engines. English is at `/`, Thai at `/th/`.

## Where things are

- `src/content.ts`: the home page text, one `Content` object per language, plus the project links. The compiler rejects a language with a missing text.
- `src/page.ts`: the HTML of the pages, and `404.html` with its text
- `src/structured-data.ts`: the JSON-LD graph
- `src/crawler-files.ts`: `robots.txt`, `sitemap.xml` and `llms.txt`
- `src/style.css`, `src/theme.js`, `src/copy.js`, `src/mascot.svg`: put inline by `build.ts`; `404.html` gets only the style and the theme script
- `public/`: files copied as they are (fonts, images, icons)
- `test/site.test.ts`: checks the built `dist/`, so build first
- `workers/www-redirect/`: the Cloudflare Worker that redirects the `www` names of both projects, tested by `test/www-redirect.test.ts`
- `.hamcache/history/hamcache-home/drafts/home.html`: the design draft of the page
- `.hamcache/design/assets/social/social.html`: the source of `public/images/social-*.png`, a 1200×630 screenshot of it in headless Chrome (`#th` for Thai). It has its own copy of the heading

## Commands

- `bun install`, then `bun run dev` to build and serve
- `bun run check`: types, build, HTML validation and tests. It must pass before a push.

## Rules

- Write commit messages as `<type>(<scope>): <subject>`, such as `fix(site): show the copy error`. The type is `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci` or `chore`.
- Work and push on `main`. A push to `main` checks and deploys through `.github/workflows/site.yml`.
- Every visitor starts on the light blue theme, whatever their system prefers. The button in the header switches to dark, and the browser remembers it.
- State only what the project's own README or documentation says. Pirap is in development and has no licence, so never call it released or open source. Do not write version numbers of axum-autodoc that go stale with each release.
- Change both languages together.
- New home page text goes in `src/content.ts`, never straight into the HTML, so the structured data and `llms.txt` stay the same as the page.

## Hosting

- GitHub Pages, built by GitHub Actions. The custom domain is a setting of the repository, so there is no `CNAME` file.
- DNS is in Cloudflare: `www` and the bare `hamcache.work` are both CNAMEs to `hamcache.github.io`, DNS only. GitHub Pages redirects the bare name to `www`.
- `www.pirap.hamcache.work` and `www.axum-autodoc.hamcache.work` are Custom Domains of the Worker `www-redirect`, because GitHub Pages issues no certificate for them. A push does not deploy the Worker: run `bunx wrangler deploy` in `workers/www-redirect/`.
- Each of those two names needs its own CAA record, `0 issue "pki.goog"`. Without it the certificate authority reads the CAA of `hamcache.github.io` through the parent name, which does not allow Google, and Cloudflare cannot issue or renew the certificate.
