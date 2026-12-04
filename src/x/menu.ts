import { el } from "../content/dom";

export type MenuItem = { label: string; icon: () => SVGSVGElement; run: () => void };

const MENU_GAP_PX = 6;

let current: { node: HTMLElement; anchor: HTMLElement; teardown: () => void } | null = null;

export function closeMenu(): void {
  if (!current) return;
  current.teardown();
  current.node.remove();
  current = null;
}

export function isMenuOpenFor(anchor: HTMLElement): boolean {
  return current?.anchor === anchor;
}

export function openMenu(anchor: HTMLElement, items: readonly MenuItem[]): void {
  closeMenu();

  const menu = el("div", "gpx-x-menu");
  menu.role = "menu";

  for (const item of items) {
    const button = el("button", "gpx-x-menu-item");
    button.type = "button";
    button.role = "menuitem";
    button.append(item.icon(), el("span", "gpx-x-menu-item-label", item.label));
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      closeMenu();
      item.run();
    });
    menu.append(button);
  }

  document.body.append(menu);
  position(menu, anchor);

  const buttons = [...menu.querySelectorAll("button")];
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeMenu();
      anchor.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const index = buttons.findIndex((b) => b === document.activeElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    buttons[(index + step + buttons.length) % buttons.length]?.focus();
  };
  const onPointerdown = (event: PointerEvent) => {
    if (event.target instanceof Node && (menu.contains(event.target) || anchor.contains(event.target))) return;
    closeMenu();
  };
  const onScroll = () => closeMenu();

  document.addEventListener("keydown", onKeydown, true);
  document.addEventListener("pointerdown", onPointerdown, true);
  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("popstate", onScroll);

  current = {
    node: menu,
    anchor,
    teardown: () => {
      document.removeEventListener("keydown", onKeydown, true);
      document.removeEventListener("pointerdown", onPointerdown, true);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("popstate", onScroll);
    },
  };

  buttons[0]?.focus();
}

function position(menu: HTMLElement, anchor: HTMLElement): void {
  const rect = anchor.getBoundingClientRect();
  const width = menu.offsetWidth;
  const height = menu.offsetHeight;
  const left = Math.min(Math.max(8, rect.right - width), window.innerWidth - width - 8);
  const below = rect.bottom + MENU_GAP_PX;
  const top = below + height > window.innerHeight ? rect.top - height - MENU_GAP_PX : below;
  menu.style.left = `${left}px`;
  menu.style.top = `${Math.max(8, top)}px`;
}
