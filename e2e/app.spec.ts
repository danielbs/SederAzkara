import { expect, test, type Locator, type Page } from '@playwright/test';

const HOME = '/SederAzkara/';
const shot = (page: Page, name: string, fullPage = true) =>
  page.screenshot({ path: `screenshots/${name}.png`, fullPage });

// Fictional names only.
async function openAdvanced(page: Page) {
  const d = page.locator('details.advanced');
  if (!(await d.evaluate((e) => (e as HTMLDetailsElement).open))) await page.getByText('אפשרויות נוספות').click();
}

async function fill(page: Page, v: { name?: string; family?: string; parent?: string }) {
  if (v.name !== undefined) await page.getByLabel('שם הנפטר/ת').fill(v.name);
  if (v.family !== undefined) { await openAdvanced(page); await page.getByLabel('שם משפחה (לא חובה)').fill(v.family); }
  if (v.parent !== undefined) await page.getByLabel(/^שם ה(אב|אם) \(לא חובה\)$/).fill(v.parent);
}
// Typed Hebrew with niqqud can differ from the data in mark order, so compare consonants.
const bare = async (l: Locator) => (await l.innerText()).replace(/[\u0591-\u05C7]/g, '');
const preview = (page: Page) => page.locator('.letters');
const submit = (page: Page) => page.getByRole('button', { name: 'הצגת סדר האזכרה' }).click();
const headings = async (page: Page) => {
  await page.locator('.reader section h2').first().waitFor();
  return page.locator('.reader section h2').allTextContents();
};

test.beforeEach(async ({ page }) => {
  await page.goto(HOME);
});

test('RTL, Hebrew document, mobile layout without horizontal overflow', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'סדר אזכרה אישי' })).toBeVisible();
  await expect(page.getByText('לעילוי נשמת יקירינו')).toBeVisible();
  const vp = page.viewportSize()!;
  expect(vp.width).toBeLessThan(500);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => getComputedStyle(document.body).direction)).toBe('rtl');
  await shot(page, '01-home-mobile');
});

test('Hebrew name validation shows clear errors and does not drop characters', async ({ page }) => {
  await submit(page);
  await expect(page.getByRole('alert').first()).toHaveText('יש להזין שם פרטי.');
  await fill(page, { name: 'Moshe' });
  await submit(page);
  await expect(page.getByRole('alert').first()).toContainText('אינו אות עברית');
  await fill(page, { name: 'משה1' });
  await submit(page);
  await expect(page.getByRole('alert').first()).toContainText('"1"');
  await expect(page.locator('.reader')).toHaveCount(0);
  await shot(page, '02-validation-error');
});

test('letter preview: finals, repeats, multiple names, niqqud, and no bare בן/בת stripping', async ({ page }) => {
  await fill(page, { name: 'אברהם' });
  await expect(preview(page)).toHaveText('א ב ר ה מ');
  await fill(page, { name: 'מֹשֶׁה חיים' });
  await expect(preview(page)).toHaveText('מ ש ה ח י י מ');
  await fill(page, { name: 'ששון' });
  await expect(preview(page)).toHaveText('ש ש ו נ');
  // Names containing בן / בת keep every letter
  await fill(page, { name: 'בן ציון' });
  await expect(preview(page)).toHaveText('ב נ צ י ו נ');
  await fill(page, { name: 'אל', family: 'בן־גוריון' });
  await openAdvanced(page);
  await page.getByLabel('לכלול את שם המשפחה באותיות תהילים קי״ט').check();
  await expect(preview(page)).toHaveText('א ל ב נ ג ו ר י ו נ');
  await fill(page, { name: 'שרה', family: 'בת אל' });
  await expect(preview(page)).toHaveText('ש ר ה ב ת א ל');
  await openAdvanced(page);
  await page.getByLabel('לכלול את שם המשפחה באותיות תהילים קי״ט').uncheck();
  await fill(page, { name: 'דני', parent: 'בן שבתאי' });
  await expect(preview(page)).toHaveText('ד נ י');
  await openAdvanced(page);
  await page.getByLabel('לכלול את שם ההורה באותיות תהילים קי״ט').check();
  await expect(preview(page)).toHaveText('ד נ י ב נ ש ב ת א י');
  await shot(page, '03-letter-preview-ben-shabtai');
});

