import { AXUM_AUTODOC, type Content, GITHUB, ORIGIN, PAGES, PIRAP } from "./content.ts";
import { escapeHtml, withInlineCode } from "./markup.ts";
import { structuredData } from "./structured-data.ts";

export type Assets = { css: string; copyScript: string; themeScript: string; mascot: string; modified: string };

const FONTS = {
  en: ["ibm-plex-sans-thai-latin-400-normal", "ibm-plex-sans-thai-latin-600-normal"],
  th: [
    "ibm-plex-sans-thai-latin-400-normal",
    "ibm-plex-sans-thai-latin-600-normal",
    "ibm-plex-sans-thai-thai-400-normal",
    "ibm-plex-sans-thai-thai-600-normal",
  ],
} as const;

const ICONS = `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#cbe9fd">`;

const brand = (home: string): string =>
  `<a class="brand" href="${home}"><img src="/logo.svg" alt="" width="36" height="36">HamCache</a>`;

const themeButton = ({ toDark, toLight }: Content["theme"]): string => `<button type="button" class="theme">
<span class="when-light"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg><span class="visually-hidden">${toDark}</span></span>
<span class="when-dark"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span class="visually-hidden">${toLight}</span></span>
</button>`;

const pirapScreen = (theme: "light" | "dark", alt: string): string =>
  `<img class="when-${theme}" src="/images/pirap-request-${theme}-1440.webp" srcset="/images/pirap-request-${theme}-720.webp 720w, /images/pirap-request-${theme}-1440.webp 1440w" sizes="(min-width: 60rem) 36rem, 90vw" alt="${escapeHtml(alt)}" width="1440" height="900" loading="lazy">`;

function alternates(): string {
  const links = PAGES.map(({ locale, path }) => `<link rel="alternate" hreflang="${locale}" href="${ORIGIN}${path}">`);
  return [...links, `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`].join("\n");
}

function head(content: Content, assets: Assets): string {
  const title = escapeHtml(content.title);
  const description = escapeHtml(content.description);
  const url = ORIGIN + content.path;
  const image = ORIGIN + content.socialImage;
  const preloads = FONTS[content.locale].map(
    (font) => `<link rel="preload" href="/fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>`,
  );
  const otherLocales = PAGES.filter(({ locale }) => locale !== content.locale).map(
    ({ ogLocale }) => `<meta property="og:locale:alternate" content="${ogLocale}">`,
  );
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url}">
${alternates()}
<link rel="alternate" type="text/plain" href="${ORIGIN}/llms.txt" title="llms.txt">
${ICONS}
${preloads.join("\n")}
<meta property="og:type" content="website">
<meta property="og:site_name" content="HamCache">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${content.ogLocale}">
${otherLocales.join("\n")}
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">
<style>${assets.css}</style>
<script>${assets.themeScript}</script>
<script type="application/ld+json">${structuredData(content, assets.modified)}</script>`;
}

function header({ nav, locale, path, theme }: Content): string {
  const languages = PAGES.filter((page) => page.locale !== locale).map(
    (page) => `<li><a href="${page.path}" hreflang="${page.locale}" lang="${page.locale}">${page.languageName}</a></li>`,
  );
  return `<header class="top"><div class="wrap">
${brand(path)}
<nav aria-label="${nav.label}"><ul>
<li><a href="#projects">${nav.projects}</a></li>
<li><a href="#questions">${nav.questions}</a></li>
<li><a href="${GITHUB}">GitHub</a></li>
${languages.join("\n")}
</ul></nav>
${themeButton(theme)}
</div></header>`;
}

function projectText(
  project: { name: string; url: string; source: string },
  text: Content["axumAutodoc"] | Content["pirap"],
  { logo, statusClass, extraLink }: { logo: string; statusClass: string; extraLink: string },
): string {
  const facts = text.facts.map(({ term, detail }) => `<dt>${escapeHtml(term)}</dt><dd>${escapeHtml(detail)}</dd>`);
  return `<div class="project-text">
<div class="project-title"><img src="${logo}" alt="" width="52" height="52"><h3>${project.name}</h3></div>
<p class="${statusClass}">${escapeHtml(text.status)}</p>
<p>${withInlineCode(text.summary)}</p>
<dl class="facts">${facts.join("")}</dl>
<div class="links"><a href="${project.url}">${escapeHtml(text.docsLabel)}</a><a href="${project.source}">${escapeHtml(text.sourceLabel)}</a>${extraLink}</div>
</div>`;
}

function axumAutodocCard({ axumAutodoc: text }: Content): string {
  return `<article class="project">
