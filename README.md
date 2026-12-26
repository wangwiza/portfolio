# wangwiza.github.io

Personal portfolio and journal built with [Astro](https://astro.build) and deployed as a static
site to GitHub Pages.

## Project structure

```text
/
├── public/                  # static files served as-is (favicon, fonts, robots.txt)
├── src/
│   ├── assets/              # content images, optimized at build time
│   │   ├── artifacts/<slug>/
│   │   └── journal/<slug>/
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   └── ArtifactCard.astro
│   ├── content/
│   │   ├── artifacts/       # Markdown artifact entries (professional + personal)
│   │   └── journal/         # Markdown journal entries
│   ├── layouts/
│   │   └── BaseLayout.astro # shared <head>, fonts, header, main, footer
│   ├── pages/
│   │   ├── index.astro              # /
│   │   ├── origins.astro            # /origins
│   │   ├── artifacts/
│   │   │   ├── index.astro          # /artifacts
│   │   │   └── [slug].astro         # /artifacts/:slug
│   │   └── journal/
│   │       ├── index.astro          # /journal
│   │       └── [slug].astro         # /journal/:slug
│   ├── utils/
│   ├── consts.ts            # site title, description, author, social links
│   └── content.config.ts    # content collection schemas
├── astro.config.mjs
└── package.json
```

Navigation has three lowercase links — artifacts, journal, and origins — and the site title
links home. The header and footer use the HYWenHei font (`public/zh-cn.woff2`).

## Adding content

Content is defined with Astro content collections. Each Markdown file becomes a page:

- **Journal entry:** create `src/content/journal/my-post.md` → `/journal/my-post/`
- **Artifact:** create `src/content/artifacts/my-artifact.md` → `/artifacts/my-artifact/`

Journal entries support these frontmatter fields:

| Field         | Required | Notes                                            |
| ------------- | -------- | ------------------------------------------------ |
| `title`       | yes      | Entry title                                      |
| `description` | yes      | Short summary shown in lists and meta tags       |
| `pubDate`     | yes      | `YYYY-MM-DD`; lists are sorted newest first      |
| `tags`        | no       | List of strings                                  |
| `draft`       | no       | `true` hides the entry in production builds      |
| `cover`       | no       | Relative path to an image, e.g. `../../assets/journal/my-post/cover.png` |
| `coverAlt`    | no       | Alt text for the cover image                     |

Artifacts support all of the above plus:

| Field         | Required | Notes                                                    |
| ------------- | -------- | -------------------------------------------------------- |
| `category`    | yes      | `professional` or `personal`; groups entries on `/artifacts` |
| `repo`        | no       | Full URL to source code                                  |
| `url`         | no       | Full URL to a live site                                  |

Artifacts with `category: professional` are listed under "Professional work" and those with
`category: personal` under "Personal work".

### Images

- **Content images** (covers, screenshots, diagrams): put them in
  `src/assets/<artifacts|journal>/<slug>/` and reference them from frontmatter with a relative
  path. Astro resizes and converts them to WebP automatically.
- **Static files** (favicons, fonts, social preview images): put them in `public/` and
  reference them with an absolute path like `/favicon.svg`.

### Home page

The home page renders the title "WILLIAM WANG" in the Genshin Impact DRIP font
(`public/genshin_impact_drip_font.woff2`) and the subtitle in the Teyvat Black font
(`public/teyvat-script.woff2`). Styling is scoped to `src/pages/index.astro`.

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Builds the production site to `./dist/`          |
| `npm run preview`         | Previews the build locally                       |
| `npm run astro ...`       | Runs CLI commands like `astro add`, `astro check` |
