import {questions} from './data.js';
import {matchAnswer, selectRound, rank, tier, TIERS, pointsFor} from './engine.js';

const ROUND_SIZE = 7;
const SECONDS = 25;
const RECENT_LIMIT = 14;
const app = document.querySelector('#app');
const rules = document.querySelector('#rules');
const announcement = document.querySelector('#announcement');

// ---------- storage (falls back to memory if the browser blocks it) ----------
let storageOk = true;
const memory = {};
function load(key, fallback) {
  try { const raw = localStorage.getItem(`tbk.${key}`); return raw == null ? fallback : JSON.parse(raw); }
  catch { storageOk = false; return key in memory ? memory[key] : fallback; }
}
function save(key, value) {
  try { localStorage.setItem(`tbk.${key}`, JSON.stringify(value)); }
  catch { storageOk = false; memory[key] = value; }
}

// ---------- helpers ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const maxScore = q => Math.max(...q.answers.map(a => pointsFor(a.score)));
const announce = text => { announcement.textContent = ''; setTimeout(() => { announcement.textContent = text; }, 30); };
const hostOf = url => { try { return new URL(url).pathname.split('/').filter(Boolean).pop().replace(/-/g,' '); } catch { return url; } };

let state = null;
let timerId = null;
let practice = load('practice', false);

function stopTimer() { clearInterval(timerId); timerId = null; }

// ---------- home ----------
function renderHome() {
  stopTimer();
  state = null;
  document.body.classList.add('is-home');
  document.body.classList.remove('is-playing');
  const best = load('best', 0);
  const floaters = ['🌮','🌯','🌶️','🌮','🫔','🌯','🌮','🌶️'];
  app.innerHTML = `
  <div class="scene" aria-hidden="true">
    <div class="sky-stars"></div>
    ${Array.from({length: 14}, (_, i) => `<span class="twinkle" style="--x:${(i * 41 + 7) % 100}%;--y:${(i * 23 + 5) % 48}%;--d:${2.2 + (i % 5) * .7}s;--delay:${-(i * .9)}s"></span>`).join('')}
    <div class="sun"></div>
    ${floaters.map((f, i) => `<span class="floater" style="--x:${8 + i * 12}%;--d:${14 + (i % 3) * 5}s;--delay:${-i * 2.3}s">${f}</span>`).join('')}
    <svg class="dunes" viewBox="0 0 1440 320" preserveAspectRatio="none">
      <path fill="#5b2a6e" d="M0 170 C240 110 420 150 640 130 S1080 90 1440 140 V320 H0Z"/>
      <path fill="#3d1a52" d="M0 220 C300 170 520 230 820 200 S1200 170 1440 210 V320 H0Z"/>
      <g fill="#2a0f3b">
        <path d="M180 230 v-70 a12 12 0 0 1 24 0 v70z M168 200 v-22 a8 8 0 0 1 16 0 v22z M200 190 v-18 a8 8 0 0 1 16 0 v26 h-16z M168 196 h20 v10 h-20z"/>
        <path d="M1180 225 v-90 a14 14 0 0 1 28 0 v90z M1162 185 v-26 a9 9 0 0 1 18 0 v32 h-18z M1206 170 v-22 a9 9 0 0 1 18 0 v30 h-18z"/>
      </g>
      <path fill="#1f0b2e" d="M0 265 C360 240 700 280 1040 255 S1320 245 1440 260 V320 H0Z"/>
    </svg>
  </div>
  <section class="home-center">
    <h1 class="wordmark" aria-label="Taco Bell Krillion"><small aria-hidden="true">TACO BELL</small><span aria-hidden="true">${[...'KRILLION'].map((c, i) => `<span class="letter" style="--i:${i}">${c}</span>`).join('')}</span></h1>
    <p class="tagline">7 prompts · 25 seconds each · rarer answers taste better</p>
    <button class="primary begin" id="start">Begin eating</button>
    <div class="home-links">
      <button class="text-button" id="how">How to play</button>
      <label class="mode-toggle"><input type="checkbox" id="practice" ${practice ? 'checked' : ''}> Practice</label>
      ${best ? `<span>Best ${best}</span>` : ''}
    </div>
    ${storageOk ? '' : '<p class="storage-note">Storage is blocked, so stats reset when you leave.</p>'}
  </section>`;
  app.querySelector('#start').addEventListener('click', startRound);
  app.querySelector('#how').addEventListener('click', () => openRules());
  app.querySelector('#practice').addEventListener('change', e => { practice = e.target.checked; save('practice', practice); });
}

