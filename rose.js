(function () {
  const svg       = document.getElementById('svg');
  const loveText  = document.getElementById('loveText');
  const cursor    = document.getElementById('cursor');
  const particles = document.getElementById('particles');
  const bgCanvas  = document.getElementById('bg');
  const ctx       = bgCanvas.getContext('2d');

  // ---- Collect all SMIL animations + store original path 'd' values ----
  const anims = Array.from({ length: 15 }, (_, i) =>
    document.getElementById('animate' + i)
  ).filter(Boolean);

  // Each animate targets its parent path — store original 'd' to reset between cycles
  const originalPaths = anims.map(a => ({
    anim: a,
    path: a.parentElement,
    from: a.parentElement.getAttribute('d'),
  }));

  // ---- Bokeh background ----
  function resizeBg() {
    bgCanvas.width  = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  const orbs = Array.from({ length: 65 }, () => {
    const t = Math.random();
    let base;
    if      (t < 0.50) base = [175 + (Math.random() * 80 | 0), Math.random() * 18 | 0, Math.random() * 30 | 0];
    else if (t < 0.75) base = [205 + (Math.random() * 50 | 0), 150 + (Math.random() * 80 | 0), 0];
    else               base = [210 + (Math.random() * 45 | 0), 90 + (Math.random() * 60 | 0), 110 + (Math.random() * 50 | 0)];
    return {
      x: Math.random(), y: Math.random(),
      r: 1.8 + Math.random() * 4.5,
      a: Math.random() * Math.PI * 2,
      spd: 0.00015 + Math.random() * 0.00025,
      op: 0.07 + Math.random() * 0.26,
      col: `rgba(${base[0]},${base[1]},${base[2]},`,
    };
  });

  function drawBg() {
    ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    orbs.forEach(o => {
      o.a += o.spd;
      const x = o.x * bgCanvas.width  + Math.sin(o.a) * 38;
      const y = o.y * bgCanvas.height + Math.cos(o.a * 0.62) * 28;
      const g = ctx.createRadialGradient(x, y, 0, x, y, o.r * 3.8);
      g.addColorStop(0, o.col + o.op + ')');
      g.addColorStop(1, o.col + '0)');
      ctx.beginPath();
      ctx.arc(x, y, o.r * 3.8, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    });
    requestAnimationFrame(drawBg);
  }
  requestAnimationFrame(drawBg);

  // ---- Reset rose paths back to bud state ----
  function resetRose() {
    originalPaths.forEach(({ path, from }) => path.setAttribute('d', from));
  }

  // ---- Bloom cycle ----
  const CYCLE = 10000; // full cycle ms: bloom(4s) + pause + reset

  function bloom() {
    resetRose();
    // tiny delay so DOM flush happens before beginElement
    requestAnimationFrame(() => {
      anims.forEach(a => {
        a.setAttribute('dur', '4000ms');
        a.beginElement();
      });
    });
    svg.classList.add('bloomed');
    typeReset();
    setTimeout(() => typeWrite('I Love You'), 400);
  }

  setTimeout(() => {
    startParticles();
    bloom();
    setInterval(bloom, CYCLE);
  }, 500);

  // ---- Typewriter ----
  let typeTimer = null;

  function typeReset() {
    if (typeTimer) clearTimeout(typeTimer);
    loveText.textContent = '';
    cursor.classList.remove('hidden');
  }

  function typeWrite(msg, i = 0) {
    if (i < msg.length) {
      loveText.textContent += msg[i];
      typeTimer = setTimeout(() => typeWrite(msg, i + 1), 200 + Math.random() * 80);
    } else {
      typeTimer = setTimeout(() => cursor.classList.add('hidden'), 2000);
    }
  }

  // ---- Romantic words ----
  const romanticWords = [
    'Shona pakhi', 'Amar jaan', 'Priya tumi', 'Bhalobashar manus',
    'My love', 'Forever yours', 'My heart', 'Soulmate',
    'Mon amour', 'Mi amor', 'My everything', 'Always you',
    'My sunshine', 'My universe', 'Sweetheart', 'Endless love',
  ];

  // ---- Blast on click/touch ----
  const blastColors = ['#ff2244','#ff6688','#ffd700','#ff99bb','#ee1133','#ffaacc'];

  function triggerBlast(el) {
    if (el.dataset.blasting) return;
    el.dataset.blasting = '1';

    const rect = el.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;

    // Freeze fall, scale up
    el.style.animation  = 'none';
    el.style.transition = 'transform 0.13s ease-out, opacity 0.2s ease';
    el.style.transform  = 'scale(3.2)';
    el.style.opacity    = '1';
    el.style.zIndex     = '30';

    setTimeout(() => {
      el.style.transform = 'scale(0)';
      el.style.opacity   = '0';

      spawnBlastHearts(cx, cy);
      spawnRomanticWord(cx, cy);

      setTimeout(() => el.remove(), 250);
    }, 140);
  }

  function spawnBlastHearts(cx, cy) {
    const count = 10 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const angle  = (Math.PI * 2 / count) * i + Math.random() * 0.4;
      const dist   = 55 + Math.random() * 70;
      const dx     = Math.cos(angle) * dist;
      const dy     = Math.sin(angle) * dist;
      const size   = 8 + Math.random() * 10;
      const color  = blastColors[Math.floor(Math.random() * blastColors.length)];
      const dur    = 500 + Math.random() * 400;

      const h = document.createElement('div');
      h.className = 'blast-heart';
      h.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 20 18" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 16 C6 12 1 9 1 5.5 A4.5 4.5 0 0 1 10 3 A4.5 4.5 0 0 1 19 5.5 C19 9 14 12 10 16Z" fill="${color}"/>
      </svg>`;
      h.style.cssText = `
        left: ${cx - size / 2}px;
        top:  ${cy - size / 2}px;
        --dx: ${dx}px;
        --dy: ${dy}px;
        animation-duration: ${dur}ms;
      `;
      document.body.appendChild(h);
      setTimeout(() => h.remove(), dur + 50);
    }
  }

  function spawnRomanticWord(cx, cy) {
    const word  = romanticWords[Math.floor(Math.random() * romanticWords.length)];
    const color = blastColors[Math.floor(Math.random() * blastColors.length)];
    const w     = document.createElement('div');
    w.className    = 'romantic-word';
    w.textContent  = word;
    w.style.cssText = `
      left: ${cx}px;
      top:  ${cy}px;
      color: ${color};
    `;
    document.body.appendChild(w);
    setTimeout(() => w.remove(), 2200);
  }

  // ---- Heart + petal particles ----
  const colors = ['#cc0022','#dd1133','#ee3355','#bb001e','#ff4466','#ffd700','#ff8fa3','#c8003a'];

  function heartSVG(size, color) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 20 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 16 C6 12 1 9 1 5.5 A4.5 4.5 0 0 1 10 3 A4.5 4.5 0 0 1 19 5.5 C19 9 14 12 10 16Z"
            fill="${color}" opacity="0.9"/>
    </svg>`;
  }

  function spawnParticle() {
    const el      = document.createElement('div');
    el.className  = 'particle';
    const color   = colors[Math.floor(Math.random() * colors.length)];
    const isHeart = Math.random() > 0.38;
    const size    = isHeart ? (26 + Math.random() * 22) : (10 + Math.random() * 14);
    const dur     = 18000 + Math.random() * 6000;

    el.style.left              = Math.random() * 100 + 'vw';
    el.style.top               = '-24px';
    el.style.width             = size + 'px';
    el.style.height            = size + 'px';
    el.style.animationDuration = dur + 'ms';
    el.style.animationDelay    = Math.random() * 1500 + 'ms';

    if (isHeart) {
      el.innerHTML = heartSVG(size, color);
    } else {
      el.style.background   = color;
      el.style.borderRadius = '50% 0 50% 0';
      el.style.opacity      = '0.85';
    }

    // Blast on click or touch
    el.addEventListener('click',      () => triggerBlast(el));
    el.addEventListener('touchstart', () => triggerBlast(el), { passive: true });

    particles.appendChild(el);
    setTimeout(() => el.remove(), dur + 2500);
  }

  function startParticles() {
    for (let i = 0; i < 22; i++) spawnParticle();
    setInterval(spawnParticle, 420);
  }
})();
