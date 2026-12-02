import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const require = createRequire(import.meta.url);

/** The font families the stylesheets src/fonts.ts imports declare with @font-face. */
function declaredFamilies(): Set<string> {
  const imports = [...read('src/fonts.ts').matchAll(/^import '([^']+)';$/gm)].map((m) => m[1]);
  expect(imports.length).toBeGreaterThan(0);
  const families = new Set<string>();
  for (const spec of imports) {
    const css = readFileSync(require.resolve(spec), 'utf8');
    for (const m of css.matchAll(/font-family:\s*'([^']+)'/g)) families.add(m[1]);
  }
  return families;
}

describe('self-hosted fonts', () => {
  it('declare every family the client page and Arabic text ask for, under the same names', () => {
    const families = declaredFamilies();
    const used = new Set<string>();
    for (const m of read('src/index.css').matchAll(/font-family:\s*([^;]+);/g)) {
      for (const name of m[1].matchAll(/'([^']+)'/g)) used.add(name[1]);
    }
    for (const m of read('tailwind.config.js').matchAll(/'"([^"]+)"'/g)) used.add(m[1]);
    used.add('Amiri'); // Hero.tsx: font-[Amiri]
    // Inter and Fraunces are the admin's (src/lib/adminFonts.ts), from Google.
    const missing = [...used].filter((f) => !families.has(f) && f !== 'Inter' && f !== 'Fraunces');
    expect(missing).toEqual([]);
    expect([...used]).toEqual(expect.arrayContaining(['Bodoni Moda Variable', 'Jost Variable', 'Cairo Variable', 'Amiri']));
  });
});