// ---------- game ----------
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tick a number up from `from` to `to`, easing out so it lands softly.
function countUp(el, from, to, ms = 700, format = n => n) {
  if (!el) return;
  if (reduceMotion() || from === to) { el.textContent = format(to); return; }
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / ms, 1);
    el.textContent = format(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Throw a handful of emoji out from an element. Each piece cleans itself up.
function burst(origin, emojis, count = 18) {
  if (!origin || reduceMotion()) return;
  const box = origin.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'burst';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.left = `${box.left + box.width / 2}px`;
  layer.style.top = `${box.top + box.height / 2}px`;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * .4;
    const dist = 90 + Math.random() * 130;
    const bit = document.createElement('span');
    bit.textContent = emojis[i % emojis.length];
    bit.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    bit.style.setProperty('--ty', `${Math.sin(angle) * dist - 60}px`);
    bit.style.setProperty('--r', `${(Math.random() - .5) * 540}deg`);
    bit.style.setProperty('--delay', `${Math.random() * 80}ms`);
    layer.append(bit);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 1400);
}

function startRound() {
  const home = app.querySelector('.home-center');
  if (home && !reduceMotion()) {
    // Let the start screen sink away before the first prompt drops in.
    home.classList.add('leaving');
    app.querySelector('#start').disabled = true;
    setTimeout(beginRound, 420);
  } else beginRound();
}

function beginRound() {
  document.body.classList.remove('is-home');
  const recent = load('recent', []);
  const round = selectRound(questions, recent).slice(0, ROUND_SIZE);
  save('recent', [...round.map(q => q.id), ...recent].slice(0, RECENT_LIMIT));
  state = {round, index: 0, results: [], practice};
  renderQuestion();
}

function renderQuestion() {
  const {round, index, results} = state;
  const q = round[index];
  const total = results.reduce((s, r) => s + r.points, 0);
  state.answered = false;
  state.left = SECONDS;
  document.body.classList.add('is-playing');
  app.innerHTML = `
  <section class="game-wrap enter">
    <div class="game-top">
      <button class="text-button" id="quit">← Quit round</button>
      <span class="score-label">SCORE<strong>${total}</strong></span>
    </div>
    <div class="steps" aria-hidden="true">${round.map((_, i) => `<span class="step ${i < index ? 'done' : i === index ? 'active' : ''}"></span>`).join('')}</div>
    <div class="question-head">
      <p class="eyebrow">PROMPT ${index + 1} OF ${round.length} · ${esc(q.category.toUpperCase())}</p>
      <span class="timer" id="timer" aria-label="Time left">${state.practice ? 'PRACTICE' : `0:${String(SECONDS).padStart(2, '0')}`}</span>
    </div>
    <h2 class="question" aria-label="${esc(q.prompt)}">${q.prompt.split(' ').map((w, i) => `<span class="word" aria-hidden="true" style="--i:${i}">${esc(w)}</span>`).join(' ')}</h2>
    <p class="hint">${esc(q.hint)}</p>
    <div id="play">
      <form id="answer-form" autocomplete="off">
        <label class="answer-label" for="answer">YOUR ANSWER</label>
        <div class="answer-row">
          <input id="answer" name="answer" placeholder="Type one answer…" maxlength="80" autocapitalize="off" spellcheck="false">
          <button class="primary" type="submit">Lock it in</button>
        </div>
        <div class="input-bottom"><span id="guess-note">Not on the list? The screen shakes and you guess again.</span><button type="button" class="text-button" id="skip">Skip</button></div>
      </form>
    </div>
    <div class="heat-scale" aria-label="Point scale">${TIERS.slice(1).map(t => `<span>${t.name}</span>`).join('')}</div>
  </section>`;
  const input = app.querySelector('#answer');
  input.focus();
  app.querySelector('#quit').addEventListener('click', renderHome);
  app.querySelector('#answer-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); input.placeholder = 'Type something first, or press Skip'; return; }
    submit(input.value, 'answer');
  });
  app.querySelector('#skip').addEventListener('click', () => submit('', 'skip'));
  announce(`Prompt ${index + 1} of ${round.length}. ${q.prompt}`);
  if (!state.practice) startTimer();
}

