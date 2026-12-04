// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.dine-greenville.info',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory' },
});
