import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const DOCS_DIR = path.resolve('docs');

if (!fs.existsSync(DOCS_DIR)) {
  fs.mkdirSync(DOCS_DIR, { recursive: true });
}

async function capture() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1280, height: 860, deviceScaleFactor: 2 },
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  
  // 1. Seed demo data first via backend
  try {
    await fetch('http://localhost:5050/api/stats/seed-demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'default_user' }),
    });
    console.log('Seeded demo data for rich screenshots.');
  } catch (e) {
    console.log('Demo seed bypassed:', e.message);
  }

  // 2. Open Timer page
  console.log('Capturing Timer Screen...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#start-timer-btn', { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(DOCS_DIR, 'timer-screen.png') });

  // 3. Trigger Break Overlay
  console.log('Capturing Break Overlay...');
  await page.waitForSelector('#trigger-break-now-btn', { timeout: 5000 });
  await page.click('#trigger-break-now-btn');
  await page.waitForSelector('.break-card', { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(DOCS_DIR, 'break-overlay.png') });

  // 4. Reload and go to Forest Garden Tab
  console.log('Capturing Forest & Garden View...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#nav-forest-tab', { timeout: 5000 });
  await page.click('#nav-forest-tab');
  await page.waitForSelector('.garden-day-card', { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(DOCS_DIR, 'forest-garden.png') });

  // 5. Go to Weekly Report Tab
  console.log('Capturing Weekly Compliance Report...');
  await page.waitForSelector('#nav-report-tab', { timeout: 5000 });
  await page.click('#nav-report-tab');
  await page.waitForSelector('.daily-log-table', { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(DOCS_DIR, 'weekly-report.png') });

  console.log('All 4 screenshots captured successfully in docs/!');
  await browser.close();
}

capture().catch((err) => {
  console.error('Error capturing screenshots:', err);
  process.exit(1);
});
