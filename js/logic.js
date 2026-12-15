// Pure rules for the feed: no DOM, no storage, no clock. Every function returns new state.

export const BATCH = 10;
export const REVIEW_DAYS = [1, 3, 7, 16, 35];
const MAX_REVIEWS = 3;

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export const emptyState = () => ({ seen: {}, saved: {}, days: {}, affinity: {}, lessons: {}, extra: [], hinted: false });

/** Turn whatever was in storage into a usable state, dropping anything malformed. */
export function normalize(raw) {
  const s = emptyState();
  if (!isObj(raw)) return s;
  const keep = (key, valid) => {
    if (isObj(raw[key])) for (const [k, v] of Object.entries(raw[key])) if (valid(v)) s[key][k] = v;
  };
  const isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
  keep('seen', isDay);
  keep('saved', v => isObj(v) && isDay(v.due) && Number.isInteger(v.step));
  keep('days', v => Number.isFinite(v) && v > 0);
  keep('affinity', Number.isFinite);
  keep('lessons', v => isObj(v) && isDay(v.day));
  if (Array.isArray(raw.extra)) s.extra = raw.extra.filter(c => isObj(c) && c.id && c.topic && c.head && c.body);
  s.hinted = raw.hinted === true;
  return s;
}

const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Noon avoids landing on the wrong day when the clocks change. */
export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n, 12));
}

export function streak(days, today) {
  let day = days[today] ? today : addDays(today, -1);
  let n = 0;
  while (days[day]) { n++; day = addDays(day, -1); }
  return n;
}

const bump = (s, topic, by) => ({ ...s, affinity: { ...s.affinity, [topic]: (s.affinity[topic] || 0) + by } });

/** 1 is neutral. Favourites reach 3 times that; ignored topics never drop below 0.35. */
export const topicWeight = (s, topic) => Math.min(3, Math.max(0.35, 1 + (s.affinity[topic] || 0) * 0.15));

export function markSeen(s, card, today) {
  if (s.seen[card.id] === today) return s;
  return { ...s, seen: { ...s.seen, [card.id]: today }, days: { ...s.days, [today]: (s.days[today] || 0) + 1 } };
}
export const markSkipped = (s, card) => bump(s, card.topic, -0.5);
export const markStudied = (s, card) => bump(s, card.topic, 1);

export function toggleSave(s, card, today) {
  const saved = { ...s.saved };
  if (saved[card.id]) { delete saved[card.id]; return bump({ ...s, saved }, card.topic, -3); }
  saved[card.id] = { on: today, due: addDays(today, REVIEW_DAYS[0]), step: 0 };
  return bump({ ...s, saved }, card.topic, 3);
}

export function gradeReview(s, id, remembered, today) {
  const item = s.saved[id];
  if (!item) return s;
  const step = remembered ? Math.min(item.step + 1, REVIEW_DAYS.length - 1) : 0;
  return { ...s, saved: { ...s.saved, [id]: { ...item, step, due: addDays(today, REVIEW_DAYS[step]) } } };
}

export const dueReviews = (cards, s, today) =>
  cards.filter(c => s.saved[c.id] && s.saved[c.id].due <= today)
    .sort((a, b) => (s.saved[a.id].due < s.saved[b.id].due ? -1 : 1));

function weightedIndex(weights, rand) {
  let r = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
  return weights.length - 1;
}

export const isRecent = (card, today) => Boolean(card.added) && card.added >= addDays(today, -14);

/** Draw `n` cards: topic first (by weight), then a card from it, favouring recent additions. Avoids three in a row of a topic. */
function draw(pool, n, s, rand, out, today) {
  const byTopic = {};
  for (const c of pool) (byTopic[c.topic] ||= []).push(c);
  while (n > 0) {
    let topics = Object.keys(byTopic).filter(t => byTopic[t].length);
    if (!topics.length) break;
    const [a, b] = out.slice(-2).map(x => x.card.topic);
    if (a && a === b && topics.length > 1) topics = topics.filter(t => t !== a);
    const list = byTopic[topics[weightedIndex(topics.map(t => topicWeight(s, t)), rand)]];
    out.push({ card: list.splice(weightedIndex(list.map(c => (isRecent(c, today) ? 5 : 1)), rand), 1)[0], review: false });
    n--;
  }
}

/** Next batch: new cards, up to 3 due reviews mixed in, then the longest-unseen cards if new ones run out. */
export function pickBatch(cards, s, today, rand = Math.random, size = BATCH) {
  const due = dueReviews(cards, s, today).slice(0, MAX_REVIEWS);
  const fresh = cards.filter(c => !s.seen[c.id] && !s.saved[c.id]);
  const out = [];
  draw(fresh, size - due.length, s, rand, out, today);

  const missing = size - due.length - out.length;
  if (missing > 0) {
    const used = new Set([...due, ...out.map(x => x.card)].map(c => c.id));
    const old = cards.filter(c => !used.has(c.id))
      .sort((a, b) => ((s.seen[a.id] || '') < (s.seen[b.id] || '') ? -1 : 1))
      .slice(0, missing * 2);
    draw(old, missing, s, rand, out, today);
  }
  due.forEach((card, i) => placeReview(out, card, 2 + i * 3));
  return out;
}

/** Put a review near `at`, at a spot that does not make three of one topic in a row. */
function placeReview(out, card, at) {
  const topicAt = i => out[i]?.card.topic;
  const t = card.topic;
  const clashes = i => (topicAt(i - 1) === t && (topicAt(i - 2) === t || topicAt(i) === t)) || (topicAt(i) === t && topicAt(i + 1) === t);
  const spots = [...Array(out.length + 1).keys()].filter(i => i > 0).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  const spot = spots.find(i => !clashes(i)) ?? spots[0] ?? 0;
  out.splice(spot, 0, { card, review: true });
}

/** Tidy a Wikipedia intro and cut it at a sentence end. */
export function cleanExtract(text, max = 320) {
  const t = String(text ?? '').replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').replace(/\s+([,.;])/g, '$1').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.endsWith('.') ? cut.length - 1 : -1);
  return end > 20 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
