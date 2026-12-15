// Rules for weekly content. The app uses them to refuse anything malformed, and the publishing
// check uses the same file before anything goes live. No imports on purpose.

const TOPICS = ['psychology', 'money', 'history', 'science', 'philosophy'];
const ID = /^wk-[a-z0-9-]{2,50}$/;
const DAY = /^\d{4}-\d\d-\d\d$/;
const PER_TOPIC = 4;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max && !/[<>]/.test(v) && !/https?:|www\./i.test(v);
const plain = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const day = v => typeof v === 'string' && DAY.test(v);
const entries = v => Object.entries(isObj(v) ? v : {});

function artOk(v, motifs) {
  const m = typeof v === 'string' && /^([a-z]+)(?::(0(?:\.\d+)?|1))?$/.exec(v);
  return Boolean(m) && motifs.includes(m[1]);
}
const pagesOk = (list, count, motifs) => Array.isArray(list) && list.length === count
  && list.every(s => isObj(s) && text(s.head, 3, 45) && text(s.text, 30, 200) && artOk(s.art, motifs));
const copyPages = list => list.map(s => ({ art: s.art, head: s.head, text: s.text }));

function cardFault(c, motifs) {
  if (!isObj(c)) return 'is not a card';
  if (typeof c.id !== 'string' || !ID.test(c.id)) return 'id must look like wk-short-name';
  if (!TOPICS.includes(c.topic)) return 'unknown topic';
  if (!text(c.head, 8, 60)) return 'headline must be 8 to 60 characters';
  if (!text(c.body, 90, 240)) return 'body must be 90 to 240 characters, with no links';
  if (!artOk(c.art, motifs)) return 'unknown art';
  if (!pagesOk(c.more, 3, motifs)) return '"more" must be 3 pages with art, a heading (3 to 45) and text (30 to 200 characters)';
  if (!day(c.added)) return 'added must be a date like 2026-12-20';
  return '';
}

/** A lesson has 4 screens. A book has 6, plus author, year and the idea shown on its feed card. */
function deckFault(id, l, motifs, isBook) {
  const screens = isBook ? 6 : 4;
  if (!ID.test(id)) return 'id must look like wk-short-name';
  if (!isObj(l) || !TOPICS.includes(l.topic)) return 'unknown topic';
  if (!text(l.title, isBook ? 2 : 5, isBook ? 60 : 45)) return 'title is missing or too long';
  if (!pagesOk(l.steps, screens, motifs)) return `needs exactly ${screens} screens with art, a heading (3 to 45) and text (30 to 200 characters)`;
  if (isBook && !(text(l.author, 2, 60) && (Number.isInteger(l.year) || text(l.year, 2, 20)) && text(l.idea, 90, 240) && day(l.added))) return 'needs author, year, idea (90 to 240 characters) and added';
  const q = l.quiz;
  if (!isObj(q) || !text(q.q, 8, 160) || !text(q.why, 15, 230)) return 'quiz question or explanation is missing or too long';
  if (!Array.isArray(q.options) || q.options.length !== 3 || !q.options.every(o => text(o, 1, 110)) || new Set(q.options).size !== 3) return 'quiz needs 3 different options';
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) return 'quiz answer must be 0, 1 or 2';
  return '';
}
const copyDeck = l => ({
  topic: l.topic, title: l.title, steps: copyPages(l.steps),
  quiz: { q: l.quiz.q, options: [...l.quiz.options], answer: l.quiz.answer, why: l.quiz.why },
});

/**
 * Keep what is valid, drop what is not.
 * @param {unknown} raw parsed weekly.json
 * @param {{motifs: string[], headlines: string[], books: string[]}} ctx what the app already has (headlines and book titles)
 */
export function parseWeekly(raw, { motifs, headlines, books: titles }) {
  const problems = [];
  const file = isObj(raw) ? raw : {};
  const lessons = {};
  for (const [id, l] of entries(file.lessons)) {
    const fault = deckFault(id, l, motifs, false);
    if (fault) problems.push(`lesson ${id}: ${fault}`); else lessons[id] = copyDeck(l);
  }
  const books = {};
  const known = new Set(titles.map(plain));
  for (const [id, b] of entries(file.books)) {
    let fault = deckFault(id, b, motifs, true);
    if (!fault && Object.hasOwn(lessons, id)) fault = 'id is already used by a lesson';
    if (!fault && known.has(plain(b.title))) fault = 'this book is already in the app';
    if (fault) { problems.push(`book ${id}: ${fault}`); continue; }
    known.add(plain(b.title));
    books[id] = { ...copyDeck(b), author: b.author, year: b.year, idea: b.idea, added: b.added };
  }
  const cards = [];
  const ids = new Set();
  const heads = new Set(headlines.map(plain));
  for (const c of Array.isArray(file.cards) ? file.cards : []) {
    let fault = cardFault(c, motifs);
    if (!fault && ids.has(c.id)) fault = 'id is used twice';
    if (!fault && heads.has(plain(c.head))) fault = 'headline is already in the app';
    if (fault) { problems.push(`card ${isObj(c) ? c.id : '?'}: ${fault}`); continue; }
    ids.add(c.id);
    heads.add(plain(c.head));
    cards.push({ id: c.id, topic: c.topic, head: c.head, body: c.body, art: c.art, more: copyPages(c.more), added: c.added });
  }
  return { cards, lessons, books, problems };
}

/** For publishing: list everything wrong with going from `before` to `after`. Empty means publish. */
export function checkUpdate(before, after, ctx) {
  const out = [...parseWeekly(after, ctx).problems];
  const afterCards = Array.isArray(after?.cards) ? after.cards : [];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  before.cards.forEach((c, i) => { if (!same(c, afterCards[i])) out.push(`existing card ${c.id} was changed, moved or removed`); });
  const added = afterCards.slice(before.cards.length).filter(isObj).map(c => [`card ${c.id}`, c]);
  for (const t of TOPICS) {
    const n = added.filter(([, c]) => c.topic === t).length;
    if (n !== PER_TOPIC) out.push(`${t}: ${n} new cards, expected ${PER_TOPIC}`);
  }
  for (const kind of ['lessons', 'books']) {
    const had = before[kind];
    const has = isObj(after?.[kind]) ? after[kind] : {};
    for (const id in had) if (!same(had[id], has[id])) out.push(`existing ${kind} entry ${id} was changed or removed`);
    const fresh = Object.entries(has).filter(([id]) => !Object.hasOwn(had, id));
    if (fresh.length !== 1) out.push(`${fresh.length} new ${kind}, expected 1`);
    added.push(...fresh.map(([id, v]) => [`${kind} entry ${id}`, v]));
  }
  for (const [name, v] of added) if (typeof v?.source !== 'string' || !/^https:\/\/\S+$/.test(v.source)) out.push(`${name}: needs a source link starting with https://`);
  return out;
}
