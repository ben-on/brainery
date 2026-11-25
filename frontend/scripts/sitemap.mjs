import { writeFileSync } from "node:fs";
const base = process.env.SITE_URL || "http://localhost:5173";
const url = new URL(base);
if (!["http:", "https:"].includes(url.protocol))
  throw new Error("SITE_URL must be an HTTP(S) origin");
const paths = [
  "/",
  "/about",
  "/program",
  "/curriculum",
  "/brain-gym",
  "/apply",
  "/contact",
  "/privacy",
];
writeFileSync(
  "public/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map(
        (p) =>
          "<url><loc>" +
          new URL(p, url.origin).href.replaceAll("&", "&amp;") +
          "</loc></url>",
      )
      .join("") +
    "</urlset>",
);
