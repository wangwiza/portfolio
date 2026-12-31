// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';

const externalLinksPlugin = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(/** @type {any} */ node, /** @type {any} */ ctx) {
      const href = node.properties?.href;
      if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', 'noopener noreferrer');
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://wangwiza.com',
  trailingSlash: 'always',
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { effort: 0 },
      },
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !new URL(page).pathname.match(/^\/404\/?$/),
    }),
  ],
  markdown: {
    processor: satteri({
      hastPlugins: [externalLinksPlugin],
    }),
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Source Sans 3',
      cssVariable: '--font-source-sans-3',
      weights: ['200 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Source Serif 4',
      cssVariable: '--font-source-serif-4',
      weights: ['400', '700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Shippori Mincho',
      cssVariable: '--font-shippori-mincho',
      weights: ['400'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['serif'],
      optimizedFallbacks: false,
      options: {
        experimental: {
          glyphs: ['子', '昂', '王'],
        },
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Genshin Impact Drip',
      cssVariable: '--font-genshin-impact-drip',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/genshin_impact_drip_font.woff2'],
            weight: 'normal',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Teyvat Script',
      cssVariable: '--font-teyvat-script',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/teyvat-script.woff2'],
            weight: 'normal',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
