import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function singleFileBundlePlugin(): Plugin {
  return {
    name: 'single-file-bundle',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset') return;

      let html = String(htmlAsset.source);
      const cssParts: string[] = [];
      const jsChunks: {fileName: string; code: string}[] = [];

      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && fileName.endsWith('.css')) {
          const cssText = String(item.source).replace(/<\/style/gi, '<\\/style');
          cssParts.push(cssText);
          const escapedName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          html = html.replace(
            new RegExp(`<link[^>]*rel=["']stylesheet["'][^>]*href=["'][^"']*${escapedName}["'][^>]*>\\s*`, 'gi'),
            ''
          );
          delete bundle[fileName];
        } else if (item.type === 'chunk' && fileName.endsWith('.js')) {
          jsChunks.push({fileName, code: item.code});
          const escapedName = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          html = html.replace(
            new RegExp(`<script[^>]*src=["'][^"']*${escapedName}["'][^>]*><\\/script>\\s*`, 'gi'),
            ''
          );
          html = html.replace(
            new RegExp(`<link[^>]*rel=["']modulepreload["'][^>]*href=["'][^"']*${escapedName}["'][^>]*>\\s*`, 'gi'),
            ''
          );
          delete bundle[fileName];
        } else if (fileName.endsWith('.map')) {
          delete bundle[fileName];
        }
      }

      if (cssParts.length > 0) {
        const inlineStyle = `<style>\n${cssParts.join('\n')}\n</style>\n`;
        html = html.replace('</head>', () => `${inlineStyle}</head>`);
      }

      if (jsChunks.length > 0) {
        const inlineScripts = jsChunks
          .map((c) => {
            const safeJs = c.code.replace(/<\/script/gi, '<\\/script');
            return `<script>\n${safeJs}\n</script>`;
          })
          .join('\n');
        html = html.replace('</body>', () => `${inlineScripts}\n</body>`);
      }

      htmlAsset.source = html;
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/Book-Nook/',
    plugins: [
      react(),
      tailwindcss(),
      singleFileBundlePlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      assetsInlineLimit: 100_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          format: 'iife' as const,
          inlineDynamicImports: true,
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