function startTimer() {
  stopTimer();
  const el = app.querySelector('#timer');
  timerId = setInterval(() => {
    state.left -= 1;
    el.textContent = `0:${String(Math.max(state.left, 0)).padStart(2, '0')}`;
    el.classList.toggle('urgent', state.left <= 5);
    if (state.left <= 5) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    app.querySelector('.step.active')?.style.setProperty('--left', state.left / SECONDS);
    if (state.left === 5) announce('Five seconds left');
    if (state.left <= 0) submit(app.querySelector('#answer')?.value ?? '', 'timeout');
  }, 1000);
}

function submit(raw, how) {
  if (!state || state.answered) return;
  const q = state.round[state.index];
  const input = raw.trim();
  const match = input ? matchAnswer(input, q.answers) : null;
  // A guess that isn't on the list shakes the screen and lets you try again.
  if (!match && how === 'answer') { reject(input); return; }
  state.answered = true;
  stopTimer();
  const t = match ? tier(match.score) : TIERS[0];
  state.results.push({q, input: match ? input : '', match, points: t.points, how, t});
  renderResult();
}

function reject(input) {
  const wrap = app.querySelector('.game-wrap');
  const field = app.querySelector('#answer');
  const note = app.querySelector('#guess-note');
  wrap.classList.remove('shake');
  void wrap.offsetWidth; // restart the animation
  wrap.classList.add('shake');
  if (navigator.vibrate) navigator.vibrate(120);
  note.textContent = `“${input}” isn’t on the menu. Try again.`;
  note.classList.add('wrong');
  field.value = '';
  field.focus();
  announce(`${input} is not on the list. Try again.`);
}

function renderResult() {
  const {round, index, results} = state;
  const r = results[index];
  const {q, input, match, points, how, t} = r;
  const total = results.reduce((s, x) => s + x.points, 0);
  const scoreEl = app.querySelector('.score-label strong');
  countUp(scoreEl, total - points, total, 900);
  if (points) { scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump'); }
  app.querySelectorAll('.step')[index].className = 'step done';
  let answerLine, note;
  if (match) {
    answerLine = `“${esc(match.name)}”`;
    const deeper = q.answers.filter(a => pointsFor(a.score) > points).length;
    note = deeper ? `${deeper} answer${deeper === 1 ? '' : 's'} would have scored higher.` : 'That’s the top answer for this prompt.';
  } else {
    answerLine = input ? `“${esc(input)}”` : how === 'timeout' ? 'Out of time' : 'Skipped';
    note = input ? 'Not on our menu for this prompt.' : 'No order placed.';
  }
  const sorted = [...q.answers].sort((a, b) => b.score - a.score);
  const last = index === round.length - 1;
  app.querySelector('#play').innerHTML = `
    <div class="result-card tier-${t.min}" tabindex="-1">
      <div class="tier-emoji" aria-hidden="true">${t.emoji}</div>
      <div class="tier-name">${esc(t.name)}</div>
      <p class="result-answer">${answerLine}</p>
      <p class="result-points">+<span id="gained">${points}</span> PTS</p>
      <p class="result-note">${note}</p>
      <details>
        <summary>See all ${sorted.length} accepted answers</summary>
        <div class="answer-list">${sorted.map(a => `<div><span>${esc(a.name)}</span><b>${pointsFor(a.score)}</b></div>`).join('')}</div>
        <div class="source-links">${q.sources.map(s => `<a href="${esc(s)}" target="_blank" rel="noreferrer">${esc(hostOf(s))}</a>`).join('')}</div>
      </details>
      <button class="primary next" id="next">${last ? 'See my results' : 'Dive deeper ▼'}</button>
    </div>`;
  const next = app.querySelector('#next');
  next.addEventListener('click', () => { if (last) renderFinish(); else { state.index += 1; renderQuestion(); } });
  next.focus();
  countUp(app.querySelector('#gained'), 0, points, 800);
  // Bigger cuts get a bigger celebration.
  const card = app.querySelector('.result-card');
  if (points >= 100) burst(card.querySelector('.tier-emoji'), ['🏆', '✨', '🌯', '⭐'], 28);
  else if (points >= 60) burst(card.querySelector('.tier-emoji'), [t.emoji, '✨', '🌶️'], 16);
  announce(`${t.name}. ${match ? match.name + ', ' : ''}${points} points.`);
}

// ---------- finish ----------
function renderFinish() {
  stopTimer();
  document.body.classList.remove('is-home', 'is-playing');
  const {results, practice: isPractice} = state;
  const total = results.reduce((s, r) => s + r.points, 0);
  const possible = results.reduce((s, r) => s + maxScore(r.q), 0);
  const key = isPractice ? 'practiceBest' : 'best';
  const prevBest = load(key, 0);
  const newBest = total > prevBest;
  if (newBest) save(key, total);
  save('played', load('played', 0) + 1);
  const date = new Date().toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
  const share = `Taco Bell Krillion${isPractice ? ' (practice)' : ''}: ${total} pts, ${rank(total)}\n${results.map(r => r.t.emoji).join('')}\n${location.href}`;
  app.innerHTML = `
  <section class="finish">
    <div class="finish-head">
      <p class="eyebrow">${isPractice ? 'PRACTICE ' : ''}ROUND COMPLETE</p>
      <h2>${esc(rank(total))}</h2>
      <div class="total"><b id="final-total">${total}</b><span> / ${possible} possible</span></div>
      <p>${newBest ? (prevBest ? `New best! Your old ${isPractice ? 'practice ' : ''}best was ${prevBest}.` : 'Your first score on the board.') : `Your ${isPractice ? 'practice ' : ''}best is ${prevBest}.`}</p>
    </div>
    <div class="finish-actions">
      <button class="primary" id="again">Play another round</button>
      <button class="secondary" id="share">Copy my score</button>
      <button class="secondary" id="home">Back home</button>
    </div>
    <textarea class="share-fallback" id="share-text" readonly hidden aria-label="Score to copy">${esc(share)}</textarea>
    <div class="receipt">
      <div class="receipt-header"><span>ORDER RECEIPT</span><span>${esc(date)}</span></div>
      ${results.map((r, i) => `
      <div class="receipt-row" style="--i:${i}">
        <b>${i + 1}</b>
        <div>${esc(r.q.prompt)}<p>${r.match ? esc(r.match.name) + ' · ' + r.t.name : r.input ? `“${esc(r.input)}” · no match` : r.how === 'timeout' ? 'Time ran out' : 'Skipped'}</p></div>
        <b>${r.points}</b>
      </div>`).join('')}
      <div class="receipt-foot">TOTAL ${total} · THANKS FOR THINKING DEEP</div>
    </div>
    <details class="finish-review">
      <summary>Review the deepest cuts you missed</summary>
      ${results.map(r => { const top = [...r.q.answers].sort((a, b) => b.score - a.score).slice(0, 4);
        return `<p>${esc(r.q.prompt)}</p><div class="answer-list">${top.map(a => `<div><span>${esc(a.name)}</span><b>${pointsFor(a.score)}</b></div>`).join('')}</div>`; }).join('')}
    </details>
  </section>`;
  app.querySelector('#again').addEventListener('click', startRound);
  app.querySelector('#home').addEventListener('click', renderHome);
  app.querySelector('#share').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(share); e.target.textContent = 'Copied!'; }
    catch { const t = app.querySelector('#share-text'); t.hidden = false; t.select(); e.target.textContent = 'Copy the text below'; }
  });
  countUp(app.querySelector('#final-total'), 0, total, 1400);
  if (newBest && total) setTimeout(() => burst(app.querySelector('.total'), ['🎉', '🌮', '✨', '🌯', '⭐'], 30), 1200);
  announce(`Round complete. ${total} points. ${rank(total)}.`);
}

