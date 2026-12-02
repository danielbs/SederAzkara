/**
 * Hebrew attribution and license information shown in the app (works offline: bundled).
 * Kept explicit so a reviewer can read it; tests check it matches the data files.
 */
export interface AttributionEntry {
  /** Prayer file id, or a free key for non-prayer entries. */
  id: string;
  title: string;
  source: string;
  links: { label: string; url: string }[];
  attribution?: string;
  license: string;
  licenseUrl?: string;
  modifications: string[];
}

const CC_BY_SA = 'https://creativecommons.org/licenses/by-sa/4.0/deed.he';
const NAME_SUB = 'במקום השם הכללי ("פלוני בן פלוני") מוכנס שם הנפטר/ת בצורה: שם פרטי + בן/בת + שם ההורה. אם לא הוזן שם הורה, מוכנס השם הפרטי בלבד.';
const WS_TXT = 'הטקסט הומר מ־HTML לטקסט פשוט; הנוסח, הניקוד והכתיב לא שונו.';

export const CODE_LICENSE = {
  title: 'קוד היישום',
  license: 'MIT',
  licenseUrl: 'https://opensource.org/license/mit',
  note: 'קוד פתוח, ללא פרסומות, מעקב או שרת. כל עיבוד השמות מתבצע במכשיר שלך.',
};

export const TEHILLIM: AttributionEntry = {
  id: 'tehillim',
  title: 'ספר תהילים (כל הפרקים)',
  source: 'ספריא (Sefaria), מהדורת "Tanach with Nikkud", המבוססת על tanach.us',
  links: [
    { label: 'תהילים בספריא', url: 'https://www.sefaria.org/Psalms' },
    { label: 'tanach.us', url: 'http://www.tanach.us/Tanach.xml' },
  ],
  license: 'רשות הציבור (Public Domain)',
  modifications: [
    'הטקסט נשמר כפי שהתקבל מהמקור (ניקוד, מקף, סוף פסוק, חלוקת פסוקים).',
    'במקומות שבהם המקור מציג כתיב וקרי ("כתיב [קרי]") מוצג בקריאה רק הקרי המנוקד. הכתיב אינו מוצג.',
  ],
};

