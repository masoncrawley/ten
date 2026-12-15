// Extra cards from Wikipedia's free API, used once the built-in cards run low.
import { cleanExtract } from './logic.js';
import { MOTIFS } from './art.js';

const CATEGORIES = {
  psychology: ['Cognitive biases', 'Psychological effects', 'Memory biases'],
  money: ['Behavioral finance', 'Economics effects', 'Market failure', 'Economic bubbles'],
  history: ['Archaeological forgeries', 'Trade routes', 'Seven Wonders of the Ancient World', 'History of cryptography', 'Undeciphered writing systems'],
  science: ['Optical phenomena', 'Biological rules', 'Animal intelligence', 'Physical phenomena'],
  philosophy: ['Thought experiments', 'Paradoxes', 'Ethical theories', 'Stoicism'],
};
const SKIP = /^(List of|Outline of|Index of|Timeline of|Template:|Glossary of)/i;
const pick = list => list[Math.floor(Math.random() * list.length)];

/** Fetch up to 20 cards for one topic. Throws when offline or refused; the caller carries on without them. */
export async function fetchCards(topic, have) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', origin: '*',
    generator: 'categorymembers', gcmtitle: `Category:${pick(CATEGORIES[topic])}`, gcmtype: 'page', gcmlimit: '20',
    gcmsort: 'sortkey', gcmstartsortkeyprefix: pick([...'ABCDEFGHILMP']),
    prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '4', exlimit: '20',
  });
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Wikipedia answered ${res.status}`);
  const pages = (await res.json()).query?.pages ?? [];
  const motifs = Object.keys(MOTIFS);
  return pages
    .map(p => ({
      id: `w${p.pageid}`, topic, head: String(p.title).replace(/\s*\([^)]*\)$/, ''), body: cleanExtract(p.extract, 300),
      art: motifs[p.pageid % motifs.length], wiki: p.title, source: 'wikipedia',
    }))
    .filter(c => c.body.length > 80 && c.head.length <= 60 && !SKIP.test(c.wiki) && !have.has(c.id) && !have.has(c.wiki));
}
