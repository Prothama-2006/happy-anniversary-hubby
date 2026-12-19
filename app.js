/* ============================================================
   3RD ANNIVERSARY INTERACTIVE WEBSITE — APP LOGIC
   ============================================================ */

(() => {
  const TARGET_DATE = new Date('2026-12-20T00:00:00+06:00').getTime();
  const PASSCODE = '2023';

  // Exact 13 memory photos from Figma vertical strip (HD replacements where provided)
  const MEMORIES = [
    { src: 'assets/memory-01.jpg?v=2', caption: 'Then it was us', isStars: false },
    { src: 'assets/memory-02.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-03.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-04.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-05.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-06.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-07.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-08.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-09.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-10.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-11.jpg', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-12.jpg?v=2', caption: '♥ ♥ ♥ ♥ ♥', isStars: true },
    { src: 'assets/memory-13.png?v=2', caption: "and now it's still us.", isStars: false },
  ];

  let currentScreen = 'countdown';
  let enteredCode = '';
  let lightboxIndex = 0;

  const screens = document.querySelectorAll('.screen');
  const curtain = document.getElementById('transition-curtain');

  /* ============================================================
     FLOATING HEARTS PARTICLE CANVAS
     ============================================================ */
  const canvas = document.getElementById('hearts-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const HEART_COLORS = ['#d8637d', '#be4a5c', '#f29eb0', '#e85d75', '#ffb3c1', '#a82433'];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function spawnHeart(x, y, burst = false) {
    const size = burst ? 10 + Math.random() * 14 : 7 + Math.random() * 10;
    const speedY = burst ? -(2.2 + Math.random() * 4.5) : -(0.5 + Math.random() * 0.9);
    const speedX = burst ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 0.7;
    particles.push({
      x,
      y,
      size,
      speedX,
      speedY,
      alpha: burst ? 0.95 : 0.32 + Math.random() * 0.25,
      decay: burst ? 0.012 + Math.random() * 0.008 : 0.0018,
      rotation: (Math.random() - 0.5) * 0.5,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      gravity: burst ? 0.06 : 0,
    });
  }

  function burstHearts(x, y, count = 20) {
    for (let i = 0; i < count; i++) {
      spawnHeart(x, y, true);
    }
  }

  function drawHeart(c, size) {
    c.beginPath();
    const s = size / 2;
    c.moveTo(0, s * 0.65);
    c.bezierCurveTo(-s * 1.4, -s * 0.15, -s * 0.85, -s * 1.25, 0, -s * 0.45);
    c.bezierCurveTo(s * 0.85, -s * 1.25, s * 1.4, -s * 0.15, 0, s * 0.65);
    c.closePath();
    c.fill();
  }

  let ambientTimer = 0;
  function animateHearts() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ambientTimer++;
    if (ambientTimer % 32 === 0 && particles.length < 48) {
      spawnHeart(Math.random() * canvas.width, canvas.height + 16, false);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.speedX;
      p.y += p.speedY;
      p.speedY += p.gravity;
      p.rotation += p.rotSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y < -40 || p.y > canvas.height + 60) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      drawHeart(ctx, p.size);
      ctx.restore();
    }

    requestAnimationFrame(animateHearts);
  }
  animateHearts();

  /* ============================================================
     SCREEN NAVIGATION
     ============================================================ */
  function goToScreen(name) {
    if (name === currentScreen) return;
    curtain.classList.add('show');

    setTimeout(() => {
      screens.forEach((s) => {
        s.classList.toggle('active', s.dataset.screen === name);
      });
      currentScreen = name;
      window.scrollTo({ top: 0, behavior: 'instant' });

      // Trigger reveal animations for memory cards when entering memories
      if (name === 'memories') {
        observePolaroids();
      }

      // Celebratory heart bursts on sweet screens
      if (name === 'happy' || name === 'hugs' || name === 'outro') {
        burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.45, 22);
      }

      setTimeout(() => curtain.classList.remove('show'), 140);
    }, 240);
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-goto]');
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
    goToScreen(trigger.dataset.goto);
  });

  /* ============================================================
     SCREEN 1: LIVE COUNTDOWN TIMER
     ============================================================ */
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMinutes = document.getElementById('cd-minutes');
  const elSeconds = document.getElementById('cd-seconds');
  let lastSec = '';

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, TARGET_DATE - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    elDays.textContent = String(days);
    elHours.textContent = pad(hours);
    elMinutes.textContent = pad(minutes);

    const secStr = pad(seconds);
    if (secStr !== lastSec) {
      elSeconds.textContent = secStr;
      elSeconds.classList.remove('tick');
      void elSeconds.offsetWidth;
      elSeconds.classList.add('tick');
      lastSec = secStr;
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ============================================================
     SCREEN 2: PASSCODE LOCK (2023)
     ============================================================ */
  const displayEl = document.getElementById('passcode-display');
  const feedbackEl = document.getElementById('passcode-feedback');
  const enterBtn = document.getElementById('passcode-enter');

  function renderCode() {
    const slots = [];
    for (let i = 0; i < 4; i++) {
      slots.push(i < enteredCode.length ? enteredCode[i] : '*');
    }
    displayEl.textContent = slots.join(' ');
  }

  function pressKey(key) {
    feedbackEl.textContent = '';
    displayEl.classList.remove('shake', 'success');

    if (key === 'heart') {
      const rect = displayEl.getBoundingClientRect();
      burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      feedbackEl.textContent = 'Sending you infinite love! ❤️';
      return;
    }

    if (key === 'back') {
      enteredCode = enteredCode.slice(0, -1);
      renderCode();
      return;
    }

    if (/^[0-9]$/.test(key) && enteredCode.length < 4) {
      enteredCode += key;
      renderCode();
    }
  }

  function submitCode() {
    if (enteredCode === PASSCODE) {
      displayEl.classList.add('success');
      feedbackEl.textContent = 'Yay! Happy 3rd Anniversary Jaan! 🎉❤️';
      const rect = displayEl.getBoundingClientRect();
      burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
      setTimeout(() => goToScreen('hub'), 680);
    } else {
      displayEl.classList.remove('shake');
      void displayEl.offsetWidth;
      displayEl.classList.add('shake');
      feedbackEl.textContent = 'Oops! Hint: The year our love story began. ❤️';
      setTimeout(() => {
        enteredCode = '';
        renderCode();
      }, 650);
    }
  }

  document.querySelectorAll('.key-btn').forEach((btn) => {
    btn.addEventListener('click', () => pressKey(btn.dataset.key));
  });

  enterBtn.addEventListener('click', submitCode);

  // Keyboard support while on passcode screen
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') shiftLightbox(1);
      if (e.key === 'ArrowLeft') shiftLightbox(-1);
      return;
    }

    if (currentScreen !== 'passcode') return;
    if (/^[0-9]$/.test(e.key)) {
      pressKey(e.key);
    } else if (e.key === 'Backspace') {
      pressKey('back');
    } else if (e.key === 'Enter') {
      submitCode();
    }
  });

  /* ============================================================
     SCREEN 5: MEMORIES POLAROID STRIP & SCROLL REVEAL
     ============================================================ */
  const stripEl = document.getElementById('polaroid-strip');
  const scrollBtn = document.getElementById('btn-scroll-strip');

  MEMORIES.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'polaroid-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Open memory ${index + 1}`);

    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.isStars ? `Memory ${index + 1}` : item.caption;
    img.loading = 'lazy';

    const cap = document.createElement('p');
    cap.className = `polaroid-caption${item.isStars ? ' stars' : ''}`;
    cap.textContent = item.caption;

    card.appendChild(img);
    card.appendChild(cap);

    const open = () => openLightbox(index);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    stripEl.appendChild(card);
  });

  let polaroidObserver = null;
  function observePolaroids() {
    const cards = document.querySelectorAll('.polaroid-card');
    if (polaroidObserver) polaroidObserver.disconnect();

    polaroidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            polaroidObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    cards.forEach((card, i) => {
      if (i < 3) {
        card.classList.add('revealed');
      } else {
        polaroidObserver.observe(card);
      }
    });
  }

  scrollBtn.addEventListener('click', () => {
    window.scrollBy({ top: window.innerHeight * 0.72, behavior: 'smooth' });
  });

  /* ============================================================
     LIGHTBOX FOR MEMORY PHOTOS
     ============================================================ */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbCount = document.getElementById('lightbox-count');
  const lbClose = document.getElementById('lightbox-close');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');

  function updateLightbox() {
    const item = MEMORIES[lightboxIndex];
    lbImg.src = item.src;
    lbCaption.textContent = item.isStars ? 'Our Sweet Memory ❤️' : item.caption;
    lbCount.textContent = `${lightboxIndex + 1} / ${MEMORIES.length}`;
  }

  function openLightbox(index) {
    lightboxIndex = index;
    updateLightbox();
    lightbox.classList.add('open');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
  }

  function shiftLightbox(delta) {
    lightboxIndex = (lightboxIndex + delta + MEMORIES.length) % MEMORIES.length;
    updateLightbox();
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => shiftLightbox(-1));
  lbNext.addEventListener('click', () => shiftLightbox(1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
})();
