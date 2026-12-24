export const hashPrefix = "#projekt=";
export function shareUrl(url: string, json: string) {
  const link = new URL(url);
  link.hash = hashPrefix + encodeURIComponent(json);
  return link.href;
}
