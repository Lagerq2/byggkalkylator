import type { APIRoute } from "astro";
import { adConfig } from "../integrations/adsense/config";
export const GET: APIRoute = ({ site }) =>
  new Response(adConfig(site).txt, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
