import {questions} from './data.js';
import {matchAnswer, selectRound, rarity, rank} from './engine.js';

const ROUND_SIZE = 7;
const SECONDS = 25;
const RECENT_LIMIT = 21;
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
const maxScore = q => Math.max(...q.answers.map(a => a.score));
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
  const best = load('best', 0), practiceBest = load('practiceBest', 0), played = load('played', 0);
  app.innerHTML = `
  <section class="home">
    <div>
      <p class="eyebrow"><span class="dash"></span>SEVEN PROMPTS · ONE SHOT EACH</p>
      <h1>Think outside<br>the <em>obvious.</em></h1>
      <p class="intro">Anyone can name a Crunchy Taco. Dig deeper into the menu, past and present, and the rarer your answer, the bigger your score.</p>
      <button class="primary start" id="start">Start a round →</button>
      <label class="mode-toggle"><input type="checkbox" id="practice" ${practice ? 'checked' : ''}> Practice mode (no timer)</label>
      <p class="best">Best round: <b>${best}</b> · Practice best: <b>${practiceBest}</b> · Rounds played: <b>${played}</b></p>
      ${storageOk ? '' : '<p class="storage-note">This browser is blocking storage, so stats will reset when you leave.</p>'}
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="orbit"></div>
      <span class="star">✳</span><span class="star small">✳</span>
      <div class="packet">
        <div class="packet-top">FRESH ROUND</div>
        <h2>Hot<br>Takes</h2>
        <div class="taco">🌮</div>
        <p class="tiny">7 PROMPTS · 25 SEC</p>
      </div>
      <div class="sticker">AIM FOR<strong>700</strong>POINTS</div>
    </div>
  </section>
  <section class="feature-strip">
    <div class="feature"><span class="number">01</span><div><b>Read the prompt</b><p>Seven random menu challenges per round.</p></div></div>
    <div class="feature"><span class="number">02</span><div><b>Go deep</b><p>Classics score low. Deep cuts score high.</p></div></div>
    <div class="feature"><span class="number">03</span><div><b>Lock it in</b><p>One answer, 25 seconds. Typos are forgiven.</p></div></div>
  </section>`;
  app.querySelector('#start').addEventListener('click', startRound);
  app.querySelector('#practice').addEventListener('change', e => { practice = e.target.checked; save('practice', practice); });
}