export const PRAYER_ATTRIBUTIONS: AttributionEntry[] = [
  {
    id: 'kaddish-ashkenaz',
    title: 'קדיש יתום — נוסח אשכנז',
    source: 'ספריא: "Siddur Ashkenaz, Kaddish, Mourner\'s Kaddish", מהדורת דעת (Daat Siddur Ashkenaz)',
    links: [
      { label: 'הטקסט בספריא', url: 'https://www.sefaria.org/Siddur_Ashkenaz%2C_Kaddish%2C_Mourner%27s_Kaddish.1-7?lang=he' },
      { label: 'מקור המהדורה (דעת)', url: 'http://www.daat.ac.il/daat/sidurim/tohen3.htm' },
    ],
    license: 'רשות הציבור (Public Domain)',
    modifications: ['תגיות עיצוב הומרו לטקסט פשוט; התוויות "אבל/קהל" והתשובות נשמרו כבמקור. הניקוד נשמר כבמקור.'],
  },
  {
    id: 'kaddish-edot-hamizrach',
    title: 'קדיש יתום (קדיש יהא שלמא) — נוסח עדות המזרח',
    source: 'ויקיטקסט העברית, הדף "קדיש יתום", הפרק העצמאי "נוסח עדות המזרח", גרסה 3000471',
    links: [
      { label: 'הגרסה הקבועה', url: 'https://he.wikisource.org/w/index.php?title=%D7%A7%D7%93%D7%99%D7%A9_%D7%99%D7%AA%D7%95%D7%9D&oldid=3000471' },
      { label: 'היסטוריית עריכות ורשימת התורמים', url: 'https://he.wikisource.org/w/index.php?title=%D7%A7%D7%93%D7%99%D7%A9_%D7%99%D7%AA%D7%95%D7%9D&action=history' },
    ],
    attribution: 'תורמי ויקיטקסט העברית, "קדיש יתום", גרסה 3000471',
    license: 'CC BY-SA 4.0',
    licenseUrl: CC_BY_SA,
    modifications: [WS_TXT, 'שורת ההנחיה "הקהל עונה אמן…" הועברה להערות מעל התפילה.'],
  },
  {
    id: 'el-maleh-male',
    title: 'אל מלא רחמים — לנפטר',
    source: 'ויקיטקסט העברית, הדף "תפילות ומזמורים לבית קברות", הפרק "לנפטר", גרסה 3089053',
    links: [
      { label: 'הגרסה הקבועה', url: 'https://he.wikisource.org/w/index.php?title=%D7%AA%D7%A4%D7%99%D7%9C%D7%95%D7%AA_%D7%95%D7%9E%D7%96%D7%9E%D7%95%D7%A8%D7%99%D7%9D_%D7%9C%D7%91%D7%99%D7%AA_%D7%A7%D7%91%D7%A8%D7%95%D7%AA&oldid=3089053' },
      { label: 'היסטוריית עריכות ורשימת התורמים', url: 'https://he.wikisource.org/w/index.php?title=%D7%AA%D7%A4%D7%99%D7%9C%D7%95%D7%AA_%D7%95%D7%9E%D7%96%D7%9E%D7%95%D7%A8%D7%99%D7%9D_%D7%9C%D7%91%D7%99%D7%AA_%D7%A7%D7%91%D7%A8%D7%95%D7%AA&action=history' },
    ],
    attribution: 'תורמי ויקיטקסט העברית, "תפילות ומזמורים לבית קברות", גרסה 3089053',
    license: 'CC BY-SA 4.0',
    licenseUrl: CC_BY_SA,
    modifications: [WS_TXT, NAME_SUB],
  },
  {
    id: 'el-maleh-female',
    title: 'אל מלא רחמים — לנפטרת',
    source: 'ויקיטקסט העברית, הדף "תפילות ומזמורים לבית קברות", הפרק "לנפטרת", גרסה 3089053',
    links: [
      { label: 'הגרסה הקבועה', url: 'https://he.wikisource.org/w/index.php?title=%D7%AA%D7%A4%D7%99%D7%9C%D7%95%D7%AA_%D7%95%D7%9E%D7%96%D7%9E%D7%95%D7%A8%D7%99%D7%9D_%D7%9C%D7%91%D7%99%D7%AA_%D7%A7%D7%91%D7%A8%D7%95%D7%AA&oldid=3089053' },
      { label: 'היסטוריית עריכות ורשימת התורמים', url: 'https://he.wikisource.org/w/index.php?title=%D7%AA%D7%A4%D7%99%D7%9C%D7%95%D7%AA_%D7%95%D7%9E%D7%96%D7%9E%D7%95%D7%A8%D7%99%D7%9D_%D7%9C%D7%91%D7%99%D7%AA_%D7%A7%D7%91%D7%A8%D7%95%D7%AA&action=history' },
    ],
    attribution: 'תורמי ויקיטקסט העברית, "תפילות ומזמורים לבית קברות", גרסה 3089053',
    license: 'CC BY-SA 4.0',
    licenseUrl: CC_BY_SA,
    modifications: [WS_TXT, NAME_SUB],
  },
  {
    id: 'hashkava-male',
    title: 'השכבה — לנפטר',
    source: 'ספריא: "Siddur Edot HaMizrach, Fast Days and Mourning, Mourning", מהדורת Shaliehsaboo',
    links: [{ label: 'הטקסט בספריא', url: 'https://www.sefaria.org/Siddur_Edot_HaMizrach%2C_Fast_Days_and_Mourning%2C_Mourning?lang=he' }],
    license: 'CC0 (ללא שמירת זכויות)',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.he',
    modifications: ['תגיות עיצוב הוסרו.', NAME_SUB.replace('"פלוני בן פלוני"', '"פב״פ"')],
  },
  {
    id: 'hashkava-female',
    title: 'השכבה — לנפטרת',
    source: 'ספריא: "Siddur Edot HaMizrach, Fast Days and Mourning, Mourning", מהדורת Shaliehsaboo',
    links: [{ label: 'הטקסט בספריא', url: 'https://www.sefaria.org/Siddur_Edot_HaMizrach%2C_Fast_Days_and_Mourning%2C_Mourning?lang=he' }],
    license: 'CC0 (ללא שמירת זכויות)',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.he',
    modifications: ['תגיות עיצוב הוסרו.', NAME_SUB.replace('"פלוני בן פלוני"', '"פב״פ"')],
  },
];
