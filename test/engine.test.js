import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize, matchAnswer, selectRound, rarity, rank} from '../engine.js';
import {questions} from '../data.js';

test('normalize strips brand, accents, punctuation and number words', () => {
  assert.equal(normalize('Taco Bell Beefy Five-Layer Burrito'), 'beefy5layerburrito');
  assert.equal(normalize('Pintos & Cheese'), 'pintosandcheese');
});

test('matchAnswer accepts names, aliases and small typos, rejects junk', () => {
  const tacos = questions.find(q => q.id === 'tacos').answers;
  assert.equal(matchAnswer('crunchy taco', tacos).name, 'Crunchy Taco');
  assert.equal(matchAnswer('hard shell taco', tacos).name, 'Crunchy Taco');
  assert.equal(matchAnswer('Chalupa Supremo', tacos).name, 'Chalupa Supreme');
  assert.equal(matchAnswer('pizza', tacos), null);
  assert.equal(matchAnswer('   ', tacos), null);
});

test('selectRound returns 7 distinct prompts and prefers unseen ones', () => {
  const recent = questions.slice(0, 10).map(q => q.id);
  const round = selectRound(questions, recent);
  assert.equal(round.length, 7);
  assert.equal(new Set(round.map(q => q.id)).size, 7);
  assert.ok(round.every(q => !recent.includes(q.id)));
});

test('rarity and rank tiers', () => {
  assert.equal(rarity(0), 'Miss');
  assert.equal(rarity(15), 'Burrito');
  assert.equal(rarity(60), 'Crunchwrap');
  assert.equal(rarity(95), 'Golden Burrito');
  assert.equal(rank(0), 'Fresh to the Bell');
  assert.equal(rank(600), 'Bell legend');
});

test('every question is playable', () => {
  assert.ok(questions.length >= 7);
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  for (const q of questions) {
    assert.ok(q.answers.length >= 2, `${q.id} needs answers`);
    assert.ok(q.sources.every(Boolean), `${q.id} has a missing source key`);
  }
});

test('tiers pay fixed points', async () => {
  const {pointsFor} = await import('../engine.js');
  assert.deepEqual([15, 35, 60, 85, 95].map(pointsFor), [10, 30, 60, 85, 100]);
});

test('easy prompts accept everyday answers', () => {
  const answers = id => questions.find(q => q.id === id).answers;
  assert.equal(matchAnswer('beef', answers('toppings')).name, 'Seasoned beef');
  assert.equal(matchAnswer('jalapeños', answers('toppings')).name, 'Jalapeños');
  assert.equal(matchAnswer('baja blast', answers('drinks')).name, 'Mountain Dew Baja Blast');
  assert.equal(matchAnswer('diablo', answers('sauces')).name, 'Diablo sauce');
  assert.equal(matchAnswer('breakfast crunchwrap', answers('breakfast')).name, 'Breakfast Crunchwrap Bacon');
});
