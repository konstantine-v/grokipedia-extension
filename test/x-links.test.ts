import { expect, test } from "bun:test";
import { grokBotLink, statusUrl } from "../src/x/links";

test("statusUrl normalizes relative and twitter.com links", () => {
  expect(statusUrl("/X/status/2126032940035445011")).toBe("https://x.com/X/status/2126032940035445011");
  expect(statusUrl("https://twitter.com/jack/status/20/")).toBe("https://x.com/jack/status/20");
});

test("statusUrl drops query and hash", () => {
  expect(statusUrl("https://x.com/X/status/1?s=20#m")).toBe("https://x.com/X/status/1");
});

test("statusUrl rejects non-status links", () => {
  expect(statusUrl("/X")).toBeNull();
  expect(statusUrl("/X/status/1/analytics")).toBeNull();
  expect(statusUrl("/X/status/abc")).toBeNull();
  expect(statusUrl("https://example.com/X/status/1")).toBeNull();
});

test("grokBotLink encodes the post url", () => {
  expect(grokBotLink("https://x.com/X/status/1")).toBe(
    "https://cursor.com/grok-bot/link/v1/prompt?text=https%3A%2F%2Fx.com%2FX%2Fstatus%2F1",
  );
});
