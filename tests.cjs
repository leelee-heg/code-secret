// Exécuter avec Node.js : node tests.cjs
const assert = require('node:assert/strict');
require('./engine.js');
const api = globalThis.CodeCouleurs;
const [r, b, v, j] = api.palette;
function make(secret) { let i = 0; return api.createGame(() => secret[i++ % 4]); }
let game = make([r, r, b, v]);
assert.equal(game.etat().solution, null);
let before = JSON.stringify(game.etat());
for (const bad of [[], [r,b,v], [r,b,v,null], [r,b,v,'pink'], ['Rouge',b,v,j], Array(4)]) {
  assert.equal(game.proposer(bad).ok, false);
  assert.equal(JSON.stringify(game.etat()), before);
}
let result = game.proposer([r,b,r,r]);
assert.equal(result.partie.historique[0].bienPlacees, 1);
assert.equal(result.partie.historique[0].malPlacees, 2);
let copy = game.etat();
copy.historique[0].proposition[0] = 'orange';
assert.equal(game.etat().historique[0].proposition[0], r);
game = make([r,r,b,v]);
for (let i = 0; i < 9; i++) game.proposer([j,j,j,j]);
assert.equal(game.proposer([r,r,b,v]).partie.status, 'gagnee');
before = JSON.stringify(game.etat());
assert.equal(game.proposer([j,j,j,j]).ok, false);
assert.equal(JSON.stringify(game.etat()), before);
game.nouvellePartie();
assert.equal(game.etat().essais, 0);
assert.equal(game.etat().historique.length, 0);
assert.equal(game.etat().solution, null);
for (let i = 0; i < 10; i++) game.proposer([j,j,j,j]);
assert.equal(game.etat().status, 'perdue');
before = JSON.stringify(game.etat());
assert.equal(game.proposer([r,r,b,v]).ok, false);
assert.equal(JSON.stringify(game.etat()), before);
console.log('Contrôles directs du moteur réussis.');
require('./api.js');
require('./api-checks.js');

async function checkRandomStarts(createSession) {
  const draws = [r, r, b, v, j, j, j, j, j, j, j, j];
  let draw = 0;
  const {api} = createSession({testMode: true, pickColor: () => draws[draw++]});
  assert.equal(draw, 0);
  await api.startGame({secret: [b,b,b,b]});
  assert.equal(draw, 0, 'Un secret imposé ne nécessite aucun tirage');
  for (const [start, expected] of [
    [() => api.startGame(), [r,r,b,v]],
    [() => api.startGame(undefined), [j,j,j,j]],
    [() => api.startGame({}), [j,j,j,j]]
  ]) {
    const before = draw;
    await start();
    assert.equal(draw, before + 4);
    assert.equal((await api.submitGuess(expected)).status, 'won');
  }
  console.log('OK API : quatre tirages par démarrage aléatoire, répétitions et tirages identiques acceptés.');
}

async function checkAllPairs(api) {
  const colors = ['rouge', 'bleu', 'vert', 'jaune', 'orange', 'violet'];
  const codes = Array.from({length: colors.length ** 4}, (_, number) => {
    const indexes = Array.from({length: 4}, (_, position) => Math.floor(number / colors.length ** position) % colors.length);
    return {
      value: indexes.map(index => colors[index]),
      counts: colors.map((_, index) => indexes.filter(color => color === index).length)
    };
  });
  let checked = 0;
  async function checkGuess(secret, guess, attempt) {
    // Toutes les correspondances, positions ignorées, puis retrait des bien placées.
    const wellPlaced = secret.value.reduce((sum, color, i) => sum + (color === guess.value[i]), 0);
    const total = secret.counts.reduce((sum, count, i) => sum + Math.min(count, guess.counts[i]), 0);
    const misplaced = total - wellPlaced;
    const status = wellPlaced === 4 ? 'won' : attempt === 10 ? 'lost' : 'playing';
    const state = await api.submitGuess(guess.value);
    const row = state.history.at(-1);
    if (state.lastResult?.wellPlaced !== wellPlaced || state.lastResult?.misplaced !== misplaced ||
        state.status !== status || state.attempts !== attempt || state.history.length !== attempt ||
        state.lastError !== null || row?.result.wellPlaced !== wellPlaced || row.result.misplaced !== misplaced ||
        row.guess.join(',') !== guess.value.join(',') || state.lastGuess?.join(',') !== guess.value.join(',')) {
      assert.fail(`Secret [${secret.value}], proposition [${guess.value}], essai ${attempt} : ` +
        `attendu ${status} et ${wellPlaced}/${misplaced}, obtenu ${JSON.stringify(state)}`);
    }
    checked++;
  }
  for (const secret of codes) {
    await api.startGame({secret: secret.value});
    await checkGuess(secret, secret, 1);
    let attempt = 0;
    for (const guess of codes) {
      if (guess === secret) continue;
      if (attempt % 10 === 0) await api.startGame({secret: secret.value});
      attempt++;
      await checkGuess(secret, guess, (attempt - 1) % 10 + 1);
    }
  }
  assert.equal(checked, 1_679_616);
  console.log(`OK API : ${checked.toLocaleString('fr-CH')} paires secret–proposition sur les six couleurs.`);
}

async function main() {
  const {createSession} = globalThis.CodeSecretSession;
  const {api} = createSession({testMode: true});
  const count = await globalThis.runCodeSecretChecks(api, name => console.log('OK API : ' + name));
  console.log(`${count} groupes de contrôles partagés API 0.2 réussis.`);
  await checkRandomStarts(createSession);
  if (!process.argv.includes('--rapide')) await checkAllPairs(api);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
