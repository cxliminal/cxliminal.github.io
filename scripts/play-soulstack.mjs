// Build first. Exercise the deployed HTML and its hashed assets without requests to an external service.
import assert from 'node:assert/strict';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const { PLAYWRIGHT_MODULE, PW_BROWSER = 'chromium', PW_CHROME } = process.env;
const playwright = await import(PLAYWRIGHT_MODULE || 'playwright');
const browser = await playwright[PW_BROWSER].launch(PW_CHROME ? { executablePath: PW_CHROME } : {});
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const origin = 'https://portfolio.invalid';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
};

try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 320 ? 568 : 860 },
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      const file = resolve(root, '.' + decodeURIComponent(url.pathname).replace(/\/$/, '/index.html'));
      if (url.origin !== origin || !file.startsWith(resolve(root) + sep)) return route.abort();
      return route.fulfill({ path: file, contentType: types[extname(file)] || 'application/octet-stream' });
    });
    await page.goto(origin + '/soulstack/');
    const buttons = page.locator('.choices a');
    assert.equal(await buttons.count(), 7);
    const enlarge = page.locator('#enlarge');
    await buttons.last().click();
    await enlarge.focus();
    await page.keyboard.press('Enter');
    await page.locator('#viewer[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#viewer[open]').waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'enlarge');
    // close() hides the dialog synchronously. Its close event runs later.
    // A focus change in that gap must not be undone by the deferred listener.
    for (const destination of [0, 6, 2]) {
      await enlarge.click();
      const focused = await page.evaluate(
        (index) =>
          new Promise((resolve) => {
            const viewer = document.querySelector('#viewer');
            const links = Array.from(document.querySelectorAll('.choices a'));
            viewer.addEventListener('close', () => resolve(links.indexOf(document.activeElement)), { once: true });
            viewer.querySelector('button').click();
            links[index].focus();
          }),
        destination
      );
      assert.equal(focused, destination, 'closing the viewer stole focus at width ' + width);
      await page.keyboard.press('ArrowRight');
      const next = (destination + 1) % 7;
      assert.equal(await buttons.nth(next).getAttribute('aria-current'), 'true');
      assert.equal(await buttons.nth(next).evaluate((e) => document.activeElement === e), true);
      assert.equal(await enlarge.getAttribute('href'), await buttons.nth(next).evaluate((e) => e.href));
      await page.keyboard.press('ArrowLeft');
      assert.equal(await buttons.nth(destination).getAttribute('aria-current'), 'true');
    }
    assert.deepEqual(errors, []);
    console.log(PW_BROWSER, width, 'dialog focus, fast close, keyboard, wrap and reverse OK');
    await page.close();
  }
} finally {
  await browser.close();
}
