'use strict';
(() => {
  const frame = document.getElementById('test-game');
  const normal = document.getElementById('normal-game');
  const button = document.getElementById('run');
  const output = document.getElementById('output');
  const loaded = new Set();
  let hasRun = false;
  function ready(iframe) {
    if (iframe.contentDocument?.readyState !== 'complete' || !iframe.contentDocument.getElementById('history-count')) return;
    loaded.add(iframe);
    if (!hasRun && loaded.size === 2) { button.disabled = false; output.textContent = 'Prêt.'; }
  }
  for (const iframe of [frame, normal]) {
    iframe.addEventListener('load', () => ready(iframe));
    ready(iframe);
  }
  function reloadTestGame() {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        frame.removeEventListener('load', onLoad);
        reject(new Error('Le jeu en mode test ne se recharge pas.'));
      }, 10000);
      function onLoad() {
        clearTimeout(timer);
        resolve();
      }
      frame.addEventListener('load', onLoad, {once:true});
      frame.src = frame.getAttribute('src');
    });
  }
  button.addEventListener('click', async () => {
    button.disabled = true; output.textContent = '';
    const assert = (condition, message) => { if (!condition) throw new Error(message); };
    const log = message => { output.textContent += 'OK : ' + message + '\n'; };
    try {
      if (hasRun) await reloadTestGame();
      hasRun = true;
      const doc = frame.contentDocument, api = frame.contentWindow.codeSecretTest;
      assert(api, 'API absente avec test=1 et un autre paramètre');
      assert(!('codeSecretTest' in normal.contentWindow), 'API exposée en mode normal');
      assert(normal.contentDocument.getElementById('turn').textContent === 'Essai 1 sur 10', 'Mode normal non démarré');
      assert(normal.contentDocument.getElementById('secret').textContent === '????', 'Secret visible au chargement normal');
      log('Mode normal sans API, partie immédiatement jouable');
      function compareScreen(state) {
        assert(doc.getElementById('history-count').textContent === `${state.attempts} / 10`, 'Compteur API/interface différent');
        assert(doc.querySelectorAll('#progress .used').length === state.attempts, 'Progression graphique différente');
        assert(doc.getElementById('empty').hidden === (state.attempts > 0), 'Indication de l’historique vide incorrecte');
        const rows = [...doc.querySelectorAll('.history-row')];
        assert(rows.length === state.history.length, 'Nombre de lignes différent');
        rows.forEach((row, i) => {
          assert(row.querySelector('.row-colors').getAttribute('aria-label') === state.history[i].guess.join(', '), 'Couleurs affichées différentes');
          const hints = row.querySelectorAll('.row-hints span');
          assert(hints[0].textContent.startsWith(`${state.history[i].result.wellPlaced} `), 'Bien placées différentes');
          assert(hints[1].textContent.startsWith(`${state.history[i].result.misplaced} `), 'Mal placées différentes');
        });
        assert(doc.getElementById('submit').disabled === (state.status !== 'playing'), 'Disponibilité de validation incorrecte');
        assert(doc.getElementById('inputs').disabled === (state.status !== 'playing'), 'Sélecteurs actifs hors partie');
        assert(doc.getElementById('secret').textContent === '????', 'Code révélé en mode test');
        if (state.status === 'playing') {
          assert(doc.getElementById('error').textContent === (state.lastError?.message ?? ''), 'Message de refus différent');
          assert(doc.getElementById('turn').textContent === `Essai ${state.attempts + 1} sur 10`, 'Numéro du prochain essai incorrect');
        }
        if (state.status === 'won' || state.status === 'lost') {
          assert(doc.getElementById('turn').textContent === 'Partie terminée', 'Fin de partie non visible');
        }
      }
      function compareAfter(promise) {
        assert(Object.prototype.toString.call(promise) === '[object Promise]', 'Mutation API sans Promise');
        return promise.then(state => {
          compareScreen(state);
          return state;
        });
      }
      const checkedApi = {
        version: api.version, getConfig: api.getConfig, getState: api.getState,
        startGame(...args) { return compareAfter(api.startGame(...args)); },
        submitGuess(...args) { return compareAfter(api.submitGuess(...args)); }
      };
      compareScreen(api.getState());
      const count = await runCodeSecretChecks(checkedApi, log);
      log(`${count} groupes API sur la véritable partie de l’interface`);
      await api.startGame({secret:['rouge','rouge','bleu','vert']});
      const selects = [...doc.querySelectorAll('select')];
      doc.getElementById('submit').click();
      assert(api.getState().lastError.code === 'invalid-color' && api.getState().attempts===0, 'Proposition UI incomplète non refusée');
      log('Proposition UI incomplète refusée sans essai consommé');
      const guess = ['rouge','bleu','rouge','rouge'];
      function selectColors(colors) {
        selects.forEach((s, i) => {
          s.value = colors[i];
          s.dispatchEvent(new frame.contentWindow.Event('change'));
        });
      }
      selectColors(['rouge','bleu','rouge','violet']);
      selectColors(guess);
      assert(api.getState().attempts === 0, 'La modification avant validation consomme un essai');
      doc.getElementById('submit').click();
      compareScreen(api.getState());
      assert(api.getState().attempts === 1, 'Action UI absente de getState');
      assert(api.getState().lastResult.wellPlaced === 1 && api.getState().lastResult.misplaced === 2, 'Score UI différent');
      log('Proposition saisie dans l’interface relue dans getState : 1/2, un essai');
      const state = await api.submitGuess(guess);
      assert(doc.getElementById('history-count').textContent === '2 / 10', 'Compteur UI différent de l’API');
      assert(doc.querySelectorAll('.history-row').length === state.history.length, 'Historique UI différent');
      assert(doc.querySelector('.row-hints').textContent.includes('1 bien placée'), 'Indices non affichés');
      log('Proposition API affichée dans le compteur et l’historique');
      await api.submitGuess([]);
      assert(doc.getElementById('error').textContent.length > 0, 'Refus API non expliqué à l’écran');
      const before = doc.body.innerHTML;
      try { await api.startGame({secret:null}); } catch (error) { assert(error.code==='invalid-type','Erreur inattendue'); }
      assert(doc.body.innerHTML === before, 'Démarrage invalide modifie l’interface');
      log('Refus visible et démarrage invalide sans modification de l’interface');
      doc.getElementById('restart').click();
      assert(api.getState().attempts===0 && api.getState().lastError===null, 'Nouvelle partie UI non partagée');
      assert(selects.every(s => s.value===''), 'Sélecteurs non vidés');
      log('Nouvelle partie UI remet la même partie à zéro');
      await api.startGame({secret:['rouge','rouge','rouge','rouge']});
      for (let i = 0; i < 9; i++) await api.submitGuess(['bleu','bleu','bleu','bleu']);
      selectColors(['bleu','bleu','bleu','bleu']);
      doc.getElementById('submit').click();
      assert(api.getState().status === 'lost' && api.getState().attempts === 10, 'Dixième essai perdant de l’interface absent de l’API');
      assert(doc.getElementById('submit').disabled && doc.querySelectorAll('.history-row').length===10,'Fin non reflétée dans l’interface');
      const lost = JSON.stringify(api.getState());
      doc.getElementById('submit').click();
      assert(JSON.stringify(api.getState()) === lost, 'Validation désactivée modifie la partie');
      assert(!doc.getElementById('result').textContent.includes('révélé'),'Révélation en mode test');
      assert(doc.getElementById('secret').textContent==='????','Code affiché après défaite en mode test');
      log('Défaite visible à dix essais, validation bloquée et code non révélé');
      await api.startGame({secret:['rouge','rouge','rouge','rouge']});
      for (let i = 0; i < 9; i++) await api.submitGuess(['bleu','bleu','bleu','bleu']);
      selectColors(['rouge','rouge','rouge','rouge']);
      doc.getElementById('submit').click();
      assert(api.getState().status === 'won' && api.getState().attempts === 10, 'Victoire au dixième de l’interface absente de l’API');
      assert(doc.getElementById('result').textContent.includes('gagné') && doc.getElementById('submit').disabled,'Victoire non affichée');
      compareScreen(api.getState());
      log('Victoire au dixième essai depuis l’interface, état API gagné et validation bloquée');
      await api.startGame();
      for (const width of [390,320]) {
        frame.style.width=width+'px';
        assert(doc.documentElement.scrollWidth <= doc.documentElement.clientWidth, 'Débordement horizontal à '+width+'px');
        assert(selects.length===4 && selects.every(s => s.getBoundingClientRect().width>0), 'Sélecteurs indisponibles');
        log('Interface sans débordement horizontal à '+width+'px');
      }
      frame.style.width='100%';
      for (const [secret, guess, expected] of [
        [['rouge','rouge','rouge','rouge'], ['bleu','bleu','bleu','bleu'], 'Essai 1 : 0 bien placée, 0 mal placée.'],
        [['rouge','rouge','bleu','vert'], ['rouge','bleu','rouge','vert'], 'Essai 1 : 2 bien placées, 2 mal placées.'],
        [['rouge','bleu','vert','jaune'], ['rouge','orange','orange','bleu'], 'Essai 1 : 1 bien placée, 1 mal placée.']
      ]) {
        await api.startGame({secret}); await api.submitGuess(guess);
        assert(doc.getElementById('result').textContent === expected, 'Accord incorrect : '+doc.getElementById('result').textContent);
      }
      log('Accords du résumé vérifiés pour 0/0, 2/2 et 1/1');
      output.textContent += '\nSUCCÈS : API et interface synchronisées.\n';
    } catch (error) { output.textContent += '\nÉCHEC : ' + error.stack; }
    finally {
      frame.style.width = '100%';
      button.textContent = 'Relancer les contrôles';
      button.disabled = false;
    }
  });
})();
