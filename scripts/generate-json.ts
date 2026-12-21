import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { states, lgas } from '../src/data.ts';
import { places } from '../src/places.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist/data');

async function main() {
  await fs.mkdir(distDir, { recursive: true });

  await fs.writeFile(
    path.join(distDir, 'states.json'),
    JSON.stringify(states, null, 2),
    'utf-8'
  );

  await fs.writeFile(
    path.join(distDir, 'lgas.json'),
    JSON.stringify(lgas, null, 2),
    'utf-8'
  );

  await fs.writeFile(
    path.join(distDir, 'places.json'),
    JSON.stringify(places, null, 2),
    'utf-8'
  );

  console.log('JSON data files generated successfully in dist/data/');
}

main().catch((err) => {
  console.error('Failed to generate JSON data:', err);
  process.exit(1);
});
