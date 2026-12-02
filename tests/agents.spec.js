import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const canonical = 'https://panostheo98.github.io/';
const local = url => url.replace(canonical, '/');
const trustPages = ['about/', 'contact/', 'privacy/'];

test('llms.txt follows the llms.txt format and says when to use the site', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const text = await response.text();
  const lines = text.split('\n');
  expect(lines[0]).toBe('# Panagiotis Theodoropoulos');
  expect(text).toMatch(/^> .{80,}$/m);
  expect(text).toMatch(/^## When to use this site$/m);
  const useCases = text.split('## When to use this site')[1].split('\n## ')[0];
  expect(useCases.match(/^- /gm).length).toBeGreaterThanOrEqual(4);
  // Every list item under a section heading is a Markdown link with an optional note.
  for (const line of lines.filter(line => line.startsWith('- [')))
    expect(line).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)]+\)(: .+)?$/);
  for (const href of text.match(/https:\/\/panostheo98\.github\.io\/[^)\s;]*/g)) {
    expect((await request.get(local(href.replace(/\.$/, '')))).status(), href).toBe(200);
  }
});

test('the Markdown version and llms.txt match the publications and BibTeX on the page', async ({ page, request }) => {
  const response = await request.get('/index.md');
  expect(response.status()).toBe(200);
  const markdown = await response.text();
  const llms = await (await request.get('/llms.txt')).text();
  await page.goto('/');
  await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute('href', `${canonical}index.md`);
  for (const paper of await page.locator('.publication').all()) {
    const title = (await paper.locator('h3').textContent()).trim();
    const url = await paper.locator('h3 a').getAttribute('href');
    expect(markdown).toContain(`### [${title}](${url})`);
    expect(llms).toContain(`- [${title}](${url}): `);
    expect(markdown).toContain('```bibtex\n' + await paper.locator('.publication-bibtex code').textContent() + '\n```');
    expect(markdown).toContain((await paper.locator('.publication-panel p').first().textContent()).trim());
  }
  for (const heading of ['Selected Publications', 'News', 'Service', 'Invited Talks', 'Teaching Experience'])
    expect(markdown).toContain(`## ${heading}`);
  expect(markdown).not.toContain('## Selected Research');
});

test('about, contact and privacy pages are real, linked and in the sitemap', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  await page.goto('/');
  for (const path of trustPages) await expect(page.locator(`.footer-links a[href="${path}"]`)).toHaveCount(1);
  for (const path of trustPages) {
    expect(sitemap).toContain(`<loc>${canonical}${path}</loc>`);
    await page.goto('/' + path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical + path);
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await page.locator('main').innerText()).replace(/\s+/g, ' ').length, path).toBeGreaterThanOrEqual(500);
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    expect(data.mainEntity['@id']).toBe(`${canonical}#person`);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
    const broken = [];
    for (const href of await page.locator('main a[href^="../"], main a[href^="/"]').evaluateAll(links => links.map(a => a.href)))
      if (!(await request.get(href.split('#')[0])).ok()) broken.push(href);
    expect(broken).toEqual([]);
  }
});

test('GitHub Pages serves the files as they are', () => {
  // Without .nojekyll, Jekyll's optional front matter would render index.md over index.html.
  expect(readFileSync('.nojekyll', 'utf8')).toBe('');
});

test('the 404 page points lost readers home, to the papers, contact and the sitemap', async ({ page }) => {
  // GitHub Pages serves 404.html with a 404 status for any missing path; the local server cannot.
  await page.goto('/404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  for (const href of ['/', '/#publications', '/contact/', '/sitemap.xml'])
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
  expect(readFileSync('404.html', 'utf8')).not.toContain('href="../');
});

test('every paper shows a figure that loads, with a description', async ({ page }) => {
  await page.goto('/#publications');
  for (const image of await page.locator('.publication-figure img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute('alt', /^Figure from the paper/);
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(600);
  }
  await expect(page.locator('.publication-figure img')).toHaveCount(4);
});
