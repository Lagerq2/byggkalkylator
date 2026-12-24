// Applies only to immutable Astro HTML assets. Never interpolate request data into HTML.
export default {
  async fetch(
    request: Request,
    env: { ASSETS: { fetch: (request: Request) => Promise<Response> } },
  ) {
    const response = await env.ASSETS.fetch(request);
    if (
      response.status !== 200 ||
      request.method !== "GET" ||
      !response.headers.get("content-type")?.startsWith("text/html")
    )
      return response;
    const html = await response.text();
    const headers = new Headers(response.headers);
    for (const name of [
      "content-length",
      "content-encoding",
      "etag",
      "last-modified",
    ])
      headers.delete(name);
    if (!html.includes("data-ads-origin="))
      return new Response(html, { headers });
    const nonce = crypto.randomUUID().replaceAll("-", "");
    headers.set("Cache-Control", "private, no-store");
    headers.set(
      "Content-Security-Policy",
      `object-src 'none'; script-src 'nonce-${nonce}' 'strict-dynamic' https:; base-uri 'none'; frame-ancestors 'none'`,
    );
    return new Response(
      html.replace(/<script(?=[\s>])/g, '<script nonce="' + nonce + '"'),
      { headers },
    );
  },
};
