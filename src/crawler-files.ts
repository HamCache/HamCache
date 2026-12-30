import { AXUM_AUTODOC, type Content, GITHUB, ORIGIN, PAGES, PIRAP } from "./content.ts";
import { withoutBackticks } from "./markup.ts";

export const robots = (): string => `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;

export function sitemap(modified: string): string {
  const alternates = PAGES.map(
    ({ locale, path }) => `    <xhtml:link rel="alternate" hreflang="${locale}" href="${ORIGIN}${path}"/>`,
  );
  alternates.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>`);
  const urls = PAGES.map(
    ({ path }) => `  <url>
    <loc>${ORIGIN}${path}</loc>
    <lastmod>${modified}</lastmod>
${alternates.join("\n")}
  </url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

export function llms(content: Content): string {
  const questions = content.questions.map(
    ({ question, answer }) => `### ${question}\n\n${withoutBackticks(answer)}`,
  );
  return `# HamCache

> ${content.description}

## Projects

- [${AXUM_AUTODOC.name}](${AXUM_AUTODOC.url}): ${content.axumAutodoc.status}. ${content.axumAutodoc.summary}
- [${PIRAP.name}](${PIRAP.url}): ${content.pirap.status}. ${content.pirap.summary}

## Documentation for language models

- [${AXUM_AUTODOC.name} llms.txt](${AXUM_AUTODOC.url}llms.txt): index of the axum-autodoc documentation
- [${PIRAP.name} llms.txt](${PIRAP.url}llms.txt): index of the Pirap documentation

## Source code

- [HamCache on GitHub](${GITHUB}): all public repositories
- [${AXUM_AUTODOC.name} source](${AXUM_AUTODOC.source}): MIT or Apache-2.0
- [${PIRAP.name} source](${PIRAP.source}): licence not decided yet

## Questions

${questions.join("\n\n")}

## Other languages

${PAGES.filter(({ locale }) => locale !== content.locale)
  .map(({ languageName, path, title }) => `- [${languageName}](${ORIGIN}${path}): ${title}`)
  .join("\n")}
`;
}
