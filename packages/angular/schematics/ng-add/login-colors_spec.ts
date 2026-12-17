import { readFileSync } from 'fs';
import * as path from 'path';

const LOGIN = path.join(__dirname, 'files/src/app/login');
const REFERENCE = path.join(__dirname, '../../../../reference/angular-amplify-v6/login');
const FILES = ['login.component.ts', 'callback.component.ts'];

function rulesOf(file: string): { selector: string; body: string }[] {
  const source = readFileSync(path.join(LOGIN, `${file}.template`), 'utf8');
  const styles = source.slice(source.indexOf('styles: ['), source.indexOf('export class'));
  const css = styles.slice(styles.indexOf('`') + 1, styles.lastIndexOf('`')).replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
}
const setsColor = (body: string) => /(^|[;\s])color\s*:/.test(body);

// The login is light whatever the host app's theme. A light background without a text
// colour inherits the host's, which in dark mode is near-white on white.
describe('login colours', () => {
  for (const file of FILES) {
    it(`${file}: every rule that sets a background also sets its text colour`, () => {
      const withBackground = rulesOf(file).filter((r) => /background\s*:/.test(r.body) && !r.selector.includes(':hover'));
      expect(withBackground.length).toBeGreaterThan(0);
      expect(withBackground.filter((r) => !setsColor(r.body)).map((r) => r.selector)).toEqual([]);
    });

    it(`${file}: the installed copy matches the reference`, () => {
      expect(readFileSync(path.join(LOGIN, `${file}.template`), 'utf8')).toBe(readFileSync(path.join(REFERENCE, file), 'utf8'));
    });
  }

  it('the title sets its own colour, so a host h1 rule cannot fade it', () => {
    const title = rulesOf('login.component.ts').find((r) => r.selector.endsWith('.auth-card__title'));
    expect(!!title && setsColor(title.body)).toBe(true);
  });
});
