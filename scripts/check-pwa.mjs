import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { preview } from "vite";
import { chromium } from "@playwright/test";

// Test the production service worker; Vite's development server does not run it.
const server = await preview({ preview: { host: "127.0.0.1", port: 4175, strictPort: true } });
let browser;
try {
  browser = await chromium.launch({ channel: "msedge" });
  const context = await browser.newContext();
  // Keep this check local: do not send analytics or contact Firebase.
  await context.route(/https:\/\//, (route) => route.abort());
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4175/");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  for (const path of ["/sitemap.xml", "/sitemap.xml?check=1", "/robots.txt"]) {
    const response = await page.goto(`http://127.0.0.1:4175${path}`);
    assert.equal(response.status(), 200);
    const body = await response.text();
    if (path.startsWith("/sitemap.xml")) {
      assert.match(response.headers()["content-type"], /xml/);
      assert.match(body, /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
    } else {
      assert.match(response.headers()["content-type"], /text\/plain/);
      assert.match(body, /Sitemap: https:\/\//);
    }
    assert.doesNotMatch(body, /<div id="root">/);
  }
  const chunk = (await readdir("dist/assets")).find((name) => /^WorkspacePage-.*\.js$/.test(name));
  assert.ok(chunk, "The workspace should be a separate file from the welcome page.");
  await context.setOffline(true);
  const response = await page.goto("http://127.0.0.1:4175/");
  assert.equal(response.status(), 200);
  assert.match(await response.text(), /<div id="root">/);
  const bangla = await page.goto("http://127.0.0.1:4175/bn");
  assert.match(await bangla.text(), /<html lang="bn">/);
  await page.getByRole("link", { name: "English" }).waitFor();
  await page.goto("http://127.0.0.1:4175/bn/privacy");
  await page.getByRole("heading", { level: 1, name: "আপনার রেকর্ড আপনারই" }).waitFor();
  // The separately loaded workspace must also be available offline.
  assert.equal(await page.evaluate(async (url) => typeof (await import(url)).default, `/assets/${chunk}`), "function");
  console.log("Passed: sitemap and robots bypass the active service worker; the app shell, Bangla pages, and workspace still open offline.");
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
}
