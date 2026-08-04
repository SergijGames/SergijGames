(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let smoothX = mouseX;
  let smoothY = mouseY;
  let rgbHue = 0;

  // ── Page load ──
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.body.classList.add('loaded');
      triggerReveals();
    }, prefersReduced ? 0 : 700);
  });

  function triggerReveals() {
    const items = [
      ...document.querySelectorAll('.profile.reveal'),
      ...document.querySelectorAll('.links .reveal'),
      ...document.querySelectorAll('.footer.reveal'),
    ];

    items.forEach((el, i) => {
      el.style.transitionDelay = prefersReduced ? '0s' : `${0.12 + i * 0.06}s`;
      setTimeout(() => el.classList.add('visible'), prefersReduced ? 0 : 50);
    });
  }

  // ── Mouse + RGB cursor ──
  const cursorGlow = document.querySelector('.cursor-glow');

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.documentElement.style.setProperty('--mouse-x', mouseX + 'px');
    document.documentElement.style.setProperty('--mouse-y', mouseY + 'px');
  });

  function animateCursor() {
    smoothX += (mouseX - smoothX) * 0.1;
    smoothY += (mouseY - smoothY) * 0.1;
    rgbHue = (rgbHue + 0.4) % 360;

    document.documentElement.style.setProperty('--rgb-h', rgbHue);

    if (cursorGlow && !isTouch) {
      cursorGlow.style.left = smoothX + 'px';
      cursorGlow.style.top = smoothY + 'px';
    }

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // ── Deep space star canvas ──
  const canvas = document.getElementById('stars');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    let shootingStars = [];
    let animId = null;
    let w = 0;
    let h = 0;
    let time = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function createStars() {
      stars = [];
      const count = Math.min(Math.floor((w * h) / 800), 350);

      for (let i = 0; i < count; i++) {
        const layer = Math.random();
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: layer < 0.6 ? Math.random() * 0.8 + 0.3 : Math.random() * 1.4 + 0.5,
          baseAlpha: layer < 0.6 ? Math.random() * 0.4 + 0.15 : Math.random() * 0.7 + 0.3,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          parallax: layer < 0.6 ? 0.02 : layer < 0.85 ? 0.05 : 0.1,
          hue: Math.random() > 0.85 ? Math.random() * 40 + 200 : 0,
        });
      }
    }

    function spawnShootingStar() {
      if (Math.random() > 0.985) {
        shootingStars.push({
          x: Math.random() * w * 0.8,
          y: Math.random() * h * 0.4,
          len: Math.random() * 100 + 60,
          speed: Math.random() * 8 + 6,
          angle: Math.PI / 4 + (Math.random() - 0.5) * 0.4,
          life: 1,
          width: Math.random() * 1.5 + 0.5,
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      time += 1;

      const parallaxX = (smoothX / w - 0.5) * 30;
      const parallaxY = (smoothY / h - 0.5) * 30;

      stars.forEach((s) => {
        const twinkle = Math.sin(time * s.twinkleSpeed + s.twinkleOffset) * 0.4 + 0.6;
        const alpha = s.baseAlpha * twinkle;
        const x = s.x + parallaxX * s.parallax;
        const y = s.y + parallaxY * s.parallax;

        if (s.r > 1) {
          ctx.beginPath();
          ctx.arc(x, y, s.r * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = s.hue
            ? `hsla(${s.hue}, 60%, 80%, ${alpha * 0.12})`
            : `rgba(255, 255, 255, ${alpha * 0.1})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        if (s.hue) {
          ctx.fillStyle = `hsla(${s.hue}, 70%, 90%, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        }
        ctx.fill();
      });

      spawnShootingStar();
      shootingStars = shootingStars.filter((s) => {
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;
        s.life -= 0.02;

        const tailX = s.x - Math.cos(s.angle) * s.len;
        const tailY = s.y - Math.sin(s.angle) * s.len;
        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${s.life})`);
        grad.addColorStop(0.3, `rgba(180, 200, 255, ${s.life * 0.5})`);
        grad.addColorStop(1, 'rgba(100, 120, 255, 0)');

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.stroke();

        return s.life > 0 && s.x < w + 100 && s.y < h + 100;
      });

      animId = requestAnimationFrame(draw);
    }

    function init() {
      resize();
      createStars();
      draw();
    }

    window.addEventListener('resize', () => {
      cancelAnimationFrame(animId);
      init();
    });

    init();
  }

  // ── 3D tilt on cards ──
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      let rafId = null;

      card.addEventListener('mousemove', (e) => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;

          card.style.transform = `
            perspective(800px)
            rotateX(${-y * 10}deg)
            rotateY(${x * 10}deg)
            translateY(-5px)
            scale(1.015)
          `;
        });
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ── Ripple on click ──
  document.querySelectorAll('.link-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      const rect = card.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);

      ripple.classList.add('ripple');
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
      ripple.style.top = e.clientY - rect.top - size / 2 + 'px';

      card.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
})();
