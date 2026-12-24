import { pages } from "../content/pages";
import { tools } from "../config/calculators";
import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      [
        "",
        ...tools.map((t) => "kalkylatorer/" + t.slug + "/"),
        ...Object.keys(pages).map((p) => p + "/"),
      ]
        .map((path) => "<url><loc>" + new URL(path, site) + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
