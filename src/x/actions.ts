import { showToast } from "../content/toast";
import { grokBotLink, statusUrl } from "./links";

const POLL_MS = 100;
const POLL_TIMEOUT_MS = 5000;

const PANEL_OPENERS = [
  '[data-testid="GrokDrawer"] button',
  '[data-testid="GrokDrawer"]',
  'nav a[href="/i/grok"]',
  'header a[href="/i/grok"]',
];

const COMPOSER_SELECTOR = 'textarea, [contenteditable="true"][role="textbox"], [contenteditable="true"]';
const COMPOSER_LABEL = /grok|ask anything/i;
const NEW_CHAT_LABEL = /new chat/i;
const NEW_CHAT_MAX_DEPTH = 10;

export function postUrl(article: HTMLElement): string | null {
  const links = [...article.querySelectorAll("a[href]")].filter(
    (link): link is HTMLAnchorElement => link instanceof HTMLAnchorElement && link.closest("article") === article,
  );
  const timestamped = links.find((link) => link.querySelector("time") && statusUrl(link.href));
  if (timestamped) return statusUrl(timestamped.href);
  for (const link of links) {
    const url = statusUrl(link.href);
    if (url) return url;
  }
  return statusUrl(location.href);
}

export function pointerClick(target: HTMLElement): void {
  const init = { bubbles: true, cancelable: true, composed: true, button: 0, view: window };
  const pointer = { ...init, pointerId: 1, pointerType: "mouse", isPrimary: true };
  target.dispatchEvent(new PointerEvent("pointerdown", pointer));
  target.dispatchEvent(new MouseEvent("mousedown", init));
  target.dispatchEvent(new PointerEvent("pointerup", pointer));
  target.dispatchEvent(new MouseEvent("mouseup", init));
  target.dispatchEvent(new MouseEvent("click", init));
}

export function sendToGrokBot(url: string): void {
  window.open(grokBotLink(url), "_blank", "noopener");
}

export async function sendToGrok(url: string): Promise<void> {
  let composer = findComposer();
  if (!composer) {
    const opener = findPanelOpener();
    if (opener) pointerClick(opener);
    composer = await waitFor(findComposer);
  }
  if (!composer) {
    await copyFallback(url);
    return;
  }

  const newChat = findNewChat(composer);
  if (newChat) {
    pointerClick(newChat);
    composer = (await waitFor(findComposer)) ?? composer;
  }

  composer.focus();
  if (!document.execCommand("insertText", false, `${url} `)) {
    await copyFallback(url);
  }
}

function isVisible(node: Element): node is HTMLElement {
  return node instanceof HTMLElement && node.getClientRects().length > 0;
}

function labelOf(node: HTMLElement): string {
  return [node.ariaLabel, node.getAttribute("placeholder"), node.dataset.placeholder].filter(Boolean).join(" ");
}

function findComposer(): HTMLElement | null {
  const candidates = [...document.querySelectorAll(COMPOSER_SELECTOR)].filter(isVisible);
  return (
    candidates.find((node) => node.closest('[data-testid^="Grok"]')) ??
    candidates.find((node) => COMPOSER_LABEL.test(labelOf(node))) ??
    null
  );
}

function findPanelOpener(): HTMLElement | null {
  for (const selector of PANEL_OPENERS) {
    const node = document.querySelector(selector);
    if (node && isVisible(node)) return node;
  }
  return null;
}

function findNewChat(composer: HTMLElement): HTMLElement | null {
  let scope: HTMLElement | null = composer.parentElement;
  for (let depth = 0; scope && scope !== document.body && depth < NEW_CHAT_MAX_DEPTH; depth++) {
    const button = [...scope.querySelectorAll("button, a[role='button']")]
      .filter(isVisible)
      .find((node) => NEW_CHAT_LABEL.test(node.ariaLabel ?? node.textContent ?? ""));
    if (button) return button;
    if (scope.matches('[role="dialog"], aside, [data-testid^="Grok"]')) return null;
    scope = scope.parentElement;
  }
  return null;
}

async function waitFor<T>(find: () => T | null): Promise<T | null> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  for (;;) {
    const found = find();
    if (found) return found;
    if (Date.now() >= deadline) return null;
    await new Promise((resolve) => window.setTimeout(resolve, POLL_MS));
  }
}

async function copyFallback(url: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(url);
    showToast("Couldn't open Grok. Post link copied to clipboard.");
  } catch {
    showToast("Couldn't open Grok.");
  }
}
