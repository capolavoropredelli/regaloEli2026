/* =====================
   linkgame.js
   ===================== */

(async function () {

  /* ── Riferimenti DOM ── */
  const stateLoading  = document.getElementById('stateLoading');
  const stateError    = document.getElementById('stateError');
  const errorMsg      = document.getElementById('errorMsg');
  const gameContent   = document.getElementById('gameContent');

  const progressFill  = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');

  const imageCard     = document.getElementById('imageCard');
  const currentImage  = document.getElementById('currentImage');
  const imageFeedback = document.getElementById('imageFeedback');
  const sentencesList = document.getElementById('sentencesList');

  /* ── Stato gioco ── */
  let pairs        = [];   // [{image, sentence}] — ordine originale CSV
  let sentences    = [];   // tutte le frasi mescolate (ordine fisso per tutta la partita)
  let currentIndex = 0;    // indice della coppia corrente
  let usedIndices  = new Set(); // indici in `sentences` già abbinati correttamente
  let isLocked     = false;    // blocca i click durante animazioni

  let successImage = '';
  let successTitle = '';

  /* ── Init ── */
  try {
    // Il CSV è una cartella sopra rispetto a Pages/
    const data = await loadCSV('../' + CSV_PATH);

    if (data.pairs.length === 0) {
      showError('Nessuna coppia trovata nel file CSV.');
      return;
    }

    pairs        = data.pairs;
    sentences    = shuffleArray(data.pairs.map(p => p.sentence));
    successImage = data.successImage;
    successTitle = data.successTitle;

    saveSuccessData(successImage, successTitle);

    showGame();
    renderCurrentImage();
    renderSentences();

  } catch (err) {
    showError('Impossibile caricare il file di gioco. Controlla che il CSV esista.');
    console.error(err);
  }

  /* ── Mostra stati UI ── */
  function showGame() {
    stateLoading.classList.add('hidden');
    gameContent.classList.remove('hidden');
  }

  function showError(msg) {
    stateLoading.classList.add('hidden');
    errorMsg.textContent = msg;
    stateError.classList.remove('hidden');
  }

  /* ── Progresso ── */
  function updateProgress() {
    const total   = pairs.length;
    const done    = currentIndex;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    progressFill.style.width = percent + '%';
    progressFill.setAttribute('aria-valuenow', percent);
    progressLabel.textContent = `${done} / ${total}`;
  }

  /* ── Rendering immagine corrente ── */
  function renderCurrentImage() {
    const pair = pairs[currentIndex];
    const src  = '../' + ASSET_PATH + pair.image;

    currentImage.classList.add('exiting');

    setTimeout(() => {
      currentImage.src = src;
      currentImage.alt = 'Foto ' + (currentIndex + 1) + ' di ' + pairs.length;
      imageCard.className = 'image-card'; // reset stati
      imageFeedback.textContent = '';
      imageFeedback.className   = 'image-card__feedback';

      currentImage.classList.remove('exiting');
      currentImage.classList.add('entering');

      // Forza reflow per far partire la transizione
      void currentImage.offsetWidth;
      currentImage.classList.remove('entering');
    }, 200);

    updateProgress();
  }

  /* ── Rendering frasi ── */
  function renderSentences() {
    sentencesList.innerHTML = '';

    sentences.forEach((sentence, idx) => {
      const li  = document.createElement('li');
      li.className = 'sentence-card';
      li.style.animationDelay = (idx * 60) + 'ms';

      const btn = document.createElement('button');
      btn.className = 'sentence-card__btn';
      btn.textContent = sentence;
      btn.dataset.index = idx;

      // Se questa frase è già stata usata correttamente, opacizzala
      if (usedIndices.has(idx)) {
        btn.classList.add('used');
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
      }

      btn.addEventListener('click', () => handleAnswer(idx, sentence, btn));

      li.appendChild(btn);
      sentencesList.appendChild(li);
    });
  }

  /* ── Gestione risposta ── */
  function handleAnswer(sentenceIdx, selectedSentence, btnEl) {
    if (isLocked) return;

    const correct = pairs[currentIndex].sentence;

    if (selectedSentence === correct) {
      onCorrect(sentenceIdx, btnEl);
    } else {
      onWrong(btnEl);
    }
  }

  function onCorrect(sentenceIdx, btnEl) {
    isLocked = true;

    usedIndices.add(sentenceIdx);

    // Feedback visivo immagine
    imageCard.classList.add('image-card--correct');
    imageFeedback.textContent = '✓ Esatto!';
    imageFeedback.className   = 'image-card__feedback feedback--correct';

    // Opacizza il pulsante usato
    btnEl.classList.add('used');
    btnEl.disabled = true;

    currentIndex++;
    updateProgress();

    // Ultima immagine? → successo
    if (currentIndex >= pairs.length) {
      setTimeout(() => goToSuccess(), 700);
      return;
    }

    // Altrimenti passa alla prossima immagine
    setTimeout(() => {
      isLocked = false;
      renderCurrentImage();
      // Aggiorna solo le frasi (non le ri-mescola, mantiene posizione)
      updateSentencesState();
    }, 800);
  }

  function onWrong(btnEl) {
    isLocked = true;

    // Feedback immagine
    imageCard.classList.add('image-card--wrong');
    imageFeedback.textContent = '✗ Riprova!';
    imageFeedback.className   = 'image-card__feedback feedback--wrong';

    // Flash sulla frase sbagliata
    btnEl.classList.add('wrong-flash');

    setTimeout(() => {
      imageCard.classList.remove('image-card--wrong');
      btnEl.classList.remove('wrong-flash');
      imageFeedback.textContent = '';
      imageFeedback.className   = 'image-card__feedback';
      isLocked = false;
    }, 600);
  }

  /**
   * Aggiorna lo stato disabled/used delle frasi senza re-renderizzare tutto.
   * Chiamato dopo ogni risposta corretta per opacizzare le frasi già usate.
   */
  function updateSentencesState() {
    const buttons = sentencesList.querySelectorAll('.sentence-card__btn');
    buttons.forEach(btn => {
      const idx = parseInt(btn.dataset.index, 10);
      if (usedIndices.has(idx)) {
        btn.classList.add('used');
        btn.disabled = true;
      }
    });
  }

  /* ── Fine gioco ── */
  function goToSuccess() {
    // successImage e successTitle già salvati in localStorage all'init
    window.location.href = "../" + SUCCESS_PAGE;
  }

})();