// ---------- game ----------
function startRound() {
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
  app.innerHTML = `
  <section class="game-wrap">
    <div class="game-top">
      <button class="text-button" id="quit">← Quit round</button>
      <span class="score-label">SCORE<strong>${total}</strong></span>
    </div>
    <div class="steps" aria-hidden="true">${round.map((_, i) => `<span class="step ${i < index ? 'done' : i === index ? 'active' : ''}"></span>`).join('')}</div>
    <div class="question-head">
      <p class="eyebrow">PROMPT ${index + 1} OF ${round.length} · ${esc(q.category.toUpperCase())}</p>
      <span class="timer" id="timer" aria-label="Time left">${state.practice ? 'PRACTICE' : `0:${String(SECONDS).padStart(2, '0')}`}</span>
    </div>
    <h2 class="question">${esc(q.prompt)}</h2>
    <p class="hint">${esc(q.hint)}</p>
    <div id="play">
      <form id="answer-form" autocomplete="off">
        <label class="answer-label" for="answer">YOUR ANSWER</label>
        <div class="answer-row">
          <input id="answer" name="answer" placeholder="Type one answer…" maxlength="80" autocapitalize="off" spellcheck="false">
          <button class="primary" type="submit">Lock it in</button>
        </div>
        <div class="input-bottom"><span>One shot per prompt. Press Enter to submit.</span><button type="button" class="text-button" id="skip">Skip</button></div>
      </form>
    </div>
    <div class="heat-scale" aria-label="Point scale"><span>Classic</span><span>Fan favorite</span><span>Extra spicy</span><span>Deep cut</span></div>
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
    if (state.left === 5) announce('Five seconds left');
    if (state.left <= 0) submit(app.querySelector('#answer')?.value ?? '', 'timeout');
  }, 1000);
}

function submit(raw, how) {
  if (!state || state.answered) return;
  state.answered = true;
  stopTimer();
  const q = state.round[state.index];
  const input = raw.trim();
  const match = input ? matchAnswer(input, q.answers) : null;
  const points = match ? match.score : 0;
  state.results.push({q, input, match, points, how});
  renderResult();
}

function renderResult() {
  const {round, index, results} = state;
  const r = results[index];
  const {q, input, match, points, how} = r;
  const total = results.reduce((s, x) => s + x.points, 0);
  app.querySelector('.score-label strong').textContent = total;
  app.querySelectorAll('.step')[index].className = 'step done';
  let title, body, pill;
  if (match) {
    pill = rarity(points);
    title = match.name;
    body = input.toLowerCase() === match.name.toLowerCase() ? 'Accepted.' : `Accepted “${esc(input)}” as ${esc(match.name)}.`;
    const deeper = q.answers.filter(a => a.score > points).length;
    body += deeper ? ` ${deeper} answer${deeper === 1 ? '' : 's'} would have scored higher.` : ' That was the deepest cut on the list!';
  } else {
    pill = how === 'timeout' ? 'Time’s up' : how === 'skip' ? 'Skipped' : 'No match';
    title = how === 'timeout' && !input ? 'Out of time' : how === 'skip' ? 'Passed on this one' : `“${esc(input)}” isn’t on our list`;
    body = 'No points this time. Check the full list below for next round.';
  }
  const sorted = [...q.answers].sort((a, b) => b.score - a.score);
  const last = index === round.length - 1;
  app.querySelector('#play').innerHTML = `
    <div class="result-card" tabindex="-1">
      <div class="result-top">
        <div><span class="pill">${esc(pill)}</span><h3>${match ? esc(title) : title}</h3><p>${body}</p></div>
        <div class="points">+${points}</div>
      </div>
      <details>
        <summary>See all ${sorted.length} accepted answers</summary>
        <div class="answer-list">${sorted.map(a => `<div><span>${esc(a.name)}</span><b>${a.score}</b></div>`).join('')}</div>
        <div class="source-links">${q.sources.map(s => `<a href="${esc(s)}" target="_blank" rel="noreferrer">${esc(hostOf(s))}</a>`).join('')}</div>
      </details>
      <button class="primary next" id="next">${last ? 'See my results →' : 'Next prompt →'}</button>
    </div>`;
  const next = app.querySelector('#next');
  next.addEventListener('click', () => { if (last) renderFinish(); else { state.index += 1; renderQuestion(); } });
  next.focus();
  announce(match ? `${match.name}. ${points} points, ${rarity(points)}.` : `${pill}. No points.`);
}

// ---------- finish ----------
function renderFinish() {
  stopTimer();
  const {results, practice: isPractice} = state;
  const total = results.reduce((s, r) => s + r.points, 0);
  const possible = results.reduce((s, r) => s + maxScore(r.q), 0);
  const key = isPractice ? 'practiceBest' : 'best';
  const prevBest = load(key, 0);
  const newBest = total > prevBest;
  if (newBest) save(key, total);
  save('played', load('played', 0) + 1);
  const date = new Date().toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
  const share = `Taco Bell Krillion${isPractice ? ' (practice)' : ''}: ${total} pts, ${rank(total)}\n${results.map(r => r.points >= 85 ? '🟩' : r.points >= 60 ? '🟨' : r.points >= 35 ? '🟪' : r.points > 0 ? '⬜' : '⬛').join('')}\n${location.href}`;
  app.innerHTML = `
  <section class="finish">
    <div class="finish-head">
      <p class="eyebrow">${isPractice ? 'PRACTICE ' : ''}ROUND COMPLETE</p>
      <h2>${esc(rank(total))}</h2>
      <div class="total">${total}<span> / ${possible} possible</span></div>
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
      <div class="receipt-row">
        <b>${i + 1}</b>
        <div>${esc(r.q.prompt)}<p>${r.match ? esc(r.match.name) + ' · ' + rarity(r.points) : r.input ? `“${esc(r.input)}” · no match` : r.how === 'timeout' ? 'Time ran out' : 'Skipped'}</p></div>
        <b>${r.points}</b>
      </div>`).join('')}
      <div class="receipt-foot">TOTAL ${total} · THANKS FOR THINKING DEEP</div>
    </div>
    <details class="finish-review">
      <summary>Review the deepest cuts you missed</summary>
      ${results.map(r => { const top = [...r.q.answers].sort((a, b) => b.score - a.score).slice(0, 4);
        return `<p>${esc(r.q.prompt)}</p><div class="answer-list">${top.map(a => `<div><span>${esc(a.name)}</span><b>${a.score}</b></div>`).join('')}</div>`; }).join('')}
    </details>
  </section>`;
  app.querySelector('#again').addEventListener('click', startRound);
  app.querySelector('#home').addEventListener('click', renderHome);
  app.querySelector('#share').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(share); e.target.textContent = 'Copied!'; }
    catch { const t = app.querySelector('#share-text'); t.hidden = false; t.select(); e.target.textContent = 'Copy the text below'; }
  });
  announce(`Round complete. ${total} points. ${rank(total)}.`);
}

// ---------- rules dialog ----------
function openRules() { if (!rules.open) rules.showModal(); }
document.querySelector('#help').addEventListener('click', openRules);
rules.querySelector('.close').addEventListener('click', () => rules.close());
document.querySelector('#got-it').addEventListener('click', () => rules.close());
rules.addEventListener('click', e => { if (e.target === rules) rules.close(); });
rules.addEventListener('close', () => save('seenRules', true));

renderHome();
if (!load('seenRules', false)) openRules();
