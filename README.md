# HamCache

The home page of HamCache, at **[www.hamcache.work](https://www.hamcache.work/)**. It is a static page in English and Thai that introduces the public projects:

- [axum-autodoc](https://axum-autodoc.hamcache.work/), a Rust crate that writes OpenAPI docs from plain axum handlers
- [Pirap](https://pirap.hamcache.work/), an API client for macOS, in development

## Run it on your computer

You need [Bun](https://bun.sh/) 1.5 or later.

```sh
bun install
bun run dev
```

`bun run dev` builds the site into `dist/` and prints the address to open. After a change, run `bun run build` in a second terminal and reload the page.

## Change the page

The text of the home page is in [`src/content.ts`](src/content.ts), once per language. The build writes the pages, the structured data and most of `llms.txt` from it.

Run every check before you push:

```sh
bun run check
```

A push to `main` runs the same checks and then publishes the site on GitHub Pages.

## Fonts

IBM Plex Sans Thai and JetBrains Mono are in [`public/fonts`](public/fonts) under the SIL Open Font License 1.1.
