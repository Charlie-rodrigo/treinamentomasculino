/** Converts a shared video link into a URL that can play inside the platform. */
export function toEmbedUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  const host = url.hostname.replace(/^www\./, "");
  if (host === "drive.google.com") {
    const id = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? url.searchParams.get("id");
    return id ? `https://drive.google.com/file/d/${id}/preview` : null;
  }
  if (host === "youtu.be" || host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
    const id = host === "youtu.be"
      ? url.pathname.split("/").filter(Boolean)[0]
      : url.searchParams.get("v") ?? url.pathname.match(/\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
    if (!id) return null;
    const embed = new URL(`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`);
    // Keep the official player and its controls while reducing external suggestions and overlays.
    embed.searchParams.set("controls", "1");
    embed.searchParams.set("rel", "0");
    embed.searchParams.set("modestbranding", "1");
    embed.searchParams.set("playsinline", "1");
    embed.searchParams.set("iv_load_policy", "3");
    return embed.toString();
  }
  if (host === "vimeo.com") {
    const id = url.pathname.match(/\/(\d+)/)?.[1];
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }
  if (url.protocol === "https:") return value;
  return null;
}
