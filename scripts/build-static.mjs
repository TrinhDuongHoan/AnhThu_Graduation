import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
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
console.log('Static website prepared in dist/.');