test('male and female prayer templates (Ashkenaz), parent default is father', async ({ page }) => {
  await expect(page.getByLabel(/^שם האב \(לא חובה\)$/)).toBeVisible();
  await openAdvanced(page);
  await expect(page.getByLabel('שם האב', { exact: true })).toBeChecked();
  await fill(page, { name: 'יעקב', parent: 'דן' });
  await submit(page);
  const reader = page.locator('.reader');
  await expect(reader).toContainText('לעילוי נשמת יעקב בן דן');
  const el = page.locator('#prayer-el-maleh-male');
  await expect(el).toContainText('יעקב בן דן');
  expect(await bare(el)).toContain('שהלך לעולמו');
  await expect(page.locator('#prayer-el-maleh-female')).toHaveCount(0);
  expect(await headings(page)).toEqual([
    ...['ל״ג', 'ט״ז', 'י״ז', 'ע״ב', 'צ״א', 'ק״ד', 'ק״ל'].map((n) => `תהילים ${n}`),
    ...['י', 'ע', 'ק', 'ב', 'נ', 'ש', 'מ', 'ה'].map((l) => `תהילים קי״ט — אות ${l}`),
    'קדיש יתום', 'אל מלא רחמים',
  ]);
  await expect(page.locator('#prayer-kaddish-ashkenaz .instruction').first()).toContainText('מניין');
  await expect(el.locator('.instruction').first()).toContainText('ללא מניין');
  await shot(page, '04-reading-ashkenaz-male');
  await page.locator('#prayer-kaddish-ashkenaz').scrollIntoViewIfNeeded();
  await shot(page, '05-kaddish-ashkenaz', false);

  await page.getByRole('button', { name: 'חזרה', exact: true }).click();
  await page.getByLabel('נפטרת').check();
  await fill(page, { name: 'מרים', parent: 'רחל' });
  await submit(page);
  const elf = page.locator('#prayer-el-maleh-female');
  await expect(elf).toContainText('מרים בת רחל');
  expect(await bare(elf)).toContain('שהלכה לעולמה');
  await expect(page.locator('#prayer-el-maleh-male')).toHaveCount(0);
  await shot(page, '06-reading-ashkenaz-female');
});

test('Edot HaMizrach: mother default, override, Hashkava then Kaddish', async ({ page }) => {
  await page.getByLabel('עדות המזרח').check();
  await expect(page.getByLabel(/^שם האם \(לא חובה\)$/)).toBeVisible();
  await openAdvanced(page);
  await expect(page.getByLabel('שם האם', { exact: true })).toBeChecked();
  // user override survives later tradition switches
  await page.getByLabel('שם האב', { exact: true }).check();
  await page.getByLabel('אשכנז').check();
  await page.getByLabel('עדות המזרח').check();
  await expect(page.getByLabel('שם האב', { exact: true })).toBeChecked();

  await page.getByLabel('נפטרת').check();
  await fill(page, { name: 'מרים', parent: 'רחל' });
  await submit(page);
  const h = await headings(page);
  expect(h.slice(-2)).toEqual(['השכבה', 'קדיש יתום']);
  await expect(page.locator('#prayer-hashkava-female')).toContainText('מרים בת רחל');
  await expect(page.locator('#prayer-hashkava-male')).toHaveCount(0);
  expect(await bare(page.locator('#prayer-kaddish-edot-hamizrach'))).toContain('חיים ושבע');
  await expect(page.locator('#prayer-kaddish-ashkenaz')).toHaveCount(0);
  await expect(page.locator('.notice')).toContainText('טרם אומת');
  await shot(page, '07-reading-edot-female');
});

test('font-size controls change and persist the size', async ({ page }) => {
  await fill(page, { name: 'יעקב' });
  await submit(page);
  const size = () => page.locator('.reader').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  const start = await size();
  await page.getByRole('button', { name: 'הגדלת גופן' }).click();
  expect(await size()).toBe(start + 2);
  await page.getByRole('button', { name: 'הקטנת גופן' }).click();
  await page.getByRole('button', { name: 'הקטנת גופן' }).click();
  expect(await size()).toBe(start - 2);
  await page.reload();
  await fill(page, { name: 'יעקב' });
  await submit(page);
  expect(await size()).toBe(start - 2);
  await shot(page, '08-small-font', false);
});

test('manifest and icons', async ({ page, request }) => {
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const res = await request.get(new URL(href!, page.url()).toString());
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m).toMatchObject({ lang: 'he', dir: 'rtl', display: 'standalone', start_url: HOME, scope: HOME, theme_color: '#1f2a44', background_color: '#faf7f0' });
  expect(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
  for (const icon of m.icons as { src: string; type: string }[]) {
    const r = await request.get(new URL(icon.src, new URL(href!, page.url())).toString());
    expect(r.ok(), icon.src).toBe(true);
    expect(r.headers()['content-type']).toContain('image/png');
  }
});

