/* =====================
   index.js — home
   ===================== */

(async function () {
  const btnStart = document.getElementById('btnStart');
  const hintText = document.getElementById('hintText');

  // Verifica che il CSV sia accessibile e conta le coppie
  try {
    const data = await loadCSV(CSV_PATH);
    const count = data.pairs.length;

    if (count === 0) {
      hintText.textContent = 'Nessuna coppia trovata nel CSV.';
      btnStart.disabled = true;
      return;
    }

    hintText.textContent = `${count} ${count === 1 ? 'foto da abbinare' : 'foto da abbinare'} — buona fortuna!`;

  } catch (err) {
    hintText.textContent = 'File di gioco non trovato. Controlla il CSV.';
    btnStart.disabled = true;
    btnStart.style.opacity = '0.4';
    console.error(err);
    return;
  }

  // Avvia il gioco
  btnStart.addEventListener('click', () => {
    btnStart.classList.add('loading');
    btnStart.querySelector('.btn-start__text').textContent = 'Caricamento…';

    // Piccola pausa per l'animazione, poi naviga
    setTimeout(() => {
      window.location.href = GAME_PAGE;
    }, 300);
  });

})();
