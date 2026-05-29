const express = require('express');
const puppeteer = require('puppeteer');

const app = express();
app.use(express.json({ limit: '25mb' }));

app.get('/health', (_, res) => res.json({ ok: true }));

app.post('/screenshot', async (req, res) => {
  let browser;
  try {
    const { html, width = 1080, height = 1920 } = req.body;
    if (!html) return res.status(400).json({ error: 'html requerido' });

    browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
    });

    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });

    const buffer = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width, height } });
    res.set('Content-Type', 'image/png');
    res.send(buffer);
  } catch (e) {
    res.status(500).json({ error: e.message });
  } finally {
    if (browser) await browser.close();
  }
});

app.listen(3001, () => console.log('Screenshot service listo en :3001'));