test('service worker registers and the app works offline after caching', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const reg = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope);
  expect(reg).toContain(HOME);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'סדר אזכרה אישי' })).toBeVisible();
  await fill(page, { name: 'יעקב', parent: 'דן' });
  await submit(page); // lazy tehillim chunk must come from the cache
  await expect(page.locator('.reader')).toContainText('לעילוי נשמת יעקב בן דן');
  expect(await bare(page.locator('#psalm-33 .verses'))).toContain('רננו צדיקים');
  await context.setOffline(false);
});

test('no external requests and names never leave the browser or get stored', async ({ page, context }) => {
  const requests: { url: string; body: string | null }[] = [];
  page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() }));
  const NAME = 'שמעון';
  const PARENT = 'לוי';
  await page.reload();
  await fill(page, { name: NAME, family: 'כהנא', parent: PARENT });
  await submit(page);
  await expect(page.locator('.reader')).toContainText(NAME);
  await page.waitForTimeout(500);
  for (const r of requests) {
    expect(new URL(r.url).origin, r.url).toBe('http://localhost:4173');
    for (const secret of [NAME, PARENT, 'כהנא']) {
      expect(decodeURIComponent(r.url)).not.toContain(secret);
      expect(r.body ?? '').not.toContain(secret);
    }
  }
  expect(page.url()).not.toContain(encodeURIComponent(NAME));
  expect(decodeURIComponent(page.url())).not.toContain(NAME);
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
  for (const secret of [NAME, PARENT, 'כהנא']) expect(stored).not.toContain(secret);
  const cookies = await context.cookies();
  expect(cookies).toEqual([]);
  // static check: the built HTML references only same-origin assets
  const html = await (await page.request.get(HOME)).text();
  expect(html).not.toMatch(/https?:\/\/(?!localhost)/);
});

test('empty parent: prayers show the name alone, no dangling בן/בת', async ({ page }) => {
  await fill(page, { name: 'יעקב' });
  await submit(page);
  const el = await bare(page.locator('#prayer-el-maleh-male'));
  expect(el).toContain('את נשמת יעקב שהלך לעולמו');
  expect(el).not.toMatch(/יעקב (בן|בת)/);
  await expect(page.locator('.memorial')).toHaveText('לעילוי נשמת יעקב');
  await page.getByRole('button', { name: 'חזרה', exact: true }).click();
  await page.getByLabel('עדות המזרח').check();
  await page.getByLabel('נפטרת').check();
  await fill(page, { name: 'מרים' });
  await submit(page);
  const hs = await bare(page.locator('#prayer-hashkava-female'));
  expect(hs).toContain('של מרים,');
  expect(hs).not.toMatch(/מרים (בן|בת)/);
});

test('sources and licenses screen: three license groups, works offline, no requests until a link is clicked', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const external: string[] = [];
  page.on('request', (r) => { if (new URL(r.url()).origin !== 'http://localhost:4173') external.push(r.url()); });
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'מקורות ורישיונות' }).click();
  await expect(page.getByRole('heading', { name: 'מקורות ורישיונות' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /קוד היישום — רישיון MIT/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /מאגר התהילים — רשות הציבור/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /תפילות שמקורן בוויקיטקסט — CC BY-SA 4.0/ })).toBeVisible();
  const text = await page.locator('.sources').innerText();
  expect(text).toContain('גרסה 3000471');
  expect(text).toContain('גרסה 3089053');
  expect(text).toContain('מוכנס שם הנפטר/ת');
  expect(text).toContain('שיתוף זהה');
  const hrefs = await page.locator('.sources a').evaluateAll((as) => as.map((a) => [(a as HTMLAnchorElement).href, (a as HTMLAnchorElement).rel]));
  expect(hrefs.some(([h]) => h!.includes('oldid=3000471'))).toBe(true);
  expect(hrefs.some(([h]) => h!.includes('oldid=3089053'))).toBe(true);
  expect(hrefs.some(([h]) => h!.includes('creativecommons.org/licenses/by-sa/4.0'))).toBe(true);
  for (const [, rel] of hrefs) expect(rel).toContain('noopener');
  expect(external).toEqual([]);
  await shot(page, '09-sources-licenses');
  await page.getByRole('button', { name: 'חזרה', exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'הצגת סדר האזכרה' })).toBeVisible();
  await context.setOffline(false);
});

