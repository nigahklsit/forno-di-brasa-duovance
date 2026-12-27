import { build, context } from 'esbuild';
import { cp, mkdir, rm, copyFile } from 'node:fs/promises';
const dev = process.argv.includes('--dev');
await rm('dist', { recursive: true, force: true }); await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true }); await copyFile('index.html', 'dist/index.html');
const op = {
  entryPoints: { app: 'src/main.jsx' }, outdir: 'dist', bundle: true, splitting: true, format: 'esm', chunkNames: 'js/[name]-[hash]',
  jsx: 'transform', target: ['es2020', 'safari15'], minify: !dev, sourcemap: dev, legalComments: 'none',
  define: { 'process.env.NODE_ENV': dev ? '"development"' : '"production"' }, logLevel: 'info',
};
const css = { entryPoints: { app: 'src/estilo.css' }, outdir: 'dist', bundle: true, minify: !dev, external: ['./fonts/*', './img/*'], logLevel: 'info' };
if (dev) {
  const [a, b] = await Promise.all([context(op), context(css)]); await a.watch(); await b.watch();
  const s = await a.serve({ servedir: 'dist', port: 5173 }); console.log(`http://localhost:${s.port ?? 5173}`);
} else await Promise.all([build(op), build(css)]);
