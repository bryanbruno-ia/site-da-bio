(() => {
  const bgm = document.getElementById('bgm');
  const musicBtn = document.getElementById('musicBtn');

  // Autoplay audio may be blocked by the browser if not initiated by a user gesture.
  // Button provides manual control.
  if (bgm && musicBtn) {
    bgm.volume = 0.6;

    const updateBtn = () => {
      const icon = bgm.paused ? '⏸' : '⏵';
      const iconEl = musicBtn.querySelector('.music-btn__icon');
      if (iconEl) iconEl.textContent = icon;
    };

    // Try to start on load (autoplay)
    const tryPlay = async () => {
      try {
        bgm.currentTime = 0;
        bgm.muted = false;
        await bgm.play();
        updateBtn();
      } catch (_) {
        // Autoplay may be blocked by the browser.
      }
    };

    musicBtn.addEventListener('click', async () => {
      try {
        if (bgm.paused) {
          await bgm.play();
          // after play: icon should show pause
          musicBtn.querySelector('.music-btn__icon').textContent = '⏸';
        } else {
          bgm.pause();
          // after pause: icon should show play
          musicBtn.querySelector('.music-btn__icon').textContent = '⏵';
        }
      } catch (_) {}
    });

    bgm.addEventListener('pause', () => {
      const iconEl = musicBtn.querySelector('.music-btn__icon');
      if (iconEl) iconEl.textContent = '⏵';
    });

    bgm.addEventListener('play', () => {
      const iconEl = musicBtn.querySelector('.music-btn__icon');
      if (iconEl) iconEl.textContent = '⏸';
    });

    // Mouse wheel adjusts volume subtly
    window.addEventListener('wheel', (e) => {
      if (!musicBtn.matches(':hover')) return;
      const delta = Math.sign(e.deltaY);
      let v = bgm.volume;
      v = delta > 0 ? v - 0.05 : v + 0.05;
      v = Math.max(0, Math.min(1, v));
      bgm.volume = v;
    }, { passive: true });

    tryPlay();
  }

  const canvas = document.getElementById('particles');
  if (!canvas) return;


  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });

  let w = 0;
  let h = 0;
  let dpr = 1;

  const trail = [];
  const TRAIL_LENGTH = 60;

  const mouse = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false
  };

  const PARTICLE_COUNT = 1000;
  const SPRING = 0.030;
  const FRICTION = 0.985;
  const MAX_SPEED = 6.0;
  const BASE_ALPHA = 0.9;

  const px = new Float32Array(PARTICLE_COUNT);
  const py = new Float32Array(PARTICLE_COUNT);
  const vx = new Float32Array(PARTICLE_COUNT);
  const vy = new Float32Array(PARTICLE_COUNT);
  const r = new Float32Array(PARTICLE_COUNT);
  const tw = new Float32Array(PARTICLE_COUNT);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      px[i] = Math.random() * w;
      py[i] = Math.random() * h;

      vx[i] = (Math.random() - 0.5) * 2.5;
      vy[i] = (Math.random() - 0.5) * 2.5;

      r[i] = 0.4 + Math.random() * 1.0;
      tw[i] = Math.random() * Math.PI * 2;
    }
  }

  function onMove(e) {
  const rect = canvas.getBoundingClientRect();

  const nx = e.clientX - rect.left;
  const ny = e.clientY - rect.top;

  mouse.vx = nx - mouse.x;
  mouse.vy = ny - mouse.y;

  mouse.x = nx;
  mouse.y = ny;
  mouse.active = true;

 trail.push({
  x: mouse.x,
  y: mouse.y
});

if (trail.length > 9) {
  trail.shift();
}

  if (trail.length > TRAIL_LENGTH) {
    trail.shift();
  }
}

  function onLeave() {
    mouse.active = false;
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);
    if (trail.length > 1) {
  for (let i = 1; i < trail.length; i++) {
    const p1 = trail[i - 1];
    const p2 = trail[i];

    ctx.stroke();
  }

  ctx.shadowBlur = 0;
}

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let ax = 0;
      let ay = 0;

      if (mouse.active) {
        const dx = mouse.x - px[i];
        const dy = mouse.y - py[i];

        const dist2 = dx * dx + dy * dy;
        const radius = 80;
        const r2 = radius * radius;

        if (dist2 < r2 && dist2 > 0.001) {
          const dist = Math.sqrt(dist2);
          const falloff = Math.pow(1 - dist / radius, 3);

          ax =
            (dx / dist) * SPRING * falloff +
            mouse.vx * 0.003;

          ay =
            (dy / dist) * SPRING * falloff +
            mouse.vy * 0.003;
        }
      }

      const driftX =
        Math.cos(tw[i] + i * 0.017) * 0.01;

      const driftY =
        Math.sin(tw[i] + i * 0.019) * 0.01;

      vx[i] = (vx[i] + ax + driftX) * FRICTION;
      vy[i] = (vy[i] + ay + driftY) * FRICTION;

      const speed = Math.hypot(vx[i], vy[i]);

      if (speed > MAX_SPEED) {
        const scale = MAX_SPEED / speed;
        vx[i] *= scale;
        vy[i] *= scale;
      }

      px[i] += vx[i];
      py[i] += vy[i];

      if (px[i] < -10) px[i] = w + 10;
      if (px[i] > w + 10) px[i] = -10;
      if (py[i] < -10) py[i] = h + 10;
      if (py[i] > h + 10) py[i] = -10;

      tw[i] += 0.02;

      const alpha =
        BASE_ALPHA *
        (0.55 + 0.45 * Math.sin(tw[i] + i));

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;

      ctx.beginPath();
      ctx.arc(px[i], py[i], r[i], 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseleave', onLeave);
  window.addEventListener('resize', resize);

  resize();
  animate();
})();