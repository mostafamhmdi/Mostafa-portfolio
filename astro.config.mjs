// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const mathPlugins = {
  remarkPlugins: [remarkMath],
  rehypePlugins: [rehypeKatex],
};

// https://astro.build/config
export default defineConfig({
  site: 'https://mostafa-mohammadi.mohammadimostafa858.workers.dev/',
  output: 'static',
  integrations: [
    react(),
    mdx(mathPlugins),
    sitemap(),
  ],
  markdown: mathPlugins,
  vite: {
    plugins: [tailwindcss()],
  },
});
