import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const css = readFileSync(
  fileURLToPath(new URL("../../../../reference/react-oidc/auth.css", import.meta.url)),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");

const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selector: selector.trim(),
  body,
}));
const setsColor = (body: string) => /(^|[;\s])color\s*:/.test(body);

// The login page is light whatever the host app's theme. A light background without a text
// colour inherits the host's, which in dark mode is near-white on white.
test("every login rule that sets a background also sets its text colour", () => {
  const withBackground = rules.filter((r) => /background\s*:/.test(r.body) && !r.selector.includes(":hover"));
  expect(withBackground.length).toBeGreaterThan(0);
  expect(withBackground.filter((r) => !setsColor(r.body)).map((r) => r.selector)).toEqual([]);
});

test("the title sets its own colour, so a host h1 rule cannot fade it", () => {
  const title = rules.find((r) => r.selector.endsWith(".auth-login__title"));
  expect(title && setsColor(title.body)).toBe(true);
});
