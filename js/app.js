import { CARDS, TOPICS } from './cards.js';
import { LESSONS } from './lessons.js';
import { BOOKS } from './books.js';
import { art, MOTIFS } from './art.js';
import { load, save } from './store.js';
import { parseWeekly } from './weekly-rules.js';
import { pickBatch, dayKey, addDays, streak, toggleSave, gradeReview, markSeen, markSkipped, markStudied, dueReviews } from './logic.js';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const READ_MS = 1500;
let state = load();
let batch = [];
let batchDay = dayKey();
let warned = false;

const lessons = { ...LESSONS };
const books = { ...BOOKS };
let weekly = [];
const bookCards = () => Object.entries(books).map(([id, b]) => ({ id: `book-${id}`, topic: b.topic, head: b.title, body: b.idea, art: b.steps[0].art, book: id, added: b.added }));
const deck = () => [...CARDS, ...weekly, ...bookCards()];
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

const deeper = card => `<button class="btn" data-act="deeper">${card.book ? 'Read the summary' : 'Go deeper'}${icon('next')}</button>`;
const byline = card => card.book ? `<p class="note">${esc(books[card.book].author)}, ${esc(books[card.book].year)}</p>` : '';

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
    <header class="card-top"><span>${TOPICS[card.topic]}${card.book ? ' book' : ''}</span>${ticks(i)}</header>
    ${art(card.art)}
    <div class="copy">
      <h2>${esc(card.head)}</h2>${byline(card)}
      ${review ? '<p class="body prompt">You saved this one. Say what you remember, then check.</p>' : ''}${answer}
      ${i === 0 && !state.hinted ? '<p class="note hint">Swipe left to go deeper, up for the next idea</p>' : ''}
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
}

/* ---------- Weekly additions ---------- */

const WEEKLY = 'weekly.json';
const KNOWN = {
  motifs: Object.keys(MOTIFS),
  headlines: CARDS.map(c => c.head),
  books: Object.values(BOOKS).map(b => b.title),
};
const weeklyStore = () => self.caches?.open('weekly').catch(() => undefined);

/** Use a weekly file, unless it has fewer ideas than we already hold: additions only, nothing is taken away. */
async function takeWeekly(res) {
  const found = parseWeekly(await res.json(), KNOWN);
  if (found.cards.length < weekly.length) return false;
  weekly = found.cards;
  Object.assign(lessons, found.lessons);
  Object.assign(books, found.books);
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
    deeper: () => goDeeper(card),
    open: () => openDeck(el.dataset.deck),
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

/* ---------- Swipe left on a card to go deeper ---------- */

function goDeeper(card) {
  update(markStudied(state, card));
  if (card.book || card.lesson) openDeck(card.book || card.lesson);
  else openDeck(null, { topic: card.topic, title: card.head, steps: card.more });
}

// The card follows the finger. Up and down stays with the browser's own scrolling (touch-action: pan-y).
let drag = null;
const dropCard = () => { drag?.el.style.removeProperty('transform'); drag?.el.classList.remove('dragging'); drag = null; };
feed.addEventListener('pointerdown', e => {
  const el = e.target.closest('.card[data-id]');
  // A review stays shut until its answer is showing.
  if (el && e.isPrimary && !e.target.closest('button') && !$('.body:not(.prompt)', el).hidden) drag = { el, x: e.clientX, y: e.clientY };
});
feed.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.on) {
    if (Math.abs(e.clientY - drag.y) > 12 && Math.abs(e.clientY - drag.y) > Math.abs(dx)) return dropCard();
    if (dx > -10) return;
    drag.on = true;
    drag.el.classList.add('dragging');
    feed.setPointerCapture(e.pointerId);
  }
  drag.el.style.transform = `translateX(${Math.min(0, dx)}px)`;
});
feed.addEventListener('pointerup', e => {
  if (!drag) return;
  const open = drag.on && e.clientX - drag.x < -50;
  const card = findCard(drag.el.dataset.id);
  dropCard();
  if (open) goDeeper(card);
});
feed.addEventListener('pointercancel', dropCard);

/* ---------- Lessons, books and the pages behind a card ---------- */

const dialog = $('#lesson');
let deckId = null; // null for the pages behind a card, which have no quiz to record
const findDeck = id => lessons[id] || books[id];

