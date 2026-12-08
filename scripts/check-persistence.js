const puppeteer = require('puppeteer-core');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'http://localhost:3111';

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900 });
  await page.goto(URL, { waitUntil: 'networkidle0' });

  const read = () =>
    page.evaluate(() => {
      const label = [...document.querySelectorAll('span')].find((s) =>
        /^Karte \d+ von \d+$/.test(s.textContent.trim())
      );
      return {
        label: label ? label.textContent.trim() : null,
        seen: (() => {
          const s = [...document.querySelectorAll('span')].find((e) =>
            /aufgedeckt$/.test(e.textContent.trim())
          );
          return s ? s.textContent.trim() : null;
        })(),
        stored: window.localStorage.getItem('wortschatz.progress.v1'),
      };
    });

  console.log('fresh visit      ', JSON.stringify(await read()));

  for (let i = 0; i < 2; i += 1) {
    await page.keyboard.press('ArrowRight');
    await new Promise((r) => setTimeout(r, 120));
  }
  await page.keyboard.press('Space');
  await new Promise((r) => setTimeout(r, 200));
  console.log('after 2 next+flip', JSON.stringify(await read()));

  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 300));
  console.log('after reload     ', JSON.stringify(await read()));

  const shot = 'docs/screenshot-day2.png';
  await page.screenshot({ path: shot, fullPage: false });
  console.log('screenshot       ', shot);

  await browser.close();
})().catch((e) => {
  console.error('FAILED', e.message);
  process.exit(1);
});
