import { expect, test } from "vitest";
import html from "../index.html?raw";

test("the document has a mount point and connects to its application entry", () => {
  expect(html).toContain('<div id="root"></div>');
  expect(html).toContain('src="/src/main.tsx"');
});
