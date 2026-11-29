/**
 * Tell search engines (Yandex, Bing, Seznam, Naver… via api.indexnow.org) that the site's pages changed.
 * Reads the URLs from the built sitemap, so run it after `astro build` and after the deploy is live.
 * The key is public by design: it must be served as /<key>.txt from the site root (see public/).
 *
 * Usage: node scripts/indexnow.mjs   (npm run indexnow)
 */
import { readdir, readFile } from 'node:fs/promises';

const KEY = '7e2e34effd8684722008c04cd9511966';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const DIST = new URL('../dist/', import.meta.url);

async function sitemapUrls() {
  const files = (await readdir(DIST)).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  if (!files.length) throw new Error('No sitemap in dist/ — run `npm run build` first.');
  const xml = (await Promise.all(files.map((f) => readFile(new URL(f, DIST), 'utf8')))).join('\n');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  const urlList = await sitemapUrls();
  const { host, origin } = new URL(urlList[0]);
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList }),
  });
  // 200 = accepted, 202 = accepted, key check pending; anything else is a failure
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
  }
  process.stdout.write(`IndexNow: ${res.status}, submitted ${urlList.length} URLs for ${host}\n`);
}

main().catch((err) => {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
