/* PromptLab — Interactivitat del prototip web (Part 3) */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Menú mòbil
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector('.menu-toggle');
  const primaryNav = document.getElementById('nav-principal');

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Tanca el menú de navegació' : 'Obre el menú de navegació'
      );
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Toast d'avisos + Copiar prompts
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast-announcer');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(successMsg);
    } catch {
      showToast('No s’ha pogut copiar automàticament; selecciona el text manualment.');
    }
  }

  document.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy-prompt');
      if (text) copyText(text, 'Prompt copiat! Enganxa’l a la teva eina d’IA.');
    });
  });

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-copy-target');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        copyText(target.textContent.trim(), 'Plantilla de prompt copiada al porta-retalls.');
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Repte ràpid de la targeta central (xarxa /24 — fidel a la maqueta)
     ------------------------------------------------------------------------ */
  const heroHintBtn = document.getElementById('hero-hint-btn');
  const heroHintPanel = document.getElementById('hero-hint-panel');
  const heroAnswerBtn = document.getElementById('hero-answer-btn');
  const heroAnswerPanel = document.getElementById('hero-answer-panel');
  const heroResult = document.getElementById('hero-result');

  if (heroHintBtn && heroHintPanel) {
    heroHintBtn.addEventListener('click', () => {
      const willOpen = heroHintPanel.hidden;
      heroHintPanel.hidden = !willOpen;
      heroHintBtn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  if (heroAnswerBtn && heroAnswerPanel) {
    heroAnswerBtn.addEventListener('click', () => {
      const willOpen = heroAnswerPanel.hidden;
      heroAnswerPanel.hidden = !willOpen;
      heroAnswerBtn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  document.querySelectorAll('[data-hero-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-hero-option');
      document.querySelectorAll('[data-hero-option]').forEach((b) => {
        b.classList.remove('is-correct', 'is-wrong');
      });

      if (!heroResult) return;
      heroResult.hidden = false;

      if (choice === 'correct') {
        btn.classList.add('is-correct');
        heroResult.className = 'result-banner is-success';
        heroResult.innerHTML =
          '<strong>Exacte!</strong> Una xarxa <code>/24</code> té 256 adreces totals, però només <strong>254 hosts útils</strong> (<code>2⁸ − 2</code>), perquè la primera és l’adreça de xarxa i l’última és la de broadcast.';
        if (typeof markChallengeSolved === 'function') {
          markChallengeSolved('xarxa-24');
        }
      } else {
        btn.classList.add('is-wrong');
        heroResult.className = 'result-banner is-error';
        heroResult.innerHTML =
          '<strong>No ben bé!</strong> Torna-ho a provar o clica <strong>Pista</strong>: recorda que hi ha dues adreces reservades a cada subxarxa.';
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Flux interactiu: Com funciona un taller (4 passos)
     ------------------------------------------------------------------------ */
  const flowDescriptions = {
    '1': '<strong>1. Explicació (10 min):</strong> Sense sermons ni prohibicions. Mostrem exemples reals on la IA «sona molt bé» però s’inventa dades, i ensenyem 3 regles bàsiques per fer bones preguntes.',
    '2': '<strong>2. Repte en parella (25 min):</strong> Cada parella rep respostes generades per IA de les seves pròpies assignatures i ha de caçar els errors comprovant-los amb apunts, calculadora o terminal.',
    '3': '<strong>3. Posada en comú (15 min):</strong> Compartim quines errades ens havien colat i per què sonaven tan convincents. Així l’alumnat entén per què no pot entregar res sense revisar-ho.',
    '4': '<strong>4. Guia per a casa (10 min):</strong> Tothom s’emporta l’accés gratuït a les plantilles de prompts de <strong>promptlab.cat</strong> (funcionen al mòbil) per estudiar i preparar exàmens tot el curs.'
  };

  const flowSteps = document.querySelectorAll('.flow-step');
  const flowDetail = document.getElementById('flow-detail');

  flowSteps.forEach((stepBtn) => {
    stepBtn.addEventListener('click', () => {
      const stepId = stepBtn.getAttribute('data-step');
      flowSteps.forEach((b) => {
        const active = b === stepBtn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (flowDetail && stepId && flowDescriptions[stepId]) {
        flowDetail.innerHTML = `<p>${flowDescriptions[stepId]}</p>`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Filtre de guies
     ------------------------------------------------------------------------ */
  const guideFilterBtns = document.querySelectorAll('[data-guide-filter]');
  const guideCards = document.querySelectorAll('#guides-grid .guide-card');

  guideFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-guide-filter');
      guideFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      guideCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        card.hidden = filter !== 'tots' && cat !== filter;
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Arena de reptes: «Troba l'error a la IA» (totes les assignatures)
     ------------------------------------------------------------------------ */
  const challenges = [
    {
      id: 'xarxa-24',
      category: 'informatica',
      subject: 'Xarxes · ASIX / SMX',
      title: 'Hosts útils en una xarxa /24',
      aiText: '«En una xarxa IPv4 amb màscara /24 (255.255.255.0) podem assignar fins a 256 hosts útils a ordinadors i impressores.»',
      hint: 'Comptem de .0 a .255: són 256 adreces, però les dels extrems tenen una funció especial.',
      options: [
        { text: 'Una màscara /24 només té 128 adreces possibles.', correct: false },
        { text: 'Només té 254 hosts útils: cal restar l’adreça de xarxa (.0) i la de broadcast (.255).', correct: true },
        { text: 'La màscara /24 correspon a 255.255.0.0.', correct: false }
      ],
      explanation: 'La fórmula correcta de hosts útils és 2^(32−24) − 2 = 254. És un error típic que la IA passa per alt si no li demanes que detalli les adreces reservades.'
    },
    {
      id: 'linux-chmod',
      category: 'informatica',
      subject: 'Sistemes Linux · ASIX',
      title: 'Permisos segurs amb chmod',
      aiText: '«Per fer que un fitxer de configuració sigui només de lectura per a tothom a Linux, executa: chmod 777 config.conf.»',
      hint: 'En octal, 4 = lectura (r), 2 = escriptura (w) i 1 = execució (x). Què suma 7?',
      options: [
        { text: 'chmod 777 dona lectura, escriptura i execució a tothom (un risc greu); només lectura és chmod 444.', correct: true },
        { text: 'L’ordre correcta per canviar permisos és chown, no chmod.', correct: false },
        { text: 'chmod 777 bloqueja l’arxiu fins i tot per a root.', correct: false }
      ],
      explanation: '7 = 4+2+1 (rwx). Aplicar chmod 777 deixa el fitxer obert a modificacions de qualsevol usuari. Per a només lectura cal chmod 444 (o a=r).'
    },
    {
      id: 'js-typeof-null',
      category: 'informatica',
      subject: 'Programació · DAW',
      title: 'Tipus de dada de null a JavaScript',
      aiText: '«Si vols comprovar en JavaScript si una variable val null, només cal escriure: if (typeof x === "null").»',
      hint: 'Executa typeof null a la consola del navegador: et sorprendrà el resultat!',
      options: [
        { text: 'typeof null retorna "undefined", no "null".', correct: false },
        { text: 'typeof null retorna "object" per un bug històric de JavaScript; cal comprovar x === null.', correct: true },
        { text: 'JavaScript no té el valor null.', correct: false }
      ],
      explanation: 'Des de la primera versió de JavaScript, typeof null retorna "object". Com deia la Noa a les entrevistes, executar el codi és la millor manera de detectar l’error.'
    },
    {
      id: 'filosofia-plato',
      category: 'batxillerat',
      subject: 'Filosofia · Batxillerat',
      title: 'El mite de la caverna de Plató',
      aiText: '«Al mite de la caverna, Plató defensa que els sentits corporals són l’única via fiable per conèixer la veritat absoluta.»',
      hint: 'Què representen les ombres a la paret de la caverna segons Plató?',
      options: [
        { text: 'Plató defensa just el contrari: els sentits només capten ombres (món sensible) i la veritat s’assoleix amb la raó (món de les Idees).', correct: true },
        { text: 'El mite de la caverna el va escriure Aristòtil, no Plató.', correct: false },
        { text: 'Plató defensava que no existeix cap veritat.', correct: false }
      ],
      explanation: 'Les IA de vegades inverteixen la tesi d’un autor quan resumeixen ràpid. Contrastar sempre amb els apunts de classe evita aquestes trampes.'
    },
    {
      id: 'historia-constitucio',
      category: 'batxillerat',
      subject: 'Història · Selectivitat',
      title: 'Data de la Constitució Espanyola',
      aiText: '«La Constitució Espanyola actual es va aprovar en referèndum el 6 de desembre de 1975, poc després de la mort de Franco.»',
      hint: 'El 1975 mor Franco, però la transició i les primeres eleccions democràtiques (1977) van venir abans de la Constitució.',
      options: [
        { text: 'No es va votar mai en referèndum.', correct: false },
        { text: 'Es va aprovar el 6 de desembre de 1978, tres anys després del 1975.', correct: true },
        { text: 'Es va aprovar el 14 d’abril de 1975.', correct: false }
      ],
      explanation: 'Les dates històriques són un dels punts on la IA «al·lucina» més fàcilment tot i sonar molt segura. Verifica sempre anys i fets clau.'
    },
    {
      id: 'mates-binomis',
      category: 'eso',
      subject: 'Matemàtiques · ESO',
      title: 'Identitat notable (x + 3)²',
      aiText: '«Per desenvolupar el quadrat de la suma (x + 3)², només cal elevar cada terme al quadrat: el resultat és x² + 9.»',
      hint: 'Prova a substituir x = 2: (2 + 3)² dona 25, però 2² + 9 només dona 13!',
      options: [
        { text: 'El resultat correcte és x² + 6x + 9: falta el doble producte 2·x·3.', correct: true },
        { text: 'El resultat correcte és 2x + 6.', correct: false },
        { text: 'Només cal posar un signe menys: x² − 9.', correct: false }
      ],
      explanation: 'Comprovar amb un número senzill (com x = 2) és un truc ràpidíssim per enxampar errors algebraics de la IA.'
    }
  ];

  const state = {
    filter: 'tots',
    activeId: challenges[0].id,
    solvedIds: new Set(),
    points: 0,
    hintOpen: false,
    feedback: null // { selectedIndex, correct }
  };

  const challengeListEl = document.getElementById('challenge-list');
  const challengeStageEl = document.getElementById('challenge-stage');
  const scorePointsEl = document.getElementById('score-points');
  const scoreSolvedEl = document.getElementById('score-solved');
  const scoreTotalEl = document.getElementById('score-total');

  if (scoreTotalEl) {
    scoreTotalEl.textContent = String(challenges.length);
  }

  function getVisibleChallenges() {
    if (state.filter === 'tots') return challenges;
    return challenges.filter((c) => c.category === state.filter);
  }

  function updateScoreboard() {
    if (scorePointsEl) scorePointsEl.textContent = String(state.points);
    if (scoreSolvedEl) scoreSolvedEl.textContent = String(state.solvedIds.size);
  }

  function markChallengeSolved(challengeId) {
    if (state.solvedIds.has(challengeId)) return;
    state.solvedIds.add(challengeId);
    state.points += 100;
    updateScoreboard();
    renderChallengeList();
    showToast('Repte superat! +100 punts');
  }

  function renderChallengeList() {
    if (!challengeListEl) return;
    const visible = getVisibleChallenges();
    if (!visible.some((c) => c.id === state.activeId) && visible.length > 0) {
      state.activeId = visible[0].id;
      state.hintOpen = false;
      state.feedback = null;
    }

    challengeListEl.innerHTML = '';
    visible.forEach((item) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'challenge-list-btn';
      if (item.id === state.activeId) btn.classList.add('is-selected');
      btn.setAttribute('aria-current', item.id === state.activeId ? 'true' : 'false');

      const solvedBadge = state.solvedIds.has(item.id)
        ? '<span class="solved-pill">✓ Superat</span>'
        : '';

      btn.innerHTML = `
        <span class="challenge-list-top">
          <span>${item.subject}</span>
          ${solvedBadge}
        </span>
        <span class="challenge-list-title">${item.title}</span>
      `;

      btn.addEventListener('click', () => {
        state.activeId = item.id;
        state.hintOpen = false;
        state.feedback = null;
        renderChallengeList();
        renderChallengeStage();
      });

      li.appendChild(btn);
      challengeListEl.appendChild(li);
    });
  }

  function renderChallengeStage() {
    if (!challengeStageEl) return;
    const visible = getVisibleChallenges();
    const current = visible.find((c) => c.id === state.activeId) || visible[0];
    if (!current) return;

    const currentIndex = visible.findIndex((c) => c.id === current.id);
    const nextItem = visible[(currentIndex + 1) % visible.length];

    challengeStageEl.innerHTML = `
      <div class="stage-top">
        <span class="tag tag-amber">${current.subject}</span>
        <span class="subject-hint">Repte ${currentIndex + 1} de ${visible.length}</span>
      </div>
      <h3 class="stage-title">${current.title}</h3>
      <div class="stage-ai-response">
        <span class="ai-label">Resposta generada per la IA:</span>
        <p class="ai-quote">${current.aiText}</p>
      </div>
      <fieldset class="stage-options">
        <legend>On s’equivoca la IA?</legend>
        ${current.options
          .map((opt, idx) => {
            let cls = 'option-btn';
            if (state.feedback && state.feedback.selectedIndex === idx) {
              cls += opt.correct ? ' is-correct' : ' is-wrong';
            }
            return `<button type="button" class="${cls}" data-stage-opt="${idx}">${opt.text}</button>`;
          })
          .join('')}
      </fieldset>
      <div class="stage-actions">
        <button type="button" class="btn btn-outline" id="stage-hint-btn" aria-expanded="${String(state.hintOpen)}">
          ${state.hintOpen ? 'Amaga la pista' : 'Mostra una pista'}
        </button>
        ${
          visible.length > 1
            ? `<button type="button" class="btn btn-primary" id="stage-next-btn">Següent repte →</button>`
            : ''
        }
      </div>
      ${
        state.hintOpen
          ? `<div class="inline-feedback hint-box"><p><strong>Pista:</strong> ${current.hint}</p></div>`
          : ''
      }
      ${
        state.feedback
          ? `<div class="result-banner ${state.feedback.correct ? 'is-success' : 'is-error'}">
              ${
                state.feedback.correct
                  ? `<strong>Ben vist! (+100 punts)</strong> ${current.explanation}`
                  : `<strong>Encara no!</strong> Prova una altra opció o demana una pista abans de fiar-te de la IA.`
              }
            </div>`
          : ''
      }
    `;

    challengeStageEl.querySelectorAll('[data-stage-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-stage-opt'));
        const chosen = current.options[idx];
        const isCorrect = Boolean(chosen && chosen.correct);
        state.feedback = { selectedIndex: idx, correct: isCorrect };

        if (isCorrect) {
          markChallengeSolved(current.id);
        }
        renderChallengeStage();
      });
    });

    const stageHintBtn = document.getElementById('stage-hint-btn');
    if (stageHintBtn) {
      stageHintBtn.addEventListener('click', () => {
        state.hintOpen = !state.hintOpen;
        renderChallengeStage();
      });
    }

    const stageNextBtn = document.getElementById('stage-next-btn');
    if (stageNextBtn && nextItem) {
      stageNextBtn.addEventListener('click', () => {
        state.activeId = nextItem.id;
        state.hintOpen = false;
        state.feedback = null;
        renderChallengeList();
        renderChallengeStage();
      });
    }
  }

  document.querySelectorAll('[data-challenge-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.getAttribute('data-challenge-filter') || 'tots';
      document.querySelectorAll('[data-challenge-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      state.hintOpen = false;
      state.feedback = null;
      renderChallengeList();
      renderChallengeStage();
    });
  });

  renderChallengeList();
  renderChallengeStage();
  updateScoreboard();

  /* ------------------------------------------------------------------------
     7. Modal natiu <dialog> per demanar un taller (amb fallbacks de Modern Web Guidance)
     ------------------------------------------------------------------------ */
  const workshopDialog = document.getElementById('workshop-dialog');
  const workshopForm = document.getElementById('workshop-form');
  const workshopSuccess = document.getElementById('workshop-success');
  const workshopSuccessSummary = document.getElementById('workshop-success-summary');
  const workshopFormError = document.getElementById('workshop-form-error');
  const closeDialogBtn = document.getElementById('close-workshop-dialog');
  const cancelDialogBtn = document.getElementById('cancel-workshop-dialog');

  function openWorkshopDialog() {
    if (!workshopDialog || workshopDialog.open) return;
    if (workshopForm && workshopSuccess) {
      workshopForm.hidden = false;
      workshopSuccess.hidden = true;
    }
    if (workshopFormError) workshopFormError.hidden = true;
    workshopDialog.showModal();
  }

  // Fallback per a navegadors sense Invoker Commands (command / commandfor)
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('[data-open-workshop-modal]').forEach((btn) => {
      btn.addEventListener('click', openWorkshopDialog);
    });
  } else if (workshopDialog) {
    // Reinicia l'estat del formulari quan s'obre declarativament
    document.querySelectorAll('[data-open-workshop-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (workshopForm && workshopSuccess) {
          workshopForm.hidden = false;
          workshopSuccess.hidden = true;
        }
        if (workshopFormError) workshopFormError.hidden = true;
      });
    });
  }

  // Fallback de light-dismiss quan closedBy no existeix (ex. Safari)
  if (workshopDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    workshopDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, workshopDialog);
    });
    workshopDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, workshopDialog)) {
        workshopDialog.close();
      }
    });
  }

  if (workshopDialog) {
    workshopDialog.addEventListener('close', () => {
      workshopDialog.returnValue = '';
    });
  }

  if (closeDialogBtn && workshopDialog) {
    closeDialogBtn.addEventListener('click', () => workshopDialog.close());
  }

  if (cancelDialogBtn && workshopDialog) {
    cancelDialogBtn.addEventListener('click', () => workshopDialog.close());
  }

  if (workshopForm && workshopSuccess && workshopSuccessSummary) {
    workshopForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!workshopForm.checkValidity()) {
        if (workshopFormError) {
          workshopFormError.textContent =
            'Revisa els camps obligatoris (nom del centre, contacte, correu vàlid i públic destinatari).';
          workshopFormError.hidden = false;
        }
        const firstInvalid = workshopForm.querySelector(':invalid');
        if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
        return;
      }

      if (workshopFormError) workshopFormError.hidden = true;
      const data = new FormData(workshopForm);
      const centre = String(data.get('centre') || '').trim();
      const pub = String(data.get('public') || '').trim();
      const grups = String(data.get('grups') || '1').trim();

      workshopSuccessSummary.textContent = `Hem rebut la petició per a ${centre} (${grups} grup/s de ${pub}).`;
      workshopForm.hidden = true;
      workshopSuccess.hidden = false;
      workshopForm.reset();
      showToast('Sol·licitud de taller registrada!');
    });
  }
})();
