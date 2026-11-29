/**
 * Portfolio cases: order, links and screenshots. Language-independent;
 * the copy for each case lives in i18n/ui.ts under cases.items[slug].
 *
 * Screenshots: sites are captured from the live pages (desktop 1200×750, phone 390×844),
 * apps use their App Store slides (420px wide). All in public/assets/cases as WebP.
 */

export type CaseSlug = 'livin' | 'shartrate' | 'reemax' | 'azv' | 'nomadflowers' | 'tazala' | 'savetuba' | 'restapp';

/** a website: drawn as a browser window with a phone peeking from the corner */
export interface SiteMedia {
  kind: 'site';
  desktop: string;
  mobile: string;
}

/** an app: three store slides fanned out on a brand-tinted backdrop */
export interface AppMedia {
  kind: 'app';
  slides: readonly [string, string, string];
  /** backdrop colour, taken from the app's own palette */
  tint: string;
}

export type CaseMedia = SiteMedia | AppMedia;

export interface CaseMeta {
  slug: CaseSlug;
  title: string;
  media: CaseMedia;
  url?: string;
  store?: string;
}

const dir = '/assets/cases';
const site = (slug: CaseSlug): SiteMedia => ({ kind: 'site', desktop: `${dir}/${slug}-desktop.webp`, mobile: `${dir}/${slug}-mobile.webp` });
const app = (slug: CaseSlug, tint: string): AppMedia => ({
  kind: 'app',
  slides: [`${dir}/${slug}-app-1.webp`, `${dir}/${slug}-app-2.webp`, `${dir}/${slug}-app-3.webp`],
  tint,
});
const appStore = (path: string): string => `https://apps.apple.com/kz/app/${path}`;

/** grid order: a site on the left, an app on the right, row after row */
export const cases: readonly CaseMeta[] = [
  { slug: 'livin', title: 'Livin', media: site('livin'), url: 'https://livin.kz', store: appStore('livin/id6474422035') },
  { slug: 'shartrate', title: 'Shart Rate', media: app('shartrate', '#0b5e45'), store: appStore('shart-rate/id6743425144') },
  { slug: 'reemax', title: 'REEMAX', media: site('reemax'), url: 'https://reemax.kz' },
  { slug: 'azv', title: 'AZV Motors', media: app('azv', '#161616'), store: appStore('azv-motors/id6744049292') },
  { slug: 'nomadflowers', title: 'Nomad Flowers', media: site('nomadflowers'), url: 'https://nomadflowers.kz' },
  { slug: 'tazala', title: 'Tazala', media: app('tazala', '#d9edc6'), store: appStore('tazala-phone-cleaner/id6811886174') },
  { slug: 'savetuba', title: 'Save Tuba', media: site('savetuba'), url: 'https://savetuba.com', store: appStore('save-tuba/id6739007851') },
  { slug: 'restapp', title: 'RestApp', media: app('restapp', '#1b1b1b'), store: appStore('restapp/id6758567412') },
];
