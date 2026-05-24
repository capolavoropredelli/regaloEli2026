/* =====================
   success.js
   ===================== */

(function () {

  /* ── Carica dati da localStorage ── */
  const { image, title } = loadSuccessData();

  const imgEl   = document.getElementById('successImg');
  const titleEl = document.getElementById('successTitle');

  if (image) {
    imgEl.src = '../' + ASSET_PATH + image;
    imgEl.alt = title || 'Immagine finale';
  }

  if (title) {
    titleEl.textContent = title;
  }

  /* ── Coriandoli ── */
  const canvas = document.getElementById('confettiCanvas');
  const ctx    = canvas.getContext('2d');

  const COLORS = [
    '#C8573A', // terracotta (accent)
    '#2B4D6F', // blu scuro (accent-2)
    '#F5C842', // giallo caldo
    '#3A7D5C', // verde
    '#E8A598', // rosa salmone
    '#A09C95', // grigio muto
  ];

  let particles = [];
  let animId    = null;
  let startTime = null;
  const DURATION = 4000; // ms — durata burst coriandoli

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x:       Math.random() * canvas.width,
      y:       -12,
      vx:      (Math.random() - 0.5) * 3,
      vy:      Math.random() * 3 + 2,
      angle:   Math.random() * Math.PI * 2,
      spin:    (Math.random() - 0.5) * 0.2,
      w:       Math.random() * 10 + 6,
      h:       Math.random() * 5  + 3,
      color:   COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: 1,
    };
  }

  function spawnBurst(count) {
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  function step(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;

    // Spawn nuovi coriandoli per i primi 2s
    if (elapsed < 2000 && Math.random() < 0.6) {
      spawnBurst(4);
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter(p => p.opacity > 0.02);

    for (const p of particles) {
      p.x     += p.vx;
      p.y     += p.vy;
      p.angle += p.spin;
      p.vy    += 0.06; // gravità leggera

      // Fade out quando escono dallo schermo
      if (p.y > canvas.height * 0.85) {
        p.opacity -= 0.03;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    // Continua finché ci sono particelle o non sono passati i 4s
    if (elapsed < DURATION || particles.length > 0) {
      animId = requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function startConfetti() {
    resize();
    spawnBurst(60); // burst iniziale
    animId = requestAnimationFrame(step);
  }

  window.addEventListener('resize', resize);

  // Aspetta che la pagina sia visibile prima di avviare
  // (evita che l'animazione inizi mentre il tab è in background)
  if (document.visibilityState === 'visible') {
    startConfetti();
  } else {
    document.addEventListener('visibilitychange', function onVisible() {
      if (document.visibilityState === 'visible') {
        startConfetti();
        document.removeEventListener('visibilitychange', onVisible);
      }
    });
  }

  // Pulizia se si naviga via prima della fine
  window.addEventListener('pagehide', () => {
    if (animId) cancelAnimationFrame(animId);
  });

})();
