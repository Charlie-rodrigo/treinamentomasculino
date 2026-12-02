export function pageHead(title: string, description: string) {
  return { meta: [
    { title: `${title} — Versão Lapidada` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Versão Lapidada` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] };
}