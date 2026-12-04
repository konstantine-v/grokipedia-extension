import { grokBotIcon, grokIcon } from "./content/icons";
import { pointerClick, postUrl, sendToGrok, sendToGrokBot } from "./x/actions";
import { closeMenu, isMenuOpenFor, openMenu } from "./x/menu";

const INTERCEPTED = ["pointerdown", "mousedown", "pointerup", "mouseup", "click"];
const GROK_LABEL = /grok/i;

let bypass: HTMLElement | null = null;

function grokButton(target: EventTarget | null): { button: HTMLElement; article: HTMLElement } | null {
  if (!(target instanceof Element)) return null;
  const button = target.closest('button, [role="button"]');
  if (!(button instanceof HTMLElement) || button.closest(".gpx-x-menu")) return null;
  const article = button.closest("article");
  if (!article) return null;
  const isGrok = button.querySelector('use[href*="grok" i], svg[data-icon*="grok" i]') || GROK_LABEL.test(button.ariaLabel ?? "");
  return isGrok ? { button, article } : null;
}

function replayNative(button: HTMLElement): void {
  bypass = button;
  try {
    pointerClick(button);
  } finally {
    bypass = null;
  }
}

function toggleMenu(button: HTMLElement, article: HTMLElement): void {
  if (isMenuOpenFor(button)) {
    closeMenu();
    return;
  }
  openMenu(button, [
    {
      label: "Send to Grok",
      icon: grokIcon,
      run: () => {
        const url = postUrl(article);
        if (url) void sendToGrok(url);
      },
    },
    { label: "Is this true?", icon: grokIcon, run: () => replayNative(button) },
    {
      label: "Send to Grok Bot",
      icon: grokBotIcon,
      run: () => {
        const url = postUrl(article);
        if (url) sendToGrokBot(url);
      },
    },
  ]);
}

function intercept(event: Event): void {
  const hit = grokButton(event.target);
  if (!hit || hit.button === bypass) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.type === "click") toggleMenu(hit.button, hit.article);
}

function interceptKey(event: KeyboardEvent): void {
  if (event.key !== "Enter" && event.key !== " ") return;
  const hit = grokButton(event.target);
  if (!hit || hit.button === bypass) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  toggleMenu(hit.button, hit.article);
}

for (const type of INTERCEPTED) window.addEventListener(type, intercept, true);
window.addEventListener("keydown", interceptKey, true);
