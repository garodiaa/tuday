import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";
import { cwd } from "node:process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { content } from "./src/lib/landingContent.js";

const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const section = (title, body) => `<section><h2>${escapeHtml(title)}</h2>${body}</section>`;
const publicContent = ({ hero, marks, overview, steps, faq, privacy, otherLanguage }) => `<!-- tuday-public-start -->
  <img src="/pwa-192x192.png" width="80" height="80" alt="Tuday logo" />
  <a href="${otherLanguage.path}" hreflang="${otherLanguage.code}" lang="${otherLanguage.code}">${otherLanguage.label}</a>
  <h1>${escapeHtml(hero.title)}</h1>
  <p>${escapeHtml(hero.text)}</p>
  ${section(marks.title, `<p>${escapeHtml(marks.text)}</p>` + marks.items.map(({ title, text }) => `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p>`).join("\n"))}
  ${section(overview.title, `<p>${escapeHtml(overview.text)}</p>`)}
  ${section(steps.title, `<ol>${steps.items.map(({ title, text }) => `<li><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></li>`).join("\n")}</ol>`)}
  <a href="${privacy.path}">${escapeHtml(privacy.link)}</a>
  ${section(faq.title, faq.items.map(({ question, answer }) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join("\n"))}
  <!-- tuday-public-end -->`;

const privacyContent = ({ privacy, homePath }) => `
  <a href="${homePath}">${escapeHtml(privacy.home)}</a>
  <h1>${escapeHtml(privacy.title)}</h1>
  <p>${escapeHtml(privacy.intro)}</p>
  ${privacy.sections.map(({ title, items }) => section(title, `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`)).join("\n")}
  <p>${escapeHtml(privacy.updated)}</p>`;

// Files served at addresses other than "/"; vercel.json maps each address to its file.
const staticPages = [
  { file: "bn.html", language: "bn", page: "home" },
  { file: "privacy.html", language: "en", page: "privacy" },
  { file: "bn-privacy.html", language: "bn", page: "privacy" },
];
const pagePath = (language, page) => (page === "privacy" ? content[language].privacy.path : content[language].homePath);

// Turns the finished English homepage into another public page, so search engines
// and link previews get its content without running JavaScript.
function toStaticPage(html, siteUrl, { file, language, page }) {
  const replace = (from, to) => {
    if (!html.includes(from)) throw new Error(`Couldn't build ${file}: "${from.slice(0, 60)}" is missing from index.html.`);
    html = html.replaceAll(from, to);
  };
  const { en } = content;
  const text = content[language];
  const { title, description, sharing = description } = page === "privacy" ? text.privacy.meta : text.meta;
  replace('<html lang="en">', `<html lang="${language}">`);
  replace(`content="${en.meta.description}"`, `content="${escapeHtml(description)}"`);
  replace(`content="${en.meta.sharing}"`, `content="${escapeHtml(sharing)}"`);
  replace(`<title>${en.meta.title}</title>`, `<title>${escapeHtml(title)}</title>`);
  replace(`content="${en.meta.title}"`, `content="${escapeHtml(title)}"`);
  replace(`rel="canonical" href="${siteUrl}/"`, `rel="canonical" href="${siteUrl}${pagePath(language, page)}"`);
  replace(`property="og:url" content="${siteUrl}/"`, `property="og:url" content="${siteUrl}${pagePath(language, page)}"`);
  if (page !== "home") {
    replace(`hreflang="en" href="${siteUrl}/"`, `hreflang="en" href="${siteUrl}${pagePath("en", page)}"`);
    replace(`hreflang="x-default" href="${siteUrl}/"`, `hreflang="x-default" href="${siteUrl}${pagePath("en", page)}"`);
    replace(`hreflang="bn" href="${siteUrl}/bn"`, `hreflang="bn" href="${siteUrl}${pagePath("bn", page)}"`);
  }
  const start = html.indexOf("<!-- tuday-public-start -->");
  const endMarker = "<!-- tuday-public-end -->";
  const end = html.indexOf(endMarker);
  if (start < 0 || end < 0) throw new Error(`Couldn't build ${file}: public content is missing.`);
  return html.slice(0, start) + (page === "privacy" ? privacyContent : publicContent)(text) + html.slice(end + endMarker.length);
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), "");
  const configuredUrl = env.VITE_SITE_URL?.trim() || "https://tudayy.vercel.app";
  const siteUrl = configuredUrl ? new URL(configuredUrl).origin : null;
  if (siteUrl && !siteUrl.startsWith("https://")) {
    throw new Error("VITE_SITE_URL must be your public HTTPS domain.");
  }
  return {
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  plugins: [
    react(),
    {
      name: "tuday-search-metadata",
      transformIndexHtml(html) {
        if (!siteUrl) return [];
        return {
          html: html.replace("<!-- tuday-public-content -->", () => publicContent(content.en)),
          tags: [
          { tag: "link", attrs: { rel: "canonical", href: `${siteUrl}/` }, injectTo: "head" },
          { tag: "link", attrs: { rel: "alternate", hreflang: "en", href: `${siteUrl}/` }, injectTo: "head" },
          { tag: "link", attrs: { rel: "alternate", hreflang: "bn", href: `${siteUrl}/bn` }, injectTo: "head" },
          { tag: "link", attrs: { rel: "alternate", hreflang: "x-default", href: `${siteUrl}/` }, injectTo: "head" },
          { tag: "meta", attrs: { property: "og:url", content: `${siteUrl}/` }, injectTo: "head" },
          { tag: "meta", attrs: { property: "og:image", content: `${siteUrl}/pwa-512x512.png` }, injectTo: "head" },
          { tag: "meta", attrs: { name: "twitter:image", content: `${siteUrl}/pwa-512x512.png` }, injectTo: "head" },
          {
            tag: "script",
            attrs: { type: "application/ld+json" },
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Tuday",
              url: `${siteUrl}/`,
              image: `${siteUrl}/pwa-512x512.png`,
              applicationCategory: "EducationalApplication",
              operatingSystem: "Web",
              description: "A teaching calendar for private tutors to track classes, tuition payments, and student notes.",
            }).replace(/</g, "\\u003c"),
            injectTo: "head",
          },
          ],
        };
      },
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ""}` });
        if (siteUrl) {
          const escapedUrl = siteUrl.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
          this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["home", "privacy"].flatMap((page) => ["en", "bn"].map((language) => `<url><loc>${escapedUrl}${pagePath(language, page)}</loc></url>`)).join("")}</urlset>\n` });
        } else {
          this.warn("Set VITE_SITE_URL to enable the canonical URL, sitemap, and absolute sharing images.");
        }
      },
      async writeBundle({ dir }) {
        const html = await readFile(join(dir, "index.html"), "utf8");
        await Promise.all(staticPages.map((page) => writeFile(join(dir, page.file), toStaticPage(html, siteUrl, page))));
      },
    },
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        // These are public documents, not React routes. Serve them from the network.
        navigateFallbackDenylist: [/^\/sitemap\.xml(?:\?|$)/, /^\/robots\.txt(?:\?|$)/],
      },
      includeAssets: ["favicon.png", "apple-touch-icon.png"],
      manifest: {
        id: "/",
        start_url: "/",
        scope: "/",
        lang: "en",
        name: "Tuday",
        short_name: "Tuday",
        description:
          "A daily workspace for private tutors. Make Every Teaching Day Count.",
        theme_color: "#f5f5f5",
        background_color: "#f5f5f5",
        display: "standalone",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  define: {
    // Compatibility shim: prefer `import.meta.env` in Vite code.
    "process.env": {},
  },
  };
});
