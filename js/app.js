import { CARDS, TOPICS } from './cards.js';
import { LESSONS } from './lessons.js';
import { art, MOTIFS } from './art.js';
import { fetchCards } from './wiki.js';
import { load, save } from './store.js';
import { parseWeekly } from './weekly-rules.js';
import { pickBatch, dayKey, addDays, streak, toggleSave, gradeReview, markSeen, markSkipped, markStudied, dueReviews } from './logic.js';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const wikiUrl = title => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/’/g, "'").replace(/ /g, '_'))}`;

const READ_MS = 1500;
let state = load();
let batch = [];
let batchDay = dayKey();
let warned = false;

const lessons = { ...LESSONS };
let weekly = [];
const deck = () => [...CARDS, ...weekly, ...state.extra];
const findCard = id => deck().find(c => c.id === id);

function update(next) {
  if (next === state) return;
  state = next;
  if (!save(state) && !warned) { warned = true; toast('Your phone’s storage is full, so progress won’t be kept.'); }
}

let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------- Feed ---------- */

const ticks = i => `<span class="ticks" role="img" aria-label="Idea ${i + 1} of ${batch.length}">${batch.map((_, n) => `<i${n <= i ? ' class="on"' : ''}></i>`).join('')}</span>`;

const deeper = card => card.lesson
  ? `<button class="btn" data-act="lesson" data-lesson="${card.lesson}">${icon('lesson')}Go deeper</button>`
  : `<a class="btn" data-act="article" href="${wikiUrl(card.wiki)}" target="_blank" rel="noopener">${icon('article')}Read more</a>`;

const heart = card => {
  const on = Boolean(state.saved[card.id]);
  return `<button class="btn round" data-act="save" aria-pressed="${on}" aria-label="Save this idea">${icon('heart')}</button>`;
};

function cardHTML({ card, review }, i) {
  const answer = `<p class="body"${review ? ' hidden' : ''}>${esc(card.body)}</p>`;
  const actions = review
    ? `<div class="actions" data-step="ask"><button class="btn" data-act="reveal">Show me</button></div>
       <div class="actions" data-step="grade" hidden><button class="btn" data-act="grade" data-ok="1">I remembered</button><button class="btn quiet" data-act="grade">I forgot</button></div>`
    : `<div class="actions">${deeper(card)}${heart(card)}</div>`;
  return `<article class="card" data-topic="${card.topic}" data-id="${esc(card.id)}" data-index="${i}"${review ? ' data-review' : ''}>
    <header class="card-top"><span>${TOPICS[card.topic]}</span>${ticks(i)}</header>
    ${art(card.art)}
    <div class="copy">
      <h2>${esc(card.head)}</h2>
      ${review ? '<p class="body prompt">You saved this one. Say what you remember, then check.</p>' : ''}${answer}
      ${card.source ? '<p class="note">Text from Wikipedia, CC BY-SA</p>' : ''}
      ${i === 0 && !state.hinted ? '<p class="note hint">Swipe up for the next idea</p>' : ''}
    </div>
    ${actions}
  </article>`;
}

const stopHTML = () => `<section class="card stop" data-topic="plain" aria-labelledby="stop-title">
    <div class="stop-recap">
      <h2 id="stop-title">That’s ${plural(batch.length, 'idea')}. Good place to stop.</h2>
      <ul class="recap">${batch.map(({ card }) => `<li data-topic="${card.topic}">${esc(card.head)}</li>`).join('')}</ul>
    </div>
    <div class="actions"><button class="btn" data-act="finish">Done for now</button><button class="btn quiet" data-act="more">10 more</button></div>
  </section>`;

function doneHTML() {
  const due = dueReviews(deck(), state, addDays(dayKey(), 1)).length;
  return `<div class="stop-recap">
      ${art('moon')}
      <h2 tabindex="-1">Done. You can close the app.</h2>
      <p class="body">${plural(state.days[dayKey()] || 0, 'idea')} read today.${due ? ` ${plural(due, 'saved idea')} will be ready to review tomorrow.` : ''}</p>
    </div>
    <div class="actions"><button class="btn quiet" data-act="more">10 more</button></div>`;
}

const feed = $('#feed');
let current = null;
let arrivedAt = 0;
let readTimer;

// The current card is the one crossing the middle of the screen, however tall it is.
const watcher = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) arrive(e.target);
}, { root: feed, rootMargin: '-50% 0px -50% 0px' });

const isNew = el => el?.dataset.id && !('review' in el.dataset) && !state.seen[el.dataset.id];

function arrive(el) {
  if (el === current) return;
  clearTimeout(readTimer);
  const movedOn = current && Number(el.dataset.index ?? 99) > Number(current.dataset.index ?? 99);
  if (movedOn && isNew(current) && performance.now() - arrivedAt < READ_MS) update(markSkipped(state, findCard(current.dataset.id)));
  current?.classList.remove('current');
  current = el;
  arrivedAt = performance.now();
  el.classList.add('current');
  tint(el.dataset.topic);
  if (Number(el.dataset.index) === 1 && !state.hinted) update({ ...state, hinted: true });
  if (el.dataset.id && !('review' in el.dataset)) readTimer = setTimeout(() => {
    const card = findCard(el.dataset.id);
    if (card) update(markSeen(state, card, dayKey()));
  }, READ_MS);
}

/** Colour the tab bar and the phone's status bar to match the card. */
function tint(topic) {
  document.body.dataset.topic = topic;
  $('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--ground').trim();
}

function newBatch() {
  watcher.disconnect();
  clearTimeout(readTimer);
  current = null;
  batchDay = dayKey();
  batch = pickBatch(deck(), state, batchDay);
  feed.innerHTML = batch.map(cardHTML).join('') + stopHTML();
  feed.scrollTop = 0;
  for (const el of feed.children) watcher.observe(el);
  topUp();
}

/** When unread cards run low, add some from Wikipedia. Quietly does nothing offline. */
async function topUp() {
  const unread = deck().filter(c => !state.seen[c.id]);
  if (unread.length >= 30 || !navigator.onLine) return;
  const have = new Set(deck().flatMap(c => [c.id, c.wiki]));
  const counts = Object.keys(TOPICS).map(t => [t, unread.filter(c => c.topic === t).length]).sort((a, b) => a[1] - b[1]);
  for (const [topic] of counts.slice(0, 2)) {
    try {
      const found = (await fetchCards(topic, have)).slice(0, 15);
      const keep = state.extra.filter(c => state.saved[c.id] || !state.seen[c.id] || state.seen[c.id] > addDays(dayKey(), -30));
      update({ ...state, extra: [...keep, ...found].slice(-400) });
    } catch { return; }
  }
}

/* ---------- Weekly additions ---------- */

const WEEKLY = 'weekly.json';
const KNOWN = {
  motifs: Object.keys(MOTIFS),
  lessonTopics: Object.fromEntries(Object.entries(LESSONS).map(([id, l]) => [id, l.topic])),
  headlines: CARDS.map(c => c.head),
};
const weeklyStore = () => self.caches?.open('weekly').catch(() => undefined);

/** Use a weekly file, unless it has fewer ideas than we already hold: additions only, nothing is taken away. */
async function takeWeekly(res) {
  const found = parseWeekly(await res.json(), KNOWN);
  if (found.cards.length < weekly.length) return false;
  weekly = found.cards;
  Object.assign(lessons, found.lessons);
  return true;
}

/** Fetch the latest weekly file. New ideas join from the next batch, so nothing moves under your thumb. */
async function refreshWeekly() {
  try {
    const res = await fetch(WEEKLY, { cache: 'no-cache' });
    if (!res.ok) return;
    const had = weekly.length;
    const copy = res.clone();
    if (!await takeWeekly(res)) return;
    await (await weeklyStore())?.put(WEEKLY, copy);
    if (had && weekly.length > had) toast(`${plural(weekly.length - had, 'new idea')} added.`);
  } catch { /* offline, or a bad file: keep what we have */ }
}

async function start() {
  try {
    const kept = await (await weeklyStore())?.match(WEEKLY);
    if (kept) await takeWeekly(kept);
  } catch { /* no stored copy */ }
  newBatch();
  refreshWeekly();
}

function onAction(e) {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const holder = el.closest('[data-id]');
  const card = holder && findCard(holder.dataset.id);
  const run = {
    lesson: () => { if (card) update(markStudied(state, card)); openLesson(el.dataset.lesson); },
    article: () => { if (card) update(markStudied(state, card)); },
    save: () => {
      update(toggleSave(state, card, dayKey()));
      const on = Boolean(state.saved[card.id]);
      for (const b of feed.querySelectorAll(`[data-id="${CSS.escape(card.id)}"] [data-act=save]`)) b.setAttribute('aria-pressed', on);
      toast(on ? 'Saved. It comes back tomorrow for a quick review.' : 'Removed from Saved.');
      if (!$('#saved').hidden) { renderSaved(); $('#saved h1').focus(); }
    },
    reveal: () => {
      $('.prompt', holder).hidden = true;
      $('.body:not(.prompt)', holder).hidden = false;
      $('[data-step=ask]', holder).hidden = true;
      $('[data-step=grade]', holder).hidden = false;
      $('[data-step=grade] button', holder).focus({ preventScroll: true });
    },
    grade: () => {
      const remembered = el.dataset.ok === '1';
      update(markSeen(gradeReview(state, card.id, remembered, dayKey()), card, dayKey()));
      const days = Math.round((new Date(`${state.saved[card.id].due}T12:00`) - new Date(`${dayKey()}T12:00`)) / 864e5);
      $('[data-step=grade]', holder).innerHTML = `<p class="note">${remembered ? 'Nice.' : 'That’s fine.'} Back in ${plural(days, 'day')}.</p>`;
      toast(`Back in ${plural(days, 'day')}.`);
    },
    finish: () => { const stop = el.closest('.stop'); stop.innerHTML = doneHTML(); stop.classList.add('done'); $('h2', stop).focus({ preventScroll: true }); },
    more: () => { newBatch(); feed.focus({ preventScroll: true }); },
  }[el.dataset.act];
  run?.();
}

/* ---------- Lessons ---------- */

const dialog = $('#lesson');
let lessonId = null;

function openLesson(id) {
  const l = lessons[id];
  lessonId = id;
  const options = l.quiz.options.map((text, i) => ({ text, right: i === l.quiz.answer })).sort(() => Math.random() - 0.5);
  const total = l.steps.length + 1;
  dialog.dataset.topic = l.topic;
  dialog.innerHTML = `
    <header class="lesson-top">
      <h2 id="lesson-title">${esc(l.title)}</h2>
      <button class="btn round quiet" data-go="close" aria-label="Close lesson">${icon('close')}</button>
    </header>
    <div class="track" tabindex="-1">
      ${l.steps.map(s => `<section class="step">${art(s.art)}<div class="copy"><h3>${esc(s.head)}</h3><p class="body">${esc(s.text)}</p></div></section>`).join('')}
      <section class="step quiz">
        <h3>${esc(l.quiz.q)}</h3>
        <div class="options">${options.map(o => `<button class="option" data-right="${o.right}"><span>${esc(o.text)}</span></button>`).join('')}</div>
        <p class="body verdict" role="status"></p>
      </section>
    </div>
    <footer class="lesson-nav">
      <button class="btn round quiet" data-go="back" aria-label="Previous screen">${icon('back')}</button>
      <span class="ticks" role="img"></span>
      <button class="btn" data-go="next">Next</button>
    </footer>`;
  dialog.showModal();
  history.pushState({ lesson: true }, '');
  const track = $('.track', dialog);
  const show = () => {
    const at = Math.round(track.scrollLeft / track.clientWidth) || 0;
    [...track.children].forEach((s, i) => { s.classList.toggle('current', i === at); s.inert = i !== at; });
    const t = $('.ticks', dialog);
    t.innerHTML = [...Array(total).keys()].map(i => `<i${i <= at ? ' class="on"' : ''}></i>`).join('');
    t.setAttribute('aria-label', `Screen ${at + 1} of ${total}`);
    $('[data-go=back]', dialog).disabled = at === 0;
    $('[data-go=next]', dialog).textContent = at === total - 1 ? 'Finish' : 'Next';
    track.dataset.at = at;
  };
  track.addEventListener('scroll', () => { if (Math.round(track.scrollLeft / track.clientWidth) !== Number(track.dataset.at)) show(); }, { passive: true });
  // `goal` is the screen we are heading to, so quick taps on Next add up instead of getting lost mid-slide.
  const settle = () => { track.dataset.goal = Math.round(track.scrollLeft / track.clientWidth) || 0; };
  track.addEventListener('scrollend', settle);
  track.addEventListener('pointerdown', settle);
  show();
  settle();
  track.focus();
}

function answer(btn) {
  const { quiz, title } = lessons[lessonId];
  const right = btn.dataset.right === 'true';
  for (const o of dialog.querySelectorAll('.option')) {
    o.disabled = true;
    if (o.dataset.right === 'true') { o.classList.add('right'); o.insertAdjacentHTML('beforeend', icon('check')); }
    else if (o === btn) { o.classList.add('wrong'); o.insertAdjacentHTML('beforeend', icon('close')); }
  }
  $('.verdict', dialog).textContent = `${right ? 'Right.' : 'Not quite.'} ${quiz.why}`;
  const firstTime = !state.lessons[lessonId];
  update({ ...state, lessons: { ...state.lessons, [lessonId]: { day: dayKey(), right } } });
  if (firstTime) toast(`Lesson finished: ${title}`);
}

dialog.addEventListener('click', e => {
  const option = e.target.closest('.option');
  if (option) return answer(option);
  const go = e.target.closest('[data-go]')?.dataset.go;
  if (!go) return;
  const track = $('.track', dialog);
  const last = track.children.length - 1;
  if (go === 'close' || (go === 'next' && Number(track.dataset.at) === last)) return dialog.close();
  const goal = Math.min(last, Math.max(0, Number(track.dataset.goal) + (go === 'next' ? 1 : -1)));
  track.dataset.goal = goal;
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  track.scrollTo({ left: goal * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
});
dialog.addEventListener('close', () => {
  if (history.state?.lesson) history.back();
  if (!$('#stats').hidden) renderStats();
});
addEventListener('popstate', () => { if (dialog.open) dialog.close(); });

/* ---------- Saved and Stats ---------- */

function renderSaved() {
  const items = Object.entries(state.saved).map(([id, info]) => ({ card: findCard(id), info })).filter(x => x.card)
    .sort((a, b) => (a.info.on < b.info.on ? 1 : -1));
  $('#saved').innerHTML = `<h1 tabindex="-1">Saved</h1>` + (items.length
    ? `<ul class="saved-list">${items.map(({ card }) => `<li data-topic="${card.topic}" data-id="${esc(card.id)}"><details>
        <summary><span>${esc(card.head)}</span>${icon('down')}</summary>
        <p class="body">${esc(card.body)}</p><div class="actions">${deeper(card)}${heart(card)}</div></details></li>`).join('')}</ul>`
    : `<div class="empty">${art('ring')}<p class="body">Tap the heart on an idea to keep it here. It comes back in your feed the next day, so you remember it.</p><button class="btn" data-tab="feed">Go to the feed</button></div>`);
}

function renderStats() {
  const today = dayKey();
  const run = streak(state.days, today);
  const read = Object.keys(state.seen).length;
  const done = Object.keys(state.lessons).filter(id => lessons[id]).length;
  const week = [...Array(7).keys()].map(i => addDays(today, i - 6));
  const name = (d, opt) => new Date(`${d}T12:00`).toLocaleDateString('en-US', opt);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  $('#stats').innerHTML = `<h1 tabindex="-1">${run > 1 ? `${run} days in a row` : run === 1 ? 'Day one. Nice start.' : 'Ready when you are'}</h1>
    <p class="body">${read ? `You’ve read ${plural(read, 'idea')}${done ? ` and finished ${plural(done, 'lesson')}` : ''}.` : 'Read one idea and your week starts filling in.'}</p>
    <ol class="week" aria-label="Ideas read each day this week">${week.map(d => `<li${state.days[d] ? ' class="on"' : ''}${d === today ? ' aria-current="date"' : ''}><span aria-hidden="true">${name(d, { weekday: 'narrow' })}</span><b aria-label="${name(d, { weekday: 'long' })}: ${state.days[d] || 0}">${state.days[d] || 0}</b></li>`).join('')}</ol>
    <h2>Lessons</h2>
    <ul class="lessons">${Object.entries(lessons).reverse().map(([id, l]) => `<li data-topic="${l.topic}"><button data-act="lesson" data-lesson="${id}"><span>${esc(l.title)}</span>${state.lessons[id] ? `<em>Done${icon('check')}</em>` : icon('next')}</button></li>`).join('')}</ul>
    ${standalone ? '' : '<h2>Put Ten on your home screen</h2><p class="body">iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open the Chrome menu, then Add to Home screen.</p>'}`;
}

function showTab(tab) {
  for (const id of ['feed', 'saved', 'stats']) $(`#${id}`).hidden = id !== tab;
  for (const b of document.querySelectorAll('nav [data-tab]')) b.toggleAttribute('aria-current', b.dataset.tab === tab);
  if (tab === 'saved') renderSaved();
  if (tab === 'stats') renderStats();
  if (tab === 'feed') {
    if (current) { current.scrollIntoView({ block: 'start', behavior: 'instant' }); tint(current.dataset.topic); }
  } else { clearTimeout(readTimer); tint('plain'); $(`#${tab}`).scrollTop = 0; $(`#${tab} h1`).focus({ preventScroll: true }); }
}

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-tab]');
  if (tab) return showTab(tab.dataset.tab);
  onAction(e);
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && batchDay !== dayKey() && !dialog.open) { newBatch(); showTab('feed'); refreshWeekly(); }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => tint(document.body.dataset.topic));

if (history.state?.lesson) history.replaceState(null, ''); // reloaded in the middle of a lesson
start();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