test.describe('simplified input screen', () => {
  test('initial load: defaults, no warnings, no preview, advanced collapsed', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'סדר אזכרה אישי' })).toBeVisible();
    await expect(page.getByText('לעילוי נשמת יקירינו')).toBeVisible();
    await expect(page.getByLabel('אשכנז')).toBeChecked();
    await expect(page.getByLabel('נפטר', { exact: true })).toBeChecked();
    await expect(page.getByLabel(/^שם האב \(לא חובה\)$/)).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.locator('.preview')).toHaveCount(0);
    expect(await page.locator('details.advanced').evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
    await expect(page.getByLabel('שם משפחה (לא חובה)')).toBeHidden();
    await expect(page.locator('.badge')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'מקורות ורישיונות' })).toBeVisible();
  });

  test('given name only with default selections generates the Ashkenaz male reading', async ({ page }) => {
    await fill(page, { name: 'יעקב' });
    await expect(preview(page)).toHaveText('י ע ק ב');
    await submit(page);
    const h = await headings(page);
    expect(h.slice(-2)).toEqual(['קדיש יתום', 'אל מלא רחמים']);
    await expect(page.locator('.memorial')).toHaveText('לעילוי נשמת יעקב');
  });

  test('advanced options expand, collapse, keep their values and flag changes', async ({ page }) => {
    await fill(page, { name: 'אל', family: 'כהן' });
    await page.getByLabel('לכלול את שם המשפחה באותיות תהילים קי״ט').check();
    await page.getByText('אפשרויות נוספות').click(); // collapse
    expect(await page.locator('details.advanced').evaluate((e) => (e as HTMLDetailsElement).open)).toBe(false);
    await expect(page.getByLabel('שם משפחה (לא חובה)')).toBeHidden();
    await expect(page.locator('.badge')).toBeVisible();
    await expect(preview(page)).toHaveText('א ל כ ה נ');
    await page.getByText('אפשרויות נוספות').click(); // expand again
    await expect(page.getByLabel('שם משפחה (לא חובה)')).toHaveValue('כהן');
    await expect(page.getByLabel('לכלול את שם המשפחה באותיות תהילים קי״ט')).toBeChecked();
    await expect(page.getByLabel('לכלול את שם ההורה באותיות תהילים קי״ט')).not.toBeChecked();
  });

  test('invalid family name opens the advanced section on submit', async ({ page }) => {
    await fill(page, { name: 'יעקב', family: 'Cohen' });
    await page.getByText('אפשרויות נוספות').click(); // collapse
    await submit(page);
    await expect(page.getByLabel('שם משפחה (לא חובה)')).toBeVisible();
    await expect(page.getByRole('alert').first()).toContainText('אינו אות עברית');
  });

  test('changing tradition after typing a parent name does not reinterpret it', async ({ page }) => {
    await fill(page, { name: 'דני', parent: 'שבתאי' });
    await page.getByLabel('עדות המזרח').check();
    await expect(page.getByLabel(/^שם האב \(לא חובה\)$/)).toHaveValue('שבתאי');
    await expect(page.getByLabel(/^שם האם \(לא חובה\)$/)).toHaveCount(0);
    await expect(page.locator('.badge')).toBeVisible();
    await submit(page);
    await expect(page.locator('.memorial')).toContainText('דני בן שבתאי');
  });

  test('changing tradition with no parent name switches the label', async ({ page }) => {
    await page.getByLabel('עדות המזרח').check();
    await expect(page.getByLabel(/^שם האם \(לא חובה\)$/)).toBeVisible();
    await page.getByLabel('אשכנז').check();
    await expect(page.getByLabel(/^שם האב \(לא חובה\)$/)).toBeVisible();
  });

  test('mobile: touch targets >= 44px, controls labelled, short main screen', async ({ page }) => {
    const small = await page.evaluate(() => {
      const out: string[] = [];
      const els = document.querySelectorAll<HTMLElement>('button, summary, fieldset.segmented label, input:not([type=radio]):not([type=checkbox])');
      els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height < 44) out.push(e.tagName + ':' + (e.textContent || '').slice(0, 20)); });
      return out;
    });
    expect(small).toEqual([]);
    const unlabeled = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLInputElement>('input')).filter((i) => i.getBoundingClientRect().width > 0 && !i.labels?.length).length);
    expect(unlabeled).toBe(0);
    expect(await page.evaluate(() => document.querySelectorAll('fieldset legend').length)).toBeGreaterThanOrEqual(2);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(h).toBeLessThanOrEqual(900);
    // keyboard: segmented radios are focusable
    await page.getByLabel('עדות המזרח').focus();
    await expect(page.getByLabel('עדות המזרח')).toBeFocused();
    await shot(page, '10-home-simplified');
    await fill(page, { name: 'שרה', parent: 'רחל' });
    await page.getByText('אפשרויות נוספות').click();
    await shot(page, '11-home-advanced-open');
  });
});

test('beta notice is shown on the home screen', async ({ page }) => {
  await expect(page.getByText('גרסת ניסיון – סדר התפילות והנוסחים עדיין בתהליך בדיקה. קיימים הבדלים בין מנהגי הקהילות.')).toBeVisible();
});
