# wangwiza.github.io

Personal portfolio and journal built with [Astro](https://astro.build) and deployed as a static
site to GitHub Pages.

## Project structure

```text
/
├── public/                  # static files served as-is (favicons, robots.txt, font files, OG image)
├── src/
│   ├── assets/              # content images, optimized at build time
│   │   ├── about/
│   │   ├── artifacts/<slug>/
│   │   ├── home/
│   │   ├── journal/<slug>/
│   │   └── origins/
│   ├── components/
│   │   ├── AnimatedTitle.astro
│   │   ├── ArtifactDetail.astro
│   │   ├── Footer.astro
│   │   ├── Header.astro
│   │   ├── ImageFallback.astro
│   │   ├── JournalList.astro
│   │   └── QuoteMotto.astro
│   ├── content/
│   │   ├── artifacts/       # Markdown artifact entries (professional + personal)
│   │   └── journal/         # Markdown journal entries
│   ├── layouts/
│   │   └── BaseLayout.astro # shared head, metadata, fonts, header, main, footer
│   ├── pages/
│   │   ├── index.astro              # /
│   │   ├── origins.astro            # /origins/
│   │   ├── artifacts/
│   │   │   ├── index.astro          # /artifacts/
│   │   │   └── [slug].astro         # /artifacts/:slug/
│   │   └── journal/
│   │       ├── index.astro          # /journal/
│   │       └── [slug].astro         # /journal/:slug/
│   ├── scripts/
│   │   └── pageTransitions.js       # dust transition between page sections
│   ├── utils/
│   ├── consts.ts            # site URL, title, description, author, social links
│   └── content.config.ts    # content collection schemas
├── astro.config.mjs         # site config, sitemap, fonts, markdown plugins
└── package.json
```

Navigation has three lowercase links — artifacts, journal, and origins — and the site title
links home. The home title uses the Genshin Impact DRIP display font and the quote uses the
Teyvat Script font; body text uses Source Sans 3 and Source Serif 4, loaded and optimized by
Astro's font API.

## Adding content

Content is defined with Astro content collections. Each Markdown file becomes a page:

- **Journal entry:** create `src/content/journal/my-post.md` → `/journal/my-post/`
- **Artifact:** create `src/content/artifacts/my-artifact.md` → `/artifacts/my-artifact/`

Journal entries support these frontmatter fields:

| Field         | Required | Notes                                                                     |
| ------------- | -------- | ------------------------------------------------------------------------- |
| `title`       | yes      | Entry title                                                               |
| `description` | yes      | Short summary shown in lists and meta tags                                |
| `pubDate`     | yes      | `YYYY-MM-DD`; lists are sorted newest first                               |
| `draft`       | no       | `true` hides the entry in production builds                               |
| `cover`       | no       | Relative path to an image, e.g. `../../assets/journal/my-post/cover.png`  |
| `coverAlt`    | no       | Alt text for the cover image                                              |

Artifacts support these fields:

| Field         | Required | Notes                                                              |
| ------------- | -------- | ------------------------------------------------------------------ |
| `title`       | yes      | Artifact title                                                     |
| `category`    | yes      | `professional` or `personal`; groups entries on `/artifacts/`      |
| `sector`      | yes      | Short category label shown in lists and metadata                   |
| `startDate`   | yes      | `YYYY-MM-DD`                                                       |
| `endDate`     | yes      | `YYYY-MM-DD`                                                       |
| `position`    | for professional | Role title, e.g. `Software Engineer`                       |
| `priority`    | for personal     | Integer ordering weight                                    |
| `featured`    | no       | `true` marks the entry as featured                                 |
| `draft`       | no       | `true` hides the entry in production builds                        |
| `cover`       | no       | Relative path to an image, e.g. `../../assets/artifacts/my-artifact/cover.png` |
| `coverAlt`    | no       | Alt text for the cover image                                       |
| `repo`        | no       | Full URL to source code                                            |
| `url`         | no       | Full URL to a live site                                            |
| `urlLabel`    | no       | Label for the external link                                        |

Artifacts with `category: professional` appear under work experience and those with
`category: personal` under personal projects on `/artifacts/`.

### Images

- **Content images** (covers, screenshots, portraits): put them in
  `src/assets/<about|artifacts|home|journal|origins>/` and reference them from frontmatter or
  import them in the page. Always provide `widths` and `sizes` (and prefer `<Picture>` with AVIF
  plus a WebP fallback for large images) so Astro generates responsive, compressed variants.
- **Static files** (favicons, robots.txt, social preview images, legacy display fonts): put them in
  `public/` and reference them with an absolute path like `/favicon.svg`.

### Home page

The home page renders the title "WILLIAM WANG" in the Genshin Impact DRIP font
(`public/genshin_impact_drip_font.woff2`). Styling and the desktop app-shell layout are scoped to
`src/pages/index.astro`; on desktop (`min-width: 901px` and `min-height: 651px`) the page locks to
the viewport and scrolls only the left content column.

### SEO and metadata

`BaseLayout.astro` generates canonical URLs, Open Graph/Twitter cards, and JSON-LD (`Person`,
`WebSite`, `WebPage`, plus `BlogPosting` or `CreativeWork` on detail pages). URLs use trailing
slashes via `trailingSlash: 'always'` and the sitemap is generated by `@astrojs/sitemap`.

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run check`           | Runs Astro/TypeScript diagnostics                |
| `npm run build`           | Builds the production site to `./dist/`          |
| `npm run preview`         | Previews the build locally                       |
| `npm run astro ...`       | Runs CLI commands like `astro add`, `astro check` |

CI runs `npm run check` before building and deploying to GitHub Pages on pushes to `main`.
