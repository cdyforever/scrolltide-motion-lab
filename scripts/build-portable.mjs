import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'dist-portable');
const outputHtmlPath = path.join(rootDir, 'Scrolltide动效实验室-单文件便携版.html');

async function run() {
  // Build as a single classic IIFE script + single CSS file so it works on file:// double-click in any browser
  await build({
    root: rootDir,
    plugins: [react()],
    logLevel: 'info',
    build: {
      outDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 100000000,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]',
        },
      },
    },
  });

  const jsPath = path.join(outDir, 'bundle.js');
  const cssPath = path.join(outDir, 'bundle.css');
  const rawHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const jsCode = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
  const cssCode = fs.existsSync(cssPath)
    ? fs.readFileSync(cssPath, 'utf8').replace(/<\/style/gi, '<\\/style')
    : '';

  // Keep a useful message visible until React mounts, even with JS disabled.
  const bootMarkup = `<main id="portable-start" aria-label="便携版启动状态">
      <p class="portable-eyebrow">SCROLLTIDE LAB · 离线便携版</p>
      <h1>动效实验室</h1>
      <p>正在启动。如果一直停在这里，请确认浏览器允许 JavaScript，并且打开的是最新版原始 HTML 文件。</p>
      <noscript><p>此浏览器已禁用 JavaScript，无法播放互动展品。</p></noscript>
    </main>`;
  const bootCss = `
#root:not(:empty) + #portable-start { display: none; }
#portable-start { box-sizing: border-box; width: min(760px, calc(100% - 36px)); margin: 12vh auto; padding: clamp(24px, 5vw, 60px); min-height: 0; border: 1px solid #353956; border-radius: 24px; color: #fff0df; background: linear-gradient(140deg, #242443, #171526 75%); font: 16px/1.7 system-ui, sans-serif; }
#portable-start h1 { font-size: clamp(32px, 7vw, 64px); line-height: 1.2; margin: .2em 0 .45em; }
#portable-start p { margin: 0 0 .7em; }
#portable-start .portable-eyebrow { color: #ffbfdc; font-size: 12px; letter-spacing: .14em; }
`;

  // A pending stylesheet blocks the following classic script; the offline build must not fetch fonts.
  // Remove the dev entry and Google Fonts links only from the portable build.
  // Use replacement callbacks so JS/CSS tokens such as dollar-ampersand stay literal.
  const singleHtml = rawHtml
    .replace(/<link\b[^>]*\bhref=["']https:\/\/fonts\.(?:googleapis|gstatic)\.com[^"']*["'][^>]*>\s*/gi, '')
    .replace('<div id="root"></div>', () => `<div id="root"></div>\n    ${bootMarkup}`)
    .replace(/<script[^>]*type="module"[^>]*src="\/src\/main\.tsx"[^>]*><\/script>/i, '')
    .replace('</head>', () => `    <style>\n${cssCode}\n${bootCss}\n    </style>\n  </head>`)
    .replace('</body>', () => `    <script>\n${jsCode}\n    </script>\n  </body>`);

  // Parse the exact embedded script, not the original Vite output. This catches
  // HTML-embedding regressions that a normal Vite build cannot detect.
  const inlineScripts = [...singleHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (inlineScripts.length !== 1 || /<link\b[^>]*\bhref=["']https?:/i.test(singleHtml.slice(0, singleHtml.indexOf('<style>')))) {
    throw new Error('Portable HTML must have one embedded script and no external startup links.');
  }
  new Script(inlineScripts[0][1], { filename: path.basename(outputHtmlPath) });
  fs.writeFileSync(outputHtmlPath, singleHtml, 'utf8');

  // Clean up temporary build folder
  fs.rmSync(outDir, { recursive: true, force: true });

  const stats = fs.statSync(outputHtmlPath);
  const sizeKb = (stats.size / 1024).toFixed(1);
  console.log(`\n✓ Portable single-file HTML ready: ${outputHtmlPath} (${sizeKb} KB)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