${projectText(AXUM_AUTODOC, text, {
  logo: "/images/axum-autodoc.svg",
  statusClass: "status",
  extraLink: `<a href="${AXUM_AUTODOC.package}">crates.io</a>`,
})}
<div class="project-proof">
<figure><pre role="region" aria-labelledby="code-caption" tabindex="0"><code>${escapeHtml(AXUM_AUTODOC.code)}</code></pre>
<figcaption id="code-caption">${withInlineCode(text.codeCaption)}</figcaption></figure>
<div class="install"><code>${AXUM_AUTODOC.install}</code><button type="button" data-copy="${AXUM_AUTODOC.install}" data-copied="${escapeHtml(text.copied)}" data-failed="${escapeHtml(text.copyFailed)}" hidden>${text.copy}</button></div>
<p class="copy-status" role="status"></p>
</div>
</article>`;
}

function pirapCard({ pirap: text }: Content): string {
  return `<article class="project">
${projectText(PIRAP, text, { logo: "/images/pirap.svg", statusClass: "status in-development", extraLink: "" })}
<div class="project-proof">
<figure>${pirapScreen("light", text.imageAlt)}${pirapScreen("dark", text.imageAlt)}
<figcaption>${escapeHtml(text.imageCaption)}</figcaption></figure>
</div>
</article>`;
}

function main(content: Content, mascot: string): string {
  const { hero, together } = content;
  const steps = together.steps.map(
    ({ title, text, planned }) =>
      `<li${planned ? ' class="planned"' : ""}><h3>${escapeHtml(title)}</h3><p>${withInlineCode(text)}</p></li>`,
  );
  const questions = content.questions.map(
    ({ question, answer }) => `<div><h3>${escapeHtml(question)}</h3><p>${withInlineCode(answer)}</p></div>`,
  );
  return `<main id="main">
<section class="hero"><div class="wrap">
<div class="hero-text">
<h1>${escapeHtml(hero.heading)}</h1>
<p>${escapeHtml(hero.intro)}</p>
<div class="actions"><a class="button" href="#projects">${hero.projects}</a><a href="${GITHUB}">${hero.github}</a></div>
</div>
${mascot}
</div></section>
<section id="projects"><div class="wrap">
<h2>${content.projectsHeading}</h2>
${axumAutodocCard(content)}
${pirapCard(content)}
</div></section>
<section><div class="wrap">
<h2>${together.heading}</h2>
<p class="lead">${escapeHtml(together.lead)}</p>
<ol class="steps">${steps.join("\n")}</ol>
</div></section>
<section id="questions"><div class="wrap">
<h2>${content.questionsHeading}</h2>
<div class="faq">${questions.join("\n")}</div>
</div></section>
</main>`;
}

export function renderPage(content: Content, assets: Assets): string {
  return `<!DOCTYPE html>
<html lang="${content.locale}">
<head>
${head(content, assets)}
</head>
<body>
<a class="skip" href="#main">${content.skip}</a>
${header(content)}
${main(content, assets.mascot)}
<footer class="bottom"><div class="wrap">
<p>© HamCache</p>
<ul>
<li><a href="${AXUM_AUTODOC.url}">${AXUM_AUTODOC.name}</a></li>
<li><a href="${PIRAP.url}">${PIRAP.name}</a></li>
<li><a href="${GITHUB}">GitHub</a></li>
</ul>
</div></footer>
<script>${assets.copyScript}</script>
</body>
</html>
`;
}

export function renderNotFound({ css, themeScript }: Assets): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | HamCache</title>
<meta name="robots" content="noindex">
${ICONS}
<style>${css}</style>
<script>${themeScript}</script>
</head>
<body>
<header class="top"><div class="wrap">
${brand("/")}
${themeButton(PAGES[0].theme)}
</div></header>
<main class="missing"><div class="wrap">
<h1>Page not found</h1>
<p class="lead">This address has no page. The HamCache home page links to every project.</p>
<div class="actions"><a class="button" href="/">Go to the home page</a><a href="/th/" hreflang="th" lang="th">ไปหน้าหลักภาษาไทย</a></div>
</div></main>
</body>
</html>
`;
}
