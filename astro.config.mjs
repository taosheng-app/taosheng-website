// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// SITE_VARIANT=cc 构建 taosheng.cc 版，输出到 dist-cc/，见 src/data/site.ts
export default defineConfig({
  outDir: process.env.SITE_VARIANT === 'cc' ? './dist-cc' : './dist',
  vite: {
    define: { "import.meta.env.SITE_CC": JSON.stringify(process.env.SITE_VARIANT === "cc") },
    plugins: [tailwindcss()]
  }
});