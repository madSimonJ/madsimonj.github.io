# Mollycode

The website of Molly Painter, themed after the ZX Spectrum. Built with React and Vite, written in Markdown, hosted on GitHub Pages.

## Everyday editing

Everything you'd normally change lives in [`content/`](content). You don't need to touch any code.

| To change… | Edit |
| --- | --- |
| Site name, tagline, menu, social links | [`content/site.yaml`](content/site.yaml) |
| About, Book, Contact, Talks intro, Blog intro | [`content/pages/*.md`](content/pages) |
| A talk (abstract, image, where it's been presented) | [`content/talks/*.md`](content/talks) |
| Podcast appearances | [`content/podcasts.yaml`](content/podcasts.yaml) |
| Upcoming appearances | [`content/appearances.yaml`](content/appearances.yaml) |
| Blog posts | [`content/blog/`](content/blog) |
| Old addresses that should forward somewhere | [`content/redirects.yaml`](content/redirects.yaml) |

Commit and push to `master` and the site rebuilds and deploys itself (about two minutes).

### Write a blog post

```powershell
npm run new-post "My post title"
```

This creates `content/blog/<today>/<my-post-title>.md` as a **draft**. Drafts show up in `npm run dev` (marked "Draft") but not on the live site. Delete the `draft: true` line to publish.

Front matter fields:

```yaml
title: Shown in the blog list, browser tab and link previews
description: One sentence, shown under the title in lists and in search results
date: '2026-12-04'
series: Optional series name shown above the title, e.g. Computer Films
subtitle: Optional heading for the post page (defaults to the title)
draft: true
```

Put images in the same folder as the post and reference them by file name: `![Alt text](picture.png)`. They're fingerprinted and cached automatically. Code blocks get Spectrum-coloured syntax highlighting; give the language after the backticks (` ```csharp `).

### Add a talk

Copy any file in `content/talks/`, rename it (the file name becomes the address, e.g. `/talks/my-talk`) and edit it. `order` controls its position on the Talks page. Each `presentedAt` entry is one event:

```yaml
presentedAt:
  - { event: NDC Oslo, url: "https://…", location: "Oslo, Norway", when: "30th September, 2022" }
```

### Add an upcoming appearance

Add a line to `content/appearances.yaml` with a date: `2026-06-12`, or `2026-06` if you only know the month. Leave the date out if it isn't set yet; it shows as "Date to be confirmed". Future dates show under **Upcoming**; once the date passes they move to **Past appearances**. The site rebuilds every Monday, so this happens on its own.

### Big images

Run `npm run optimise-images` before committing large photos or screenshots. It shrinks anything over 1600px wide and recompresses it in place.

## Running it locally

Needs Node.js 22 or later.

```powershell
npm install
```

```powershell
npm run dev
```

Opens on http://localhost:5173 and updates as you save.

```powershell
npm run build
```

```powershell
npm run preview
```

Builds the real site into `dist/` and serves it on http://localhost:4173.

## How it works

- **React + Vite + React Router.** Pages are in [`src/pages`](src/pages), shared bits in [`src/components`](src/components), all styling in [`src/styles/global.css`](src/styles/global.css).
- **Markdown at build time.** [`scripts/vite-plugin-content.mjs`](scripts/vite-plugin-content.mjs) turns Markdown and YAML into JavaScript modules, so no Markdown parser is shipped to visitors. Each blog post is its own small file loaded only when needed.
- **Prerendered for GitHub Pages.** [`scripts/prerender.mjs`](scripts/prerender.mjs) renders every page to its own HTML file (`about.html`, `blog/20211219/oregontrail_1.html`, …). GitHub Pages serves `/about` from `about.html`, so every address works directly, with no 404 tricks or hash URLs. Pages load and read fine before JavaScript arrives, and search engines and link previews see real content. It also writes `404.html`, `feed.rss`, `sitemap.xml`, `robots.txt` and the redirect pages.
- **Same addresses as the old site.** Blog posts keep their old URLs and the RSS feed stays at `/feed.rss`. Old talk pages and `/appearances` forward to their new homes.
- **ZX Spectrum theme.** Only the Spectrum's 15 colours are used (see the top of `global.css`). Headings use **Mollycode ZX**, an original 8×8 pixel font drawn in Spectrum style in [`scripts/zx-glyphs.mjs`](scripts/zx-glyphs.mjs). Body text uses the system font so long posts stay easy to read. `npm run assets` rebuilds the font, logo, favicons and social share image from the glyphs.
- **Modern web basics.** Semantic HTML, a skip link, visible keyboard focus, a light/dark theme that follows the device setting, reduced-motion support, responsive layout down to 320px, lazy-loaded images, per-page titles/descriptions/canonical links, Open Graph and JSON-LD structured data.
- **Comments.** Disqus loads only when a reader clicks "Show comments", which keeps third-party scripts off the page until then. Remove `disqusShortname` from `site.yaml` to turn comments off.

## First-time GitHub setup

1. Merge this branch into `master`.
2. In the repository on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Under **Settings → Pages → Custom domain**, check the domain is still set (`public/CNAME` holds it too).
4. Push, or run the **Deploy to GitHub Pages** workflow from the Actions tab.
