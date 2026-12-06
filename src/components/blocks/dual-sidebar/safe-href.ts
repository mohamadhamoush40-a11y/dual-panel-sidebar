/** Allow relative paths, http(s) and mailto; anything else becomes "#". */
export function safeHref(href: string): string {
  const h = href.trim();
  if (h.startsWith("/") || h.startsWith("#") || h.startsWith("?")) return h;
  if (/^(https?:|mailto:)/i.test(h)) return h;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(h)) return h;
  return "#";
}
