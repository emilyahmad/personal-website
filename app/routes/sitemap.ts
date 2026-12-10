import { pages, SITE_URL } from "../data/pages";

/** /sitemap.xml: the list of pages for search engines, written at build time. */
export function loader() {
  const urls = ["/", ...pages.map((p) => p.path)].map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
