import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const original = JSON.parse(readFileSync(new URL('./fixtures/original-content.json', import.meta.url)));
const cvFilename = 'Panagiotis_Theodoropoulos_CV.pdf';
const expectedAssets = {
  ...original.assets,
  'MyCV.pdf': 'fc95f72ca9e32f5042c11cfcaf9aabf9fdc7dd91aa4489ab897baff2a14768f1',
};
const prestoNewsLink = {
  href: 'https://arxiv.org/abs/2610.13171',
  text: 'PreSTO: Predictive Subtree Prefetching for Fast LLM Power Sampling',
  label: null,
};
// The requested CV rename is the only URL change from the original snapshot.
const currentFilename = file => file === 'MyCV.pdf' ? cvFilename : file;
// These four header shortcuts were explicitly removed at the owner's request.
const removedHeaderLinks = new Set(['#service|Service', '#talks|Talks', '#teaching|Teaching', 'MyCV.pdf|CV']);
// Selected Research was removed at the owner's request: its heading, its introduction with the
// link to Selected Publications, the four research directions and the header link to it. The
// directions remain on the About page; the Current focus topics stay in the introduction.
const removedResearchBlocks = block => block === 'Selected Research' || block.startsWith('My research spans four main areas') ||
  removedResearchLinks.has(block);
const removedResearchLinks = new Set([
  'Game-Theoretical Robust Optimization for Deep Learning',
  'Diffusion Models for Generative Modeling',
  'Multi-Marginal Diffusion Models for Time-Series Imputation and Biological Sequencing',
  'Stochastic Optimal Control on General Graph Topologies',
]);
const removedSectionLinks = new Set(['#research|Research', '#publications|Selected Publications']);
const papers = {
  gsbog: 'Generalized Schrödinger Bridge on Graphs',
  '3msbm': 'Momentum Multi-Marginal Schrödinger Bridge Matching',
  fsbm: 'Feedback Schrödinger Bridge Matching',
  gtsono: 'A Robust Differential Neural ODE Optimizer',
};
const paperLink = (href, action, id) => ({ href, text: `${action} for ${papers[id]}`, label: null });
const addedLinks = [
  { href: 'https://github.com/panostheo98', text: 'GitHub', label: 'GitHub' },
  paperLink('https://arxiv.org/pdf/2602.04675', 'PDF', 'gsbog'),
  paperLink('https://openreview.net/forum?id=b7BjkrfNjw', 'OpenReview', 'gsbog'),
  paperLink('https://arxiv.org/pdf/2506.10168', 'PDF', '3msbm'),
  paperLink('https://github.com/panostheo98/3MSBM', 'Code', '3msbm'),
  paperLink('https://openreview.net/forum?id=C7BIQRM57T', 'OpenReview', '3msbm'),
  paperLink('https://arxiv.org/pdf/2410.14055', 'PDF', 'fsbm'),
  paperLink('https://github.com/panostheo98/FSBM', 'Code', 'fsbm'),
  paperLink('https://openreview.net/forum?id=k3tbMMW8rH', 'OpenReview', 'fsbm'),
  paperLink('https://openreview.net/pdf?id=zbOSJ3CATY', 'PDF', 'gtsono'),
  { href: 'about/', text: 'About', label: null },
  { href: 'contact/', text: 'Contact', label: null },
  { href: 'privacy/', text: 'Privacy', label: null },
];
const expectedLinks = original.links
  .filter(link => !removedHeaderLinks.has(`${link.href}|${link.text}`) &&
    !removedSectionLinks.has(`${link.href}|${link.text}`) && !removedResearchLinks.has(link.text))
  .map(link => ({ ...link, href: currentFilename(link.href) }))
  .concat(prestoNewsLink, addedLinks);
const normalize = text => text.replace(/\s+/g, ' ').trim();

async function openMenuIfNeeded(page) {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
}

