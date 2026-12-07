import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { chromium } from '../.qa/node_modules/playwright/index.mjs';

const base = 'http://127.0.0.1:4918/devstart-lab/';
const server = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4918', '--strictPort'], { stdio: 'ignore' });
let browser;
try {
  for (let attempt = 0; attempt < 50; attempt++) {
    try { if ((await fetch(base)).ok) break; } catch {}
    if (attempt === 49) throw new Error('Preview did not start');
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE_PATH, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  const violations = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.securityViolations = [];
    document.addEventListener('securitypolicyviolation', event => window.securityViolations.push(event.violatedDirective));
  });
  await page.goto(base + '?lang=en');
  await page.locator('.roadmap-item').last().waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  const styles = await page.evaluate(() => ({
    loaded: [...document.styleSheets].some(sheet => sheet.href?.includes('/assets/') && sheet.cssRules.length > 0),
    card: getComputedStyle(document.querySelector('.project-card')).boxSizing,
  }));
  assert.equal(styles.loaded, true, 'Production stylesheet must load');
  assert.equal(styles.card, 'border-box', 'Production CSS must apply to rendered cards');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  assert.match(await page.locator('h1').innerText(), /Learn programming logic/);
  await page.getByRole('link', { name: 'Try the first exercise', exact: true }).click();
  assert.equal(new URL(page.url()).hash, '#step-logica-problemas');
  assert.equal(await page.locator('#step-logica-problemas h4').innerText(), 'Break a problem into steps');
  await page.locator('#language-select').selectOption('pt');
  assert.match(await page.locator('h1').innerText(), /Aprenda lógica de programação/);
  assert.equal(await page.locator('.learning-route li').count(), 3);
  const copyLocales = {
    en: { roadmap: 'Logic, Python and GitHub.', projects: 'Ideas for coding practice.', achievements: 'How to earn Achievements.', closing: 'Found an error? Open an issue.', detail: 'Include the step, describe the problem and explain what you expected to find.' },
    pt: { roadmap: 'Lógica, Python e GitHub.', projects: 'Ideias para praticar programação.', achievements: 'Como funcionam os Achievements.', closing: 'Encontrou um erro? Abra uma issue.', detail: 'Indique a etapa, explique a dificuldade e diga o que você esperava encontrar.' },
  };
  for (const lang of ['en', 'pt', 'en']) {
    await page.locator('#language-select').selectOption(lang);
    const expected = copyLocales[lang];
    const heading = async selector => (await page.locator(selector).innerText()).replace(/\s+/g, ' ').trim();
    assert.equal(await heading('#roadmap h2'), expected.roadmap);
    assert.equal(await heading('#projetos h2'), expected.projects);
    assert.equal(await heading('#conquistas h2'), expected.achievements);
    assert.equal(await heading('.closing h2'), expected.closing);
    assert.ok((await heading('.closing > p:not(.eyebrow)')).startsWith(expected.detail));
    assert.equal(await page.locator('#language-select').inputValue(), lang);
  }
  await page.locator('#theme-select').selectOption('light');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.equal(await page.locator('.roadmap-item').count(), 20);
  assert.equal(await page.locator('.project-card').count(), 37);
  await page.locator('#project-search').fill('terminal photo');
  assert.equal(await page.locator('.project-card').count(), 1);
  assert.equal(await page.locator('.project-card h3').innerText(), 'Terminal photo organizer');
  await page.locator('#project-search').clear();
  assert.equal(await page.locator('#lab-task option').count(), 8);
  assert.equal(await page.locator('#lab-title').innerText(), 'A pair for the trip');
  const answer = page.locator('#lab-answer');
  const verdict = page.locator('#lab-verdict');
  await answer.fill('not JSON');
  await page.locator('#lab-run').click();
  assert.equal(await verdict.getAttribute('data-result'), 'invalid');
  await answer.fill('[3, 2]');
  await answer.press('Enter');
  assert.equal(await verdict.getAttribute('data-result'), 'failed');
  await answer.fill('[2, 3]');
  await answer.press('Enter');
  assert.equal(await verdict.innerText(), 'Case passed.');
  await page.locator('#language-select').selectOption('pt');
  assert.equal(await verdict.innerText(), 'Caso passou.');
  assert.equal(await answer.inputValue(), '[2, 3]');
  await page.locator('#lab-case').selectOption({ value: '1' });
  assert.equal(await answer.inputValue(), '');
  await page.locator('#lab-reveal').click();
  assert.equal(await page.locator('#lab-expected').innerText(), '[0,1]');
  const downloadStarted = page.waitForEvent('download');
  await page.locator('#lab-download').click();
  const download = await downloadStarted;
  assert.equal(download.suggestedFilename(), 'pair-for-the-trip.py');
  const starter = await readFile(await download.path(), 'utf8');
  const solution = [
    '    for i, price in enumerate(prices):',
    '        for j in range(i + 1, len(prices)):',
    '            if price + prices[j] == budget:',
    '                return [i, j]',
    '    return []',
  ].join('\n');
  const python = spawnSync('python3', ['-'], {
    input: starter.replace('    raise NotImplementedError', solution), encoding: 'utf8',
  });
  assert.equal(python.status, 0, python.stderr || python.error?.message);
  await page.locator('#lab-task').selectOption('workshop-inventory');
  assert.equal(await page.locator('#lab-hint-details').getAttribute('open'), null);
  await answer.fill('1');
  await answer.press('Enter');
  assert.equal(await verdict.getAttribute('data-result'), 'failed');
  await answer.fill('true');
  await answer.press('Enter');
  assert.equal(await verdict.getAttribute('data-result'), 'passed');
  await page.locator('#language-select').selectOption('en');
  assert.equal(await page.locator('#lab-title').innerText(), 'Workshop inventory');
  await page.locator('.roadmap-item input[type=checkbox]').first().check();
  await page.reload();
  assert.equal(await page.locator('.roadmap-item input[type=checkbox]').first().isChecked(), true);
  await page.locator('#theme-select').selectOption('dark');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  const commandLocales = {
    en: { owner: 'your-username', repo: 'my-project', branch: 'docs/first-pr', message: 'docs: describe the change', heading: 'Your first PR, step by step.' },
    pt: { owner: 'seu-usuario', repo: 'meu-projeto', branch: 'docs/primeiro-pr', message: 'docs: descreve a mudança', heading: 'Seu primeiro PR, passo a passo.' },
  };
  for (const lang of ['en', 'pt', 'en']) {
    await page.locator('#language-select').selectOption(lang);
    const expected = commandLocales[lang];
    assert.equal(await page.locator('#pull-request h2').innerText(), expected.heading);
    assert.equal(await page.locator('#git-owner').inputValue(), expected.owner);
    assert.equal(await page.locator('#git-repo').inputValue(), expected.repo);
    assert.equal(await page.locator('#git-branch').inputValue(), expected.branch);
    for (const flow of ['proprio', 'fork']) {
      await page.locator('#git-flow').selectOption(flow);
      const commands = await page.locator('#command-output').innerText();
      assert.ok(commands.includes(`git clone https://github.com/${expected.owner}/${expected.repo}.git`));
      assert.ok(commands.includes(`git switch -c ${expected.branch}`));
      assert.ok(commands.includes(`git commit -m "${expected.message}"`));
      assert.equal(commands.includes('git remote add upstream'), flow === 'fork');
    }
  }
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#copy-commands').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await page.locator('#command-output').innerText());
  await page.locator('#git-owner').fill('octocat');
  await page.locator('#git-repo').fill('hello-world');
  await page.locator('#git-branch').fill('docs/custom');
  for (const lang of ['pt', 'en']) {
    await page.locator('#language-select').selectOption(lang);
    assert.equal(await page.locator('#git-owner').inputValue(), 'octocat');
    assert.equal(await page.locator('#git-repo').inputValue(), 'hello-world');
    assert.equal(await page.locator('#git-branch').inputValue(), 'docs/custom');
    assert.ok((await page.locator('#command-output').innerText()).includes(`git commit -m "${commandLocales[lang].message}"`));
  }
  await page.locator('#git-owner').fill('user; touch /tmp/injected');
  assert.equal(await page.locator('#copy-commands').isDisabled(), true);
  assert.equal(await page.locator('#command-output').innerText(), '');
  assert.equal(await page.locator('#command-error').innerText(), 'Enter a valid GitHub username.');
  await page.locator('#language-select').selectOption('pt');
  assert.equal(await page.locator('#command-error').innerText(), 'Informe um usuário GitHub válido.');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#import-progress').setInputFiles({ name: 'hostile.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 1, completedSteps: ['<img src=x onerror=alert(1)>'], savedProjects: ['javascript:alert(1)'] })) });
  await page.waitForFunction(() => document.querySelector('#progress-bar').getAttribute('aria-valuenow') === '0');
  assert.equal(await page.locator('img[onerror]').count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  violations.push(...await page.evaluate(() => window.securityViolations));
  assert.deepEqual(violations, []);
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injectedScriptExecuted = true';
    document.head.append(script);
  });
  await page.waitForFunction(() => window.securityViolations.includes('script-src-elem'));
  assert.equal(await page.evaluate(() => window.injectedScriptExecuted), undefined);
  assert.deepEqual(errors, []);
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage blocked', 'SecurityError'); } });
  });
  const restricted = await context.newPage();
  await restricted.goto(base + '?lang=en');
  await restricted.locator('.roadmap-item input[type=checkbox]').first().check();
  assert.equal(await restricted.locator('#progress-bar').getAttribute('aria-valuenow'), '1');
  await context.close();
  console.log('PASS: algorithm lab, Python download, English UI, persistence, theme, command injection rejection, hostile import, mobile layout, CSP enforcement and blocked-storage fallback');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
}
