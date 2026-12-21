const { chromium } = require('@playwright/test');
const { pathToFileURL } = require('url');
const fs = require('fs');
const path = require('path');
const { plans } = require('./science.cjs');

const dir = path.join(__dirname, '..', 'TP_HTML_AUTONOMES');
const files = fs.readdirSync(dir).filter(x => x.endsWith('.html'));
if (files.length !== 14) throw new Error(`Expected 14 standalone HTML files, found ${files.length}`);

let browser;
(async () => {
  browser = await chromium.launch({ channel: 'chrome', headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const file of files) {
    const code = file.slice(0, -5);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [], external = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) external.push(r.url()); });
    page.on('dialog', d => d.accept());
    await page.goto(pathToFileURL(path.join(dir, file)).href, { waitUntil: 'load' });
    await page.locator('#loader.hide').waitFor({ timeout: 20000 });
    if (code === 'CP2-M2-01') await page.waitForFunction(() => LabEngine.ctx.objects.roue.userData.blenderAsset, { timeout: 10000 });
    const summary = await page.evaluate(({ code, plan }) => {
      const c = LabEngine.ctx, tp = TP_DEFS[code];
      c.session.tourDone = true;
      document.querySelector('#tourSkip').click();
      c.session.rows = [];
      const frame = seconds => { for (let i = 0; i < seconds * 100; i++) { c.time += .01; tp.update(c, .01); } };
      const record = () => { const before = c.session.rows.length; document.querySelector('#btnRecord').click();
        if (c.session.rows.length !== before + 1) throw Error(`Record rejected ${code}`); };
      if (plan) {
        for (const setting of plan) {
          Object.assign(c.ctrl, setting);
          if (code === 'CP2-MF-05') {
            const h = c.ctrl.h, y0 = Math.max(0, h - .1);
            c.ctrl.mass = Math.round(c.params.rho * .08 * ((h ** 3 - y0 ** 3) / 3 + (.2 - h) * (h * h - y0 * y0) / 2) / .2 * 10000) / 10;
          }
          tp.onControl(c, Object.keys(setting)[0]);
          tp.onAction(c, 'arm'); tp.onAction(c, 'reset'); tp.onAction(c, 'run');
          if (!c.state.running) throw Error(`Cannot run ${code}`);
          for (let i = 0; i < 30000 && c.state.running; i++) tp.update(c, .02);
          record();
        }
      } else if (code === 'CP1-MP-03') {
        for (const L of [.25, .3, .45, .6, .8, 1, 1.2]) {
          tp.onAction(c, 'stop'); c.ctrl.L = L; tp.onControl(c, 'L', L);
          tp.onAction(c, 'ecarter'); frame(3); tp.onAction(c, 'lacher'); frame(2);
          tp.onAction(c, 'mesure'); frame(40); record();
        }
      } else if (code === 'CP1-CS-01') {
        tp.onAction(c, 'agit'); c.ctrl.inc = 1;
        for (let i = 0; i < 32; i++) { frame(8); record(); tp.onAction(c, 'verser'); frame(4); }
      } else if (code === 'CP2-EC-03') {
        if (!c.state.on) tp.onAction(c, 'on');
        for (const f of [100, 200, 300, 350, 400, 430, 450, 470, 490, 500, 510, 520, 540, 560, 580, 600, 650, 750, 900, 1200, 1600]) {
          c.ctrl.fpos = Math.log(f / 50) / Math.log(100) * 1000; frame(2); record();
        }
      } else if (code === 'CP2-OG-01') {
        if (!c.state.on) tp.onAction(c, 'laser');
        for (const mode of ['A', 'B']) for (const angle of [10, 20, 30, 40, 50, 60, 70]) {
          c.ctrl.mode = mode; c.ctrl.i = angle; tp.onControl?.(c, 'i', angle); frame(1); record();
        }
      }
      c.syncControls();
      const analysis = tp.analyze(c.session.rows, c.params);
      if (!Number.isFinite(analysis.expected.data)) throw Error(`Analysis invalid ${code}`);
      c.session.stepsDone = tp.steps.map(() => true);
      EduBridge.capture(c); Store.saveSession(c.session);
      return { rows: c.session.rows.length, result: analysis.expected.data, id: c.session.id };
    }, { code, plan: plans[code] });

    await page.locator('#btnAnalyse').click();
    await page.locator('#anResult').fill(String(summary.result));
    await page.locator('[data-q]').evaluateAll(nodes => nodes.forEach(n => {
      n.value = 'Les mesures sont comparées au modèle et à la résolution des instruments utilisés.';
      n.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    await page.locator('#anConcl').fill('La série de mesures est cohérente avec le modèle physique, sous réserve des incertitudes instrumentales et du domaine de validité de la simulation.');
    await page.locator('#anSubmit').click();
    await page.locator('#doneOverlay.show').waitFor({ timeout: 15000 });
    const saved = await page.evaluate(() => Store.sessions()[0]);
    if (saved.status !== 'rendu' || saved.rows.length !== summary.rows || !Number.isFinite(saved.scoreAuto))
      throw Error(`Submission failed ${code}`);
    const [report] = await Promise.all([page.waitForEvent('popup'), page.locator('#doneReport').click()]);
    await report.locator('h1').waitFor();
    if (!(await report.locator('.code').textContent()).includes(saved.tp)) throw Error(`Report failed ${code}`);
    if (errors.length || external.length) throw Error(`${code}: ${errors.join('; ')} ${external.join('; ')}`);
    console.log(`PASS ${code}: ${summary.rows} measures, local grade ${saved.scoreAuto}, report`);
    await page.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await browser?.close(); });