test('preserves the portfolio and serves the updated CV and news', async ({ page, request }) => {
  await page.goto('/');
  await openMenuIfNeeded(page);
  const text = normalize(await page.locator('body').innerText());
  for (const block of original.textBlocks.filter(block => !removedResearchBlocks(block))) {
    const expected = block === 'Last updated Aug 11, 2026' ? 'Last updated Dec 2, 2026' : block;
    expect(text, block).toContain(expected);
  }
  await expect(page.locator('.footer-updated time')).toHaveAttribute('datetime', '2026-12-02');
  const latestNews = page.locator('#news li').first();
  await expect(latestNews.locator('time')).toHaveAttribute('datetime', '2026-10');
  await expect(latestNews.getByRole('link')).toHaveAttribute('href', prestoNewsLink.href);

  const actualLinks = await page.locator('a').evaluateAll(links => links.map(a => ({
    href: a.getAttribute('href'),
    text: a.textContent.replace(/\s+/g, ' ').trim(),
    label: a.getAttribute('aria-label'),
  })));
  expect(actualLinks).toHaveLength(expectedLinks.length);
  for (const link of expectedLinks) {
    const matches = items => items.filter(item => item.href === link.href && item.label === link.label &&
      (link.label || item.text === link.text));
    expect(matches(actualLinks), JSON.stringify(link)).toHaveLength(matches(expectedLinks).length);
  }
  for (const meta of original.metadata) {
    const selector = meta.tag + Object.entries(meta.attrs).filter(([key]) => key !== 'content' && key !== 'href')
      .map(([key, value]) => `[${key}="${value}"]`).join('');
    for (const [key, value] of Object.entries(meta.attrs)) {
      await expect(page.locator(selector)).toHaveAttribute(key, value);
    }
  }
  const structuredData = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  // The Person is nested in the ProfilePage, as in Google's profile page examples.
  const person = structuredData['@graph'].find(node => node['@type'] === 'ProfilePage').mainEntity;
  expect(person['@type']).toBe('Person');
  // SEO adds relationships, while every original fact about the researcher stays intact.
  // The only new profile is GitHub, where the FSBM and 3MSBM code lives.
  const originalPerson = JSON.parse(original.structuredData);
  const github = 'https://github.com/panostheo98';
  expect([...person.sameAs].sort()).toEqual([...originalPerson.sameAs, github].sort());
  expect({ '@context': structuredData['@context'], ...person, sameAs: person.sameAs.filter(url => url !== github) })
    .toMatchObject(originalPerson);
  for (const [file, digest] of Object.entries(expectedAssets)) {
    const response = await request.get('/' + currentFilename(file));
    expect(response.ok()).toBeTruthy();
    expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(digest);
  }
});

test('all page resources load locally with no browser errors', async ({ page }) => {
  const errors = [], failures = [], remote = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => failures.push(request.url()));
  page.on('response', response => { if (response.status() >= 400) failures.push(response.url()); });
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:4173')) remote.push(request.url()); });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.profile-picture')).toBeVisible();
  expect(await page.locator('.profile-picture').evaluate(img => img.complete && img.naturalWidth > 0)).toBeTruthy();
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
  expect(remote).toEqual([]);
});

test('section links reach visible headings and expose the current location', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // The page order is hero, publications, news; the navigation follows it.
  await expect(page.locator('.primary-nav a')).toHaveText(['About', 'Publications', 'News']);
  await expect(page.locator('#research')).toHaveCount(0);
  for (const id of ['publications', 'news', 'about']) {
    await openMenuIfNeeded(page);
    const link = page.locator(`.primary-nav a[href="#${id}"]`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    const target = page.locator(`#${id}`);
    const heading = target.locator('h1, h2').first();
    await expect(heading).toBeInViewport();
    const headerBox = await page.locator('.site-header').boundingBox();
    const headingBox = await heading.boundingBox();
    expect(headingBox.y).toBeGreaterThanOrEqual(headerBox.height - 1);
    await expect(page.locator('.primary-nav a[aria-current="location"]')).toHaveCount(1);
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
});

test('keyboard skip link and mobile disclosure keep focus reachable', async ({ page, browserName }) => {
  await page.goto('/');
  // Safari's default keyboard preference uses Option+Tab to include links.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tab);
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) {
    await menu.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press(tab);
    await expect(page.locator('.primary-nav a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.primary-nav')).toBeHidden();
    await page.keyboard.press('Enter');
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Publications' }).click();
    await expect(page.locator('#publications')).toBeFocused();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  }
});

