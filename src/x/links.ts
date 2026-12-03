const STATUS_PATH = /^\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;

const GROK_BOT_PROMPT = "https://cursor.com/grok-bot/link/v1/prompt";

export function statusUrl(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href, "https://x.com");
  } catch {
    return null;
  }
  if (!["x.com", "twitter.com", "www.x.com", "www.twitter.com"].includes(url.hostname)) return null;
  const match = STATUS_PATH.exec(url.pathname);
  if (!match) return null;
  return `https://x.com/${match[1]}/status/${match[2]}`;
}

export function grokBotLink(text: string): string {
  return `${GROK_BOT_PROMPT}?text=${encodeURIComponent(text)}`;
}