// ---------- background fizz while playing ----------
// Soda bubbles rise behind the prompts, with the odd taco floating up among them.
const fizz = document.createElement('div');
fizz.className = 'fizz';
fizz.setAttribute('aria-hidden', 'true');
fizz.innerHTML = Array.from({length: 26}, (_, i) => {
  const size = 6 + ((i * 7) % 22);
  return `<span class="bubble" style="--x:${(i * 37) % 100}%;--s:${size}px;--d:${7 + (i % 6) * 1.6}s;--delay:${-(i * 1.3) % 11}s;--sway:${i % 2 ? 18 : -18}px"></span>`;
}).join('') + ['🌮', '🌯', '🌶️'].map((e, i) => `<span class="fizz-snack" style="--x:${18 + i * 31}%;--d:${22 + i * 6}s;--delay:${-i * 9}s">${e}</span>`).join('');
document.body.prepend(fizz);

// ---------- rules dialog ----------
function openRules() { if (!rules.open) rules.showModal(); }
document.querySelector('#help').addEventListener('click', openRules);
rules.querySelector('.close').addEventListener('click', () => rules.close());
document.querySelector('#got-it').addEventListener('click', () => rules.close());
rules.addEventListener('click', e => { if (e.target === rules) rules.close(); });
rules.addEventListener('close', () => save('seenRules', true));

renderHome();
if (!load('seenRules', false)) openRules();
