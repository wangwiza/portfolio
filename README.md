# wangwiza.github.io

Personal portfolio and journal built with [Astro](https://astro.build) and deployed as a static
site to Cloudflare Workers Static Assets via Workers Builds.

## Project structure

```text
/
├── public/                  # static files served as-is (favicons, robots.txt, OG image, _headers)
├── src/
│   ├── assets/              # images and local fonts, optimized at build time
│   │   ├── about/
│   │   ├── artifacts/<slug>/
│   │   ├── fonts/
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
│   │   ├── 404.astro                # custom 404 page (built to dist/404.html)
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
├── wrangler.jsonc           # Workers Static Assets config (assets directory, 404, HTML handling)
├── .node-version            # Node version used by CI and Workers Builds
└── package.json
```

Navigation has three lowercase links — artifacts, journal, and origins — and the site title
links home. All fonts — the Genshin Impact DRIP display font, Teyvat Script, Source Sans 3,
Source Serif 4, and Shippori Mincho — are loaded and optimized by Astro's font API.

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
(`src/assets/fonts/genshin_impact_drip_font.woff2`). Styling and the desktop app-shell layout are scoped to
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
| `npm run preview`         | Previews the Astro build locally                 |
| `npm run deploy`          | Deploys the build to Cloudflare with Wrangler    |
| `npm run preview:worker`  | Uploads a branch Preview with Wrangler           |
| `npm run astro ...`       | Runs CLI commands like `astro add`, `astro check` |

To emulate the deployed Worker locally, run `npm run build`, then `npx wrangler dev`.

## Deployment

The site is a static-assets-only Cloudflare Worker configured in `wrangler.jsonc` and deployed by
[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) from the GitHub repository:

- **Worker name:** `wangwiza`
- **Production branch:** `main`
- **Root directory:** `/` (repository root)
- **Build command:** `npm run check && npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Preview command:** `npx wrangler preview`

Workers Builds creates and manages its own API token, so no Cloudflare secrets are stored in GitHub.
The canonical production origin is `https://wangwiza.com`, and the production `workers.dev` route is
disabled (`workers_dev: false`). Preview URLs remain available on `workers.dev`
(`preview_urls: true`) and are kept out of search indexes by Cloudflare and `public/_headers`.

`wrangler.jsonc` sets `html_handling` to `auto-trailing-slash` (matching Astro's
`trailingSlash: 'always'`) and `not_found_handling` to `404-page`, which serves the built
`dist/404.html` with a real 404 status. `public/_headers` sets long-lived immutable caching for
hashed `/_astro/*` assets, shorter cache lifetimes for unhashed public files, and revalidation for
HTML.

Custom domains `wangwiza.com` and `www.wangwiza.com` are attached to the Worker in Cloudflare. The
`www` → apex 301 redirect is a Cloudflare Redirect Rule (domain-level redirects are not supported
in `_redirects`).

GitHub Actions runs a `CI` workflow (`npm run check` and `npm run build`) on pushes to `main` and
pull requests; deployment itself is handled by Workers Builds.
