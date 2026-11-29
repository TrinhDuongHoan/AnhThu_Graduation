import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(project, 'dist');
const files = ['index.html', 'styles.css', 'app.js', 'config.js', 'admin.html', 'admin.css', 'admin.js'];
for (const file of [...files, 'assets']) {
  if (!existsSync(path.join(project, file))) throw new Error(`Missing website file: ${file}`);
}
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const file of files) cpSync(path.join(project, file), path.join(output, file));
cpSync(path.join(project, 'assets'), path.join(output, 'assets'), { recursive: true });

// Vercel supplies its own deployment URLs. Keep preview invitation links on
// that preview, and use the stable production domain for a production build.
const vercelHost = process.env.VERCEL_ENV === 'production'
  ? (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL)
  : process.env.VERCEL_URL;
const deploymentUrl = process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : '');
if (deploymentUrl) {
  const url = new URL(deploymentUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid public Site URL.');
  url.search = '';
  url.hash = '';
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  const siteUrl = url.href;
  const configPath = path.join(output, 'config.js');
  const config = readFileSync(configPath, 'utf8').replace(/siteUrl:\s*(['"])[^'"\r\n]*\1/, () => `siteUrl: ${JSON.stringify(siteUrl)}`);
  writeFileSync(configPath, config);
  const indexPath = path.join(output, 'index.html');
  let html = readFileSync(indexPath, 'utf8');
  const attributeUrl = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, (_, before, after) => before + attributeUrl(siteUrl) + after);
  html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, (_, before, after) => before + attributeUrl(new URL('assets/avt.jpg', siteUrl).href) + after);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, (_, before, after) => before + attributeUrl(siteUrl) + after);
  writeFileSync(indexPath, html);
}
console.log('Static website prepared in dist/.');
