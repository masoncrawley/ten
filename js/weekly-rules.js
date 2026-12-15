// Rules for weekly content. The app uses them to refuse anything malformed, and the weekly
// writer uses the same file to check its work before publishing. No imports on purpose.

const TOPICS = ['psychology', 'money', 'history', 'science', 'philosophy'];
const ID = /^wk-[a-z0-9-]{2,50}$/;
const DAY = /^\d{4}-\d\d-\d\d$/;
const PER_TOPIC = 4;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.length <= max && !/[<>]/.test(v);
const plain = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function artOk(v, motifs) {
  const m = typeof v === 'string' && /^([a-z]+)(?::(0(?:\.\d+)?|1))?$/.exec(v);
  return Boolean(m) && motifs.includes(m[1]);
}

function cardFault(c, motifs) {
  if (!isObj(c)) return 'is not a card';
  if (typeof c.id !== 'string' || !ID.test(c.id)) return 'id must look like wk-short-name';
  if (!TOPICS.includes(c.topic)) return 'unknown topic';
  if (!text(c.head, 8, 60)) return 'headline must be 8 to 60 characters';
  if (!text(c.body, 90, 240)) return 'body must be 90 to 240 characters';
  if (!artOk(c.art, motifs)) return 'unknown art';
  if (!text(c.wiki, 2, 100)) return 'needs a Wikipedia article title';
  if (typeof c.added !== 'string' || !DAY.test(c.added)) return 'added must be a date like 2026-12-20';
  return '';
}

function lessonFault(id, l, motifs) {
  if (!ID.test(id)) return 'id must look like wk-short-name';
  if (!isObj(l) || !TOPICS.includes(l.topic)) return 'unknown topic';
  if (!text(l.title, 5, 45)) return 'title must be 5 to 45 characters';
  if (!Array.isArray(l.steps) || l.steps.length !== 4) return 'needs exactly 4 screens';
  for (const s of l.steps) if (!isObj(s) || !text(s.head, 3, 45) || !text(s.text, 30, 200) || !artOk(s.art, motifs)) return 'a screen has bad art or text of the wrong length';
  const q = l.quiz;
  if (!isObj(q) || !text(q.q, 8, 160) || !text(q.why, 15, 230)) return 'quiz question or explanation is missing or too long';
  if (!Array.isArray(q.options) || q.options.length !== 3 || !q.options.every(o => text(o, 1, 110)) || new Set(q.options).size !== 3) return 'quiz needs 3 different options';
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 2) return 'quiz answer must be 0, 1 or 2';
  return '';
}

/**
 * Keep what is valid, drop what is not.
 * @param {unknown} raw parsed weekly.json
 * @param {{motifs: string[], lessonTopics: Record<string,string>, headlines: string[]}} ctx what the app already has
 */
export function parseWeekly(raw, { motifs, lessonTopics, headlines }) {
  const problems = [];
  const lessons = {};
  const cards = [];
  const file = isObj(raw) ? raw : {};
  for (const [id, l] of Object.entries(isObj(file.lessons) ? file.lessons : {})) {
    const fault = lessonFault(id, l, motifs);
    if (fault) { problems.push(`lesson ${id}: ${fault}`); continue; }
    lessons[id] = {
      topic: l.topic, title: l.title,
      steps: l.steps.map(s => ({ art: s.art, head: s.head, text: s.text })),
      quiz: { q: l.quiz.q, options: [...l.quiz.options], answer: l.quiz.answer, why: l.quiz.why },
    };
  }
  const ids = new Set();
  const heads = new Set(headlines.map(plain));
  for (const c of Array.isArray(file.cards) ? file.cards : []) {
    let fault = cardFault(c, motifs);
    if (!fault && ids.has(c.id)) fault = 'id is used twice';
    if (!fault && heads.has(plain(c.head))) fault = 'headline is already in the app';
    if (fault) { problems.push(`card ${isObj(c) ? c.id : '?'}: ${fault}`); continue; }
    ids.add(c.id);
    heads.add(plain(c.head));
    const kept = { id: c.id, topic: c.topic, head: c.head, body: c.body, art: c.art, wiki: c.wiki, added: c.added };
    if (c.lesson !== undefined) {
      const topic = Object.hasOwn(lessons, c.lesson) ? lessons[c.lesson].topic : Object.hasOwn(lessonTopics, c.lesson) ? lessonTopics[c.lesson] : null;
      if (topic === c.topic) kept.lesson = c.lesson;
      else problems.push(`card ${c.id}: lesson "${c.lesson}" does not exist or is from another topic`);
    }
    cards.push(kept);
  }
  return { cards, lessons, problems };
}

/** For the weekly writer: list everything wrong with going from `before` to `after`. Empty means publish. */
export function checkUpdate(before, after, ctx) {
  const { problems } = parseWeekly(after, ctx);
  const out = [...problems];
  const afterCards = Array.isArray(after?.cards) ? after.cards : [];
  const afterLessons = isObj(after?.lessons) ? after.lessons : {};
  before.cards.forEach((c, i) => { if (JSON.stringify(c) !== JSON.stringify(afterCards[i])) out.push(`existing card ${c.id} was changed, moved or removed`); });
  for (const id in before.lessons) if (JSON.stringify(before.lessons[id]) !== JSON.stringify(afterLessons[id])) out.push(`existing lesson ${id} was changed or removed`);
  const added = afterCards.slice(before.cards.length).filter(isObj);
  for (const t of TOPICS) {
    const n = added.filter(c => c.topic === t).length;
    if (n !== PER_TOPIC) out.push(`${t}: ${n} new cards, expected ${PER_TOPIC}`);
  }
  for (const c of added) if (typeof c.source !== 'string' || !/^https:\/\/\S+$/.test(c.source)) out.push(`card ${c.id}: needs a source link starting with https://`);
  const newLessons = Object.keys(afterLessons).filter(id => !Object.hasOwn(before.lessons, id)).length;
  if (newLessons !== 1) out.push(`${newLessons} new lessons, expected 1`);
  return out;
}
