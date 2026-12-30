import { expect, test } from "bun:test";
import worker from "../workers/www-redirect/worker.ts";

test.each([
  ["https://www.pirap.hamcache.work/", "https://pirap.hamcache.work/"],
  ["http://www.axum-autodoc.hamcache.work/guide/?q=a%20b&x=1", "https://axum-autodoc.hamcache.work/guide/?q=a%20b&x=1"],
  ["https://www.pirap.hamcache.work//example.com/www.", "https://pirap.hamcache.work//example.com/www."],
])("%s redirects to %s", (from, to) => {
  const response = worker.fetch(new Request(from));
  expect(response.status).toBe(301);
  expect(response.headers.get("location")).toBe(to);
});