for (const colorScheme of ['light', 'dark']) {
  test(`passes WCAG accessibility checks in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect((await scan()).violations).toEqual([]);
    if (await page.getByRole('button', { name: 'Menu' }).isVisible()) {
      await openMenuIfNeeded(page);
      expect((await scan()).violations).toEqual([]);
    }
  });
}

test('reflows at narrow, tablet and wide sizes and enlarged text', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 688, 768, 1024, 1232, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const sizes = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: innerWidth }));
    expect(sizes.scroll, `${width}px viewport`).toBeLessThanOrEqual(sizes.width);
    const clipping = await page.locator('h1, h2, h3, p, .nav-list a, .button').evaluateAll(nodes =>
      nodes.filter(node => node.clientWidth && node.scrollWidth > node.clientWidth + 1).map(node => node.textContent));
    expect(clipping, `${width}px text clipping`).toEqual([]);
  }
  await page.setViewportSize({ width: 640, height: 900 });
  await page.addStyleTag({ content: 'html { font-size: 200%; }' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(640);
});

test('content and navigation work without JavaScript, motion or web fonts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.route('**/*.woff2', route => route.abort());
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.primary-nav')).toBeVisible();
  await page.locator('.primary-nav a[href="#publications"]').click();
  await expect(page.locator('#publications h2')).toBeInViewport();
  expect((await page.locator('#publications h2').boundingBox()).y).toBeGreaterThanOrEqual(0);
  await expect(page.locator('.publication')).toHaveCount(4);
  await expect(page.locator('#service')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await context.close();
});

test('all original section destinations exist and the CV remains downloadable', async ({ page }) => {
  await page.goto('/');
  const broken = await page.locator('a[href^="#"]').evaluateAll(links => links
    .filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash));
  expect(broken).toEqual([]);
  for (const id of ['service', 'talks', 'teaching']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await expect(page.locator('h1')).toHaveCount(1);
  const response = await page.request.get('/' + cvFilename);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF');
});

test('focus topics are a labeled list', async ({ page }) => {
  await page.goto('/');
  // As on the original site, the research statement and the focus topics belong to the introduction.
  await expect(page.locator('#about .focus-label')).toHaveText('Current focus');
  await expect(page.locator('#about .research-statement')).toContainText('I focus on incorporating optimality');
  await expect(page.locator('.focus-list li')).toHaveText(['Stochastic optimal control', 'LLM alignment',
    'Schrödinger bridges', 'Generative modeling', 'Optimal transport', 'Nonlinear diffusion models']);

});

test('oral explanation supports hover, keyboard, touch and dismissal', async ({ page, isMobile, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const oral = page.getByRole('button', { name: 'Oral', exact: true });
  const tooltip = page.getByRole('tooltip');
  await oral.scrollIntoViewIfNeeded();
  await expect(oral).toHaveAccessibleDescription('Selected for an oral presentation at ICLR 2025, a highly selective distinction: 213 oral presentations from 11,603 submissions (about 1.8%).');
  await expect(oral).toHaveCSS('cursor', 'help');
  if (isMobile) {
    await oral.tap();
    await expect(tooltip).toBeVisible();
    await oral.tap();
    await expect(tooltip).toBeHidden();
    await oral.tap();
    await page.locator('#publications h2').tap();
    await expect(tooltip).toBeHidden();
  } else {
    await oral.hover();
    await expect(tooltip).toBeVisible();
    await tooltip.hover();
    await expect(tooltip).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
  }
  await page.mouse.move(0, 0);
  await oral.focus();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
  await expect(oral).toBeFocused();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toBeInViewport();
  const bounds = await tooltip.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width);
  await page.keyboard.press('Escape');
  await expect(tooltip).toBeHidden();
  await expect(oral).toBeFocused();
});

test('each paper opens its abstract or BibTeX, one at a time, and copies the citation', async ({ page, browserName, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const paper of await page.locator('.publication').all()) {
    const abstract = paper.getByRole('button', { name: /^Abstract/ });
    const bibtex = paper.getByRole('button', { name: /^BibTeX/ });
    const abstractPanel = paper.locator('.publication-panel').first();
    const bibtexPanel = paper.locator('.publication-bibtex');
    await expect(abstractPanel).toBeHidden();
    await abstract.click();
    await expect(abstract).toHaveAttribute('aria-expanded', 'true');
    await expect(abstractPanel).toBeVisible();
    await expect(abstractPanel.locator('p')).not.toBeEmpty();
    await bibtex.click();
    await expect(abstract).toHaveAttribute('aria-expanded', 'false');
    await expect(abstractPanel).toBeHidden();
    await expect(bibtexPanel).toBeVisible();
    await expect(bibtexPanel.locator('code')).toContainText(/^@\w+\{\w+,\n[\s\S]*author\s+= \{[^}]*Panagiotis Theodoropoulos/);
    await bibtex.click();
    await expect(bibtexPanel).toBeHidden();
  }
  test.skip(browserName !== 'chromium', 'Only Chromium lets a test grant clipboard access.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const paper = page.locator('#paper-fsbm');
  await paper.getByRole('button', { name: /^BibTeX/ }).click();
  await paper.getByRole('button', { name: 'Copy' }).click();
  await expect(paper.getByRole('button', { name: 'Copied' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('BibTeX copied to the clipboard.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(await paper.locator('.publication-bibtex code').textContent());
  expect(copied).toContain('booktitle = {The Thirteenth International Conference on Learning Representations}');
});

test('abstracts and citations stay readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('.publication-panel')).toHaveCount(8);
  for (const panel of await page.locator('.publication-panel').all()) await expect(panel).toBeVisible();
  await expect(page.locator('.publication-toggle, .copy-button').first()).toBeHidden();
  await context.close();
});

test('on a phone, links and paper actions are at least 44 by 44 px', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touch sizes apply to phones.');
  await page.goto('/');
  const sizes = await page.locator('.hero-links a, .publication-actions .action, .footer-links a, .menu-toggle').evaluateAll(elements =>
    elements.filter(element => element.offsetParent).map(element => {
      const { width, height } = element.getBoundingClientRect();
      return { text: element.getAttribute('aria-label') || element.textContent.trim(), width, height };
    }));
  expect(sizes.length).toBeGreaterThan(20);
  for (const { text, height, width } of sizes) {
    expect(height, text).toBeGreaterThanOrEqual(44);
    expect(width, text).toBeGreaterThanOrEqual(44);
  }
});

test('the name lines up with the photo at every width', async ({ page }) => {
  for (const width of [320, 390, 768, 800, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const gaps = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const heading = box('.hero-heading'), photo = box('.profile-frame'), name = box('.hero h1');
      return { top: name.top - photo.top, center: heading.top + heading.height / 2 - (photo.top + photo.height / 2) };
    });
    // Side by side on a phone, the name block is centered on the photo; wider, their tops align.
    if (width <= 768) expect(Math.abs(gaps.center), `${width}px center`).toBeLessThan(2);
    else expect(Math.abs(gaps.top), `${width}px top`).toBeLessThan(2);
  }
});
