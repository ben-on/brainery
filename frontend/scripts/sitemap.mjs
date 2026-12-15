import { loadEnv } from "vite";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";

const env = loadEnv("production", process.cwd(), "");
const siteUrl =
  process.env.SITE_URL || env.SITE_URL || "http://localhost:5173/";
const url = new URL(siteUrl);
if (!["http:", "https:"].includes(url.protocol) || url.search || url.hash)
  throw new Error(
    "SITE_URL must be an HTTP(S) website URL without query or fragment",
  );
url.pathname = url.pathname.replace(/\/+$/, "") + "/";
const paths = [
  "",
  "about",
  "who-we-are",
  "program",
  "curriculum",
  "brain-gym",
  "apply",
  "contact",
  "privacy",
];
const xmlEscape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map(
        (path) => `<url><loc>${xmlEscape(new URL(path, url).href)}</loc></url>`,
      )
      .join("") +
    "</urlset>\n",
);
writeFileSync(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", url).href}\n`,
);
// Pages has no SPA rewrites. Real entry files make direct visits and refreshes work.
for (const path of paths.filter(Boolean)) {
  mkdirSync(`dist/${path}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${path}/index.html`);
}
copyFileSync("dist/index.html", "dist/404.html");
writeFileSync("dist/.nojekyll", "");
console.log(`Prepared static routes and sitemap for ${url.href}`);
