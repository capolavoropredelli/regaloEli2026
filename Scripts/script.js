/* =====================
   script.js — globale
   ===================== */

/**
 * Carica e parsa il file CSV delle coppie immagine/frase.
 * Righe normali:  nome_immagine,frase_collegata
 * Righe speciali: success_image,<nome_file>
 *                 success_title,<testo>
 *
 * @param {string} path - percorso al file CSV
 * @returns {Promise<{pairs: Array<{image: string, sentence: string}>, successImage: string, successTitle: string}>}
 */
async function loadCSV(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Impossibile caricare il CSV: ${path}`);

  const text = await response.text();
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const pairs = [];
  let successImage = '';
  let successTitle = '';

  for (const line of lines) {
    // Parsing robusto: gestisce virgole nel testo della frase
    const commaIndex = line.indexOf(',');
    if (commaIndex === -1) continue;

    const key   = line.slice(0, commaIndex).trim();
    const value = line.slice(commaIndex + 1).trim();

    if (key === 'success_image') {
      successImage = value;
    } else if (key === 'success_title') {
      successTitle = value;
    } else {
      pairs.push({ image: key, sentence: value });
    }
  }

  return { pairs, successImage, successTitle };
}

/**
 * Mescola un array in modo casuale (Fisher-Yates).
 * Non modifica l'originale, restituisce una copia.
 * @param {Array} array
 * @returns {Array}
 */
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Salva i dati della schermata di successo in localStorage.
 * @param {string} image
 * @param {string} title
 */
function saveSuccessData(image, title) {
  localStorage.setItem('successImage', image);
  localStorage.setItem('successTitle', title);
}

/**
 * Legge i dati di successo da localStorage.
 * @returns {{image: string, title: string}}
 */
function loadSuccessData() {
  return {
    image: localStorage.getItem('successImage') || '',
    title: localStorage.getItem('successTitle') || 'Complimenti!',
  };
}

// Costanti condivise
const ASSET_PATH   = 'Asset/images/';
const CSV_PATH     = 'Asset/image-sentence-link.csv';
const GAME_PAGE    = 'Pages/linkgame.html';
const SUCCESS_PAGE = 'Pages/success.html';
