import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";
import { cwd } from "node:process";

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
      transformIndexHtml() {
        if (!siteUrl) return [];
        return [
          { tag: "link", attrs: { rel: "canonical", href: `${siteUrl}/` }, injectTo: "head" },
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
        ];
      },
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "robots.txt", source: `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ""}` });
        if (siteUrl) {
          const escapedUrl = siteUrl.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
          this.emitFile({ type: "asset", fileName: "sitemap.xml", source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapedUrl}/</loc></url></urlset>\n` });
        } else {
          this.warn("Set VITE_SITE_URL to enable the canonical URL, sitemap, and absolute sharing images.");
        }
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
