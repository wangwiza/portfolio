// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://wangwiza.github.io',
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
      weights: ['200 900'],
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
          glyphs: ['子', '昂'],
        },
      },
    },
  ],
});
