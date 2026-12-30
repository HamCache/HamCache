import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { AXUM_AUTODOC, ORIGIN, PAGES, PIRAP } from "../src/content.ts";
import { withoutBackticks } from "../src/markup.ts";

const dist = `${import.meta.dir}/../dist`;
const read = (path: string): Promise<string> => Bun.file(`${dist}/${path}`).text();

type Element = { tag: string; attributes: Record<string, string> };

function elements(html: string): Element[] {
  const found: Element[] = [];
  new HTMLRewriter()
    .on("*", {
      element: (element) => void found.push({ tag: element.tagName, attributes: Object.fromEntries(element.attributes) }),
    })
    .transform(html);
  return found;
}

const attributesOf = (html: string, attribute: string): string[] =>
  elements(html).flatMap(({ attributes }) => attributes[attribute] ?? []);

const metaContent = (html: string, key: "name" | "property", value: string): string | undefined =>
  elements(html).find(({ tag, attributes }) => tag === "meta" && attributes[key] === value)?.attributes.content;

const alternatesOf = (html: string): Record<string, string | undefined> =>
  Object.fromEntries(
    elements(html)
      .filter(({ tag, attributes }) => tag === "link" && attributes.hreflang)
      .map(({ attributes }) => [attributes.hreflang, attributes.href]),
  );

type GraphNode = { "@type": string; "@id": string; mainEntity: { name: string; acceptedAnswer: { text: string } }[] };

function graphOf(html: string): GraphNode[] {
  const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
  if (!json) throw new Error("The page has no structured data");
  return JSON.parse(json)["@graph"];
}

const fileFor = (url: string): string => {
  const { pathname } = new URL(url, ORIGIN);
  return pathname.endsWith("/") ? `${pathname}index.html` : pathname;
};

const isOwn = (url: string): boolean => new URL(url, ORIGIN).origin === ORIGIN;

