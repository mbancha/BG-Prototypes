import { chromium } from "playwright";
import { preview } from "vite";

export async function withBrowser(check) {
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  try {
    const { port } = server.httpServer.address();
    const browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    });
    try {
      await check(browser, `http://127.0.0.1:${port}/`);
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise((resolve, reject) => {
      server.httpServer.close((error) => error ? reject(error) : resolve());
    });
  }
}