function openDeck(id, l = findDeck(id)) {
  deckId = id;
  const options = l.quiz?.options.map((text, i) => ({ text, right: i === l.quiz.answer })).sort(() => Math.random() - 0.5);
  const total = l.steps.length + (l.quiz ? 1 : 0);
  dialog.dataset.topic = l.topic;
  dialog.innerHTML = `
    <header class="lesson-top">
      <h2 id="lesson-title">${esc(l.title)}</h2>
      <button class="btn round quiet" data-go="close" aria-label="Close">${icon('close')}</button>
    </header>
    <div class="track" tabindex="-1">
      ${l.steps.map(s => `<section class="step">${art(s.art)}<div class="copy"><h3>${esc(s.head)}</h3><p class="body">${esc(s.text)}</p></div></section>`).join('')}
      ${l.quiz ? `<section class="step quiz">
        <h3>${esc(l.quiz.q)}</h3>
        <div class="options">${options.map(o => `<button class="option" data-right="${o.right}"><span>${esc(o.text)}</span></button>`).join('')}</div>
        <p class="body verdict" role="status"></p>
      </section>` : ''}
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
  // Swiping back past the first screen, or on past the last, closes it.
  let from = null;
  track.addEventListener('touchstart', e => { from = { x: e.touches[0].clientX, y: e.touches[0].clientY, at: Number(track.dataset.at) }; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - from.x;
    if (Math.abs(dx) < 70 || Math.abs(dx) < 1.5 * Math.abs(e.changedTouches[0].clientY - from.y)) return;
    const unanswered = $('.option:not(:disabled)', dialog);
    if ((dx > 0 && from.at === 0) || (dx < 0 && from.at === total - 1 && !unanswered)) dialog.close();
  });
  show();
  settle();
  track.focus();
}

function answer(btn) {
  const { quiz, title, author } = findDeck(deckId);
  const right = btn.dataset.right === 'true';
  for (const o of dialog.querySelectorAll('.option')) {
    o.disabled = true;
    if (o.dataset.right === 'true') { o.classList.add('right'); o.insertAdjacentHTML('beforeend', icon('check')); }
    else if (o === btn) { o.classList.add('wrong'); o.insertAdjacentHTML('beforeend', icon('close')); }
  }
  $('.verdict', dialog).textContent = `${right ? 'Right.' : 'Not quite.'} ${quiz.why}`;
  const firstTime = !state.lessons[deckId];
  update({ ...state, lessons: { ...state.lessons, [deckId]: { day: dayKey(), right } } });
  if (firstTime) toast(`${author ? 'Book' : 'Lesson'} finished: ${title}`);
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
  if (!$('#library').hidden) renderLibrary();
});
addEventListener('popstate', () => { if (dialog.open) dialog.close(); });

/* ---------- Library, Saved and Stats ---------- */

const shelf = decks => `<ul class="lessons">${Object.entries(decks).reverse().map(([id, l]) => `<li data-topic="${l.topic}"><button data-act="open" data-deck="${id}"><span>${esc(l.title)}${l.author ? `<small>${esc(l.author)}</small>` : ''}</span>${state.lessons[id] ? `<em>Done${icon('check')}</em>` : icon('next')}</button></li>`).join('')}</ul>`;

function renderLibrary() {
  $('#library').innerHTML = `<h1 tabindex="-1">Library</h1><h2>Book summaries</h2>${shelf(books)}<h2>Lessons</h2>${shelf(lessons)}`;
}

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
  const finished = from => Object.keys(state.lessons).filter(id => from[id]).length;
  const also = [[finished(lessons), 'lesson'], [finished(books), 'book']].filter(([n]) => n).map(([n, what]) => plural(n, what)).join(' and ');
  const week = [...Array(7).keys()].map(i => addDays(today, i - 6));
  const name = (d, opt) => new Date(`${d}T12:00`).toLocaleDateString('en-US', opt);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  $('#stats').innerHTML = `<h1 tabindex="-1">${run > 1 ? `${run} days in a row` : run === 1 ? 'Day one. Nice start.' : 'Ready when you are'}</h1>
    <p class="body">${read ? `You’ve read ${plural(read, 'idea')}${also ? ` and finished ${also}` : ''}.` : 'Read one idea and your week starts filling in.'}</p>
    <ol class="week" aria-label="Ideas read each day this week">${week.map(d => `<li${state.days[d] ? ' class="on"' : ''}${d === today ? ' aria-current="date"' : ''}><span aria-hidden="true">${name(d, { weekday: 'narrow' })}</span><b aria-label="${name(d, { weekday: 'long' })}: ${state.days[d] || 0}">${state.days[d] || 0}</b></li>`).join('')}</ol>
    ${standalone ? '' : '<h2>Put Ten on your home screen</h2><p class="body">iPhone: open this page in Safari, tap Share, then Add to Home Screen. Android: open the Chrome menu, then Add to Home screen.</p>'}`;
}

function showTab(tab) {
  for (const id of ['feed', 'library', 'saved', 'stats']) $(`#${id}`).hidden = id !== tab;
  for (const b of document.querySelectorAll('nav [data-tab]')) b.toggleAttribute('aria-current', b.dataset.tab === tab);
  if (tab === 'library') renderLibrary();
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