test("every address of this site that a page names exists", async () => {
  const missing: string[] = [];
  for await (const path of new Glob("**/*.html").scan(dist)) {
    const html = await read(path);
    const ids = new Set(attributesOf(html, "id"));
    const sources = attributesOf(html, "srcset").flatMap((set) => set.split(",").map((part) => part.trim().split(" ")[0] ?? ""));
    const fonts = [...html.matchAll(/url\(["']?([^"')]+)/g)].map((match) => match[1] ?? "");
    const images = [metaContent(html, "property", "og:image") ?? []].flat();
    for (const url of [...attributesOf(html, "href"), ...attributesOf(html, "src"), ...sources, ...fonts, ...images]) {
      if (url.startsWith("#")) {
        if (!ids.has(url.slice(1))) missing.push(`${path}: ${url}`);
      } else if (isOwn(url) && !(await Bun.file(dist + fileFor(url)).exists())) {
        missing.push(`${path}: ${url}`);
      }
    }
  }
  expect(missing).toEqual([]);
});

describe.each(PAGES.map((page) => [page.path, page] as const))("the page %s", (path, page) => {
  const file = fileFor(path).slice(1);

  test("names itself as canonical and lists every language", async () => {
    const html = await read(file);
    const canonical = elements(html).find(({ attributes }) => attributes.rel === "canonical")?.attributes.href;
    expect(canonical).toBe(ORIGIN + path);
    expect(alternatesOf(html)).toEqual({ en: `${ORIGIN}/`, th: `${ORIGIN}/th/`, "x-default": `${ORIGIN}/` });
    expect(elements(html).find(({ tag }) => tag === "html")?.attributes.lang).toBe(page.locale);
  });

  test("has one main heading and a description that fits a search result", async () => {
    const html = await read(file);
    expect(elements(html).filter(({ tag }) => tag === "h1")).toHaveLength(1);
    const description = metaContent(html, "name", "description") ?? "";
    expect(description.length).toBeGreaterThan(70);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(metaContent(html, "name", "robots")).toStartWith("index, follow");
  });

  test("links to both projects", async () => {
    const links = attributesOf(await read(file), "href");
    expect(links).toContain(AXUM_AUTODOC.url);
    expect(links).toContain(PIRAP.url);
  });

  test("gives search engines the same questions and answers a reader sees", async () => {
    const html = await read(file);
    const faq = graphOf(html).find((node) => node["@type"] === "FAQPage");
    expect(faq?.mainEntity.map(({ name, acceptedAnswer }) => [name, acceptedAnswer.text])).toEqual(
      page.questions.map(({ question, answer }) => [question, withoutBackticks(answer)]),
    );
    for (const { question } of page.questions) expect(html).toContain(`<h3>${question}</h3>`);
  });

  test("has structured data whose references all resolve", async () => {
    const graph = graphOf(await read(file));
    const ids = new Set(graph.map((node) => node["@id"]));
    const references = [...JSON.stringify(graph).matchAll(/\{"@id":"([^"]+)"\}/g)].map((match) => match[1] ?? "");
    expect(references.length).toBeGreaterThan(0);
    expect(references.filter((id) => !ids.has(id))).toEqual([]);
  });
});

test("the sitemap lists exactly the pages to index", async () => {
  const xml = await read("sitemap.xml");
  const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(locations).toEqual(PAGES.map(({ path }) => ORIGIN + path));
  expect(xml).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  expect(metaContent(await read("404.html"), "name", "robots")).toBe("noindex");
});

test("robots.txt lets every crawler in and names the sitemap", async () => {
  const robots = await read("robots.txt");
  expect(robots).toContain("User-agent: *\nAllow: /\n");
  expect(robots).not.toContain("Disallow");
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
});

test("llms.txt describes both projects and answers the questions", async () => {
  const llms = await read("llms.txt");
  expect(llms).toStartWith("# HamCache\n\n> ");
  expect(llms).toContain(`](${AXUM_AUTODOC.url})`);
  expect(llms).toContain(`](${PIRAP.url})`);
  for (const { question } of PAGES[0].questions) expect(llms).toContain(`### ${question}`);
});

type Theme = Record<string, string>;

async function themes(): Promise<{ light: Theme; dark: Theme }> {
  const css = await Bun.file(`${import.meta.dir}/../src/style.css`).text();
  const colorsIn = (selector: string): Theme => {
    const block = css.split(`\n${selector} {`)[1]?.split("\n}")[0] ?? "";
    return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((match) => [match[1], match[2]]));
  };
  const light = colorsIn(":root");
  return { light, dark: { ...light, ...colorsIn(':root[data-theme="dark"]') } };
}

function luminance(color: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (red ?? NaN) + 0.7152 * (green ?? NaN) + 0.0722 * (blue ?? NaN);
}

function contrast(first: string, second: string): number {
  const [darker, lighter] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return ((lighter ?? NaN) + 0.05) / ((darker ?? NaN) + 0.05);
}

test("text is readable on its background in both themes", async () => {
  const pairs = [
    ["ink", "sky"], ["ink", "page"], ["ink", "card"], ["ink", "proof"],
    ["muted", "page"], ["muted", "card"], ["muted", "proof"],
    ["link", "card"], ["link", "page"], ["green", "card"], ["amber", "card"],
    ["button-text", "button"], ["button-text", "button-hover"],
  ] as const;
  const { light, dark } = await themes();
  expect(dark.page).not.toBe(light.page);
  const unreadable = [light, dark].flatMap((theme) =>
    pairs.filter(([text, background]) => !(contrast(theme[text] ?? "", theme[background] ?? "") >= 4.5)),
  );
  expect(unreadable).toEqual([]);
});

test("the light theme is the default, whatever the system prefers", async () => {
  const html = await read("index.html");
  expect(html).not.toContain("prefers-color-scheme");
  expect(elements(html).find(({ tag }) => tag === "html")?.attributes).not.toHaveProperty("data-theme");
});
