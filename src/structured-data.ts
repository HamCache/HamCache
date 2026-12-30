import { AXUM_AUTODOC, type Content, GITHUB, ORIGIN, PIRAP } from "./content.ts";
import { withoutBackticks } from "./markup.ts";

const ORGANIZATION_ID = `${ORIGIN}/#organization`;
const WEBSITE_ID = `${ORIGIN}/#website`;
const AXUM_AUTODOC_ID = `${AXUM_AUTODOC.url}#software`;
const PIRAP_ID = `${PIRAP.url}#software`;

export function structuredData(content: Content, modified: string): string {
  const url = ORIGIN + content.path;
  const graph = [
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "HamCache",
      url: `${ORIGIN}/`,
      logo: { "@type": "ImageObject", url: `${ORIGIN}/images/logo-512.png`, width: 512, height: 512 },
      description: withoutBackticks(content.questions[0].answer),
      sameAs: [GITHUB],
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "HamCache",
      url: `${ORIGIN}/`,
      inLanguage: ["en", "th"],
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      url,
      name: content.title,
      description: content.description,
      inLanguage: content.locale,
      dateModified: modified,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORGANIZATION_ID },
      primaryImageOfPage: { "@type": "ImageObject", url: ORIGIN + content.socialImage, width: 1200, height: 630 },
      mainEntity: { "@id": `${url}#projects` },
    },
    {
      "@type": "ItemList",
      "@id": `${url}#projects`,
      name: content.projectsHeading,
      numberOfItems: 2,
      itemListElement: [
        { "@type": "ListItem", position: 1, item: { "@id": AXUM_AUTODOC_ID } },
        { "@type": "ListItem", position: 2, item: { "@id": PIRAP_ID } },
      ],
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": AXUM_AUTODOC_ID,
      name: AXUM_AUTODOC.name,
      url: AXUM_AUTODOC.url,
      description: content.axumAutodoc.summary,
      codeRepository: AXUM_AUTODOC.source,
      programmingLanguage: "Rust",
      license: ["https://spdx.org/licenses/MIT.html", "https://spdx.org/licenses/Apache-2.0.html"],
      sameAs: [AXUM_AUTODOC.package],
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "SoftwareApplication",
      "@id": PIRAP_ID,
      name: PIRAP.name,
      url: PIRAP.url,
      description: content.pirap.summary,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS",
      creativeWorkStatus: "In development",
      sameAs: [PIRAP.source],
      publisher: { "@id": ORGANIZATION_ID },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#questions`,
      inLanguage: content.locale,
      isPartOf: { "@id": `${url}#page` },
      mainEntity: content.questions.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: withoutBackticks(answer) },
      })),
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c");
}
