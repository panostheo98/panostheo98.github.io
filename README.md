# Panagiotis Theodoropoulos

Academic site served by GitHub Pages. Plain HTML, CSS and a little JavaScript, with no production
dependencies or third-party requests.

## Preview and build

```sh
npm run dev      # http://127.0.0.1:4173
npm run build    # copies the site to dist/client
```

Content lives in `index.html` and styles in `assets/site.css`. `assets/site.js` handles the current
section, the Oral explanation, the Abstract and BibTeX panels and copying.

## Updating a paper

Each entry in Selected Publications has its venue, title, authors, a figure, Abstract, PDF, Code
(when public), OpenReview and BibTeX. Abstracts come from arXiv or OpenReview, and BibTeX entries
from the conference record on OpenReview. Figures are 720 px WebP files in `assets/figures/`, taken
from each paper (the ICLR 2024 one from its ICLR poster). Without JavaScript, abstracts and BibTeX
show expanded.

When you add or change a paper, update three places; the tests compare them with the page:
its `ScholarlyArticle` in the JSON-LD, its section in `index.md`, and its line in `llms.txt`.

## Design

A plain academic page, built for a reader from a research lab who has a minute.

- The introduction follows the original site: name and role, the bio and research statement, the
  portrait on the right with two actions (View my CV, Email) and the profiles as icons (Google
  Scholar, GitHub, LinkedIn, X) under it, and the current focus topics along the bottom. The tops of the name's
  capitals line up with the photo; on a phone the name sits centered beside a smaller photo and
  the actions come right after it, above the fold. A test checks the alignment at six widths.
- Selected Publications comes next, each paper with a figure, its venue in bold, title, authors
  and actions. Then News, and service, talks and teaching. The four research directions are on
  the About page.
- Most visitors arrive on a phone, so every link and paper action there is at least 44 by 44 px;
  a test checks it.

One column, about 58 rem wide, on a warm charcoal canvas (`#100f0e`) with softened white text.
Newsreader sets the name, titles and headings, and Public Sans the text. Color is kept for links.
The focus ring and motion follow the Carbon dark preset of [dtheo/ui](https://ui.dtheo.dev).
References on Mobbin: [Harvest](https://mobbin.com/sites/sections/64abfaf4-7537-4437-a49b-3c7d3268602a)
for one action beside icon links,
[Waabi](https://mobbin.com/sites/sections/9aaa2fb5-80ec-483f-98b3-e3dcf5217ffb) and
[Anthropic](https://mobbin.com/sites/sections/d5bb06da-6fc9-42c0-a989-28c0b7321375) for the
publication rows; and researcher sites such as [Jon Barron's](https://jonbarron.info/).

## For agents and search

- `llms.txt` describes the site and says when an agent should use it.
- `index.md` is the home page as Markdown, linked from the page head.
- `about/`, `contact/` and `privacy/` are short pages listed in the sitemap and the footer.
- `404.html` points to the home page, the papers, the contact page and the sitemap.
- `.nojekyll` makes GitHub Pages serve the files as they are, so `index.md` is not rendered over
  `index.html`.
- The JSON-LD nests the Person in the ProfilePage and adds the update date and a contact point.

GitHub Pages serves files as they are and cannot set headers, so two things need a different host
or a proxy in front (for example Cloudflare): a Markdown answer to `Accept: text/markdown` on the
home page, with `Vary: Accept`, and a Markdown body for 404s.

## Content preservation

`tests/fixtures/original-content.json` records every text block, link, metadata tag and asset hash
of the original site. The tests check the page against it and list each intended change: the
renamed CV, the removed header shortcuts, the removed Selected Research section, and the new
paper, venue and GitHub links.

## Verification

```sh
npm ci
npx playwright install chromium webkit
npm test
```

63 Playwright checks run in desktop Chromium, Pixel 7 Chromium and iPhone 13 WebKit; one is
skipped in WebKit, which cannot grant clipboard access in tests. They cover
content and link preservation, structured data, the crawler files, keyboard and menu behavior, axe
(WCAG 2.2 AA), reflow from 320 to 1920 px and at 200% text, the page without JavaScript, motion or
web fonts, the Oral explanation, the paper panels, figures and BibTeX copy, `llms.txt`, `index.md`, the About, Contact, Privacy and 404 pages. Screenshots and
results are in [review/](review/).
