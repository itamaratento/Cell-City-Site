import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { buildArtHtml } from './templates.mjs';

const execFileAsync = promisify(execFile);

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/snap/bin/chromium',
].filter(Boolean);

export function findChromeExecutable() {
  for (const candidate of CHROME_CANDIDATES) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Renderiza a arte HTML (1080x1080) em PNG usando Chrome/Chromium local.
 * Usa puppeteer-core se instalado; caso contrário, usa o modo headless nativo do Chrome (zero dependências).
 */
export async function renderArtToPng(post, outputPath) {
  const executablePath = findChromeExecutable();
  if (!executablePath) {
    throw new Error(
      'Chrome/Chromium não encontrado. Instale google-chrome ou chromium-browser ou defina CHROME_PATH no .env.'
    );
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const html = buildArtHtml(post);

  try {
    const { default: puppeteer } = await import('puppeteer-core');
    const browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1080, height: 1080, deviceScaleFactor: 1 });
      await page.setContent(html, { waitUntil: 'load' });
      await page.screenshot({ path: outputPath, type: 'png' });
      return outputPath;
    } finally {
      await browser.close();
    }
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') {
      throw err;
    }
  }

  // Fallback nativo: Chrome headless CLI (funciona mesmo sem node_modules)
  const tmpHtml = path.join(os.tmpdir(), `cellcity-art-${Date.now()}.html`);
  fs.writeFileSync(tmpHtml, html, 'utf8');
  try {
    await execFileAsync(executablePath, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--window-size=1080,1080',
      `--screenshot=${outputPath}`,
      pathToFileURL(tmpHtml).href,
    ]);
    return outputPath;
  } finally {
    fs.rmSync(tmpHtml, { force: true });
  }
}
