import assert from "node:assert/strict";
import { withBrowser } from "./browser.mjs";

await withBrowser(async (browser, url) => {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto(url);
  assert.ok(response?.ok(), "The production document must load");
  await page.locator("#root").waitFor({ state: "attached" });
  assert.deepEqual(errors, []);
});
console.log("Production document opened in Chromium.");
