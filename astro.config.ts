import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import { readFileSync } from "node:fs";
import { SITE } from "./src/config";

// The sitemap is written after the pages, so the built HTML can say which
// pages are hidden from search engines and when each post last changed.
const builtPage = (url: string) =>
  readFileSync(
    new URL(`./dist${new URL(url).pathname}index.html`, import.meta.url),
    "utf8"
  );
const metaTime = (html: string, name: string) =>
  html.match(
    new RegExp(`property="article:${name}_time" content="([^"]+)"`)
  )?.[1];

// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  redirects: { "/til": "/posts/" },
  integrations: [
    sitemap({
      filter: page =>
        !page.endsWith("/search/") &&
        (SITE.showArchives || !page.endsWith("/archives/")) &&
        !builtPage(page).includes('name="robots" content="noindex'),
      serialize: item => {
        const html = builtPage(item.url);
        const lastmod =
          metaTime(html, "modified") ?? metaTime(html, "published");
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkToc, [remarkCollapse, { test: "Table of contents" }]],
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "github-light-high-contrast", dark: "night-owl" },
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss()] as any[],
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  image: {
    // Used for all Markdown images; not configurable per-image
    // Used for all `<Image />` and `<Picture />` components unless overridden with a prop
    experimentalLayout: "responsive",
  },
  experimental: {
    svg: true,
    responsiveImages: true,
    preserveScriptOrder: true,
  },
});
