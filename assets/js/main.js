/* ===================================================
   株式会社EVEONE — Main JavaScript
   =================================================== */

/* --- 画面幅の判定 ---
   文字の大きさ・余白は style.css の @media で調整しています。
   ここでは画面の種類（pc / tablet / mobile）を html の data-device に入れるだけです。
*/
(function () {
  function adjustViewport() {
    const vw = window.innerWidth;
    document.documentElement.dataset.device = vw >= 1025 ? 'pc' : vw >= 601 ? 'tablet' : 'mobile';
  }
  adjustViewport();
  window.addEventListener('resize', adjustViewport);
  window.adjustViewport = adjustViewport;
})();

document.addEventListener('DOMContentLoaded', () => {

  // --- Top Flow Marquee（自動スクロール + 手動スワイプ対応） ---
  const topFlowMarquee = document.querySelector('.top-flow-marquee');
  const topFlowTrack = topFlowMarquee ? topFlowMarquee.querySelector('.top-flow-track') : null;
  const pauseBtn = document.querySelector('.top-flow-pause');

  if (topFlowMarquee && topFlowTrack) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const firstSet = topFlowTrack.querySelector('.top-flow-set');
    let buttonPaused = false;
    let userInteracting = false;
    let resumeTimer = null;
    let lastTs = 0;
    const pxPerSecond = 30;
    let pos = null; // 自動スクロールの現在位置（小数点以下も保持）

    const loopWidth = () => (firstSet ? firstSet.offsetWidth : topFlowTrack.scrollWidth / 2);

    const pauseForUser = () => {
      userInteracting = true;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        userInteracting = false;
        lastTs = 0;
      }, 220);
    };

    const normalizeLoop = () => {
      const w = loopWidth();
      if (w <= 0) return;
      const sl = topFlowMarquee.scrollLeft;
      const maxScroll = topFlowTrack.scrollWidth - topFlowMarquee.clientWidth;

      if (userInteracting) {
        if (maxScroll > w && sl > maxScroll - 80) {
          topFlowMarquee.scrollLeft = sl - w;
        } else if (sl <= 0) {
          topFlowMarquee.scrollLeft = sl + w;
        }
        return;
      }

      if (sl >= w) {
        topFlowMarquee.scrollLeft = sl - w * Math.floor(sl / w);
      } else if (sl < 0) {
        topFlowMarquee.scrollLeft = sl + w;
      }
    };

    const ensureCopies = () => {
      if (!firstSet) return;
      const w = loopWidth();
      if (w <= 0) return;
      const needed = topFlowMarquee.clientWidth + w * 3 + 1;
      let guard = 0;
      while (topFlowTrack.scrollWidth < needed && guard < 8) {
        const clone = firstSet.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        topFlowTrack.appendChild(clone);
        guard += 1;
      }
    };

    ensureCopies();
    window.addEventListener('resize', ensureCopies);

    // 中央の写真ほど明るく大きく、端の写真ほど暗く小さく見せる
    let slides = Array.from(topFlowTrack.querySelectorAll('.top-flow-slide'));
    const updateFocus = () => {
      if (slides.length !== topFlowTrack.querySelectorAll('.top-flow-slide').length) {
        slides = Array.from(topFlowTrack.querySelectorAll('.top-flow-slide'));
      }
      const box = topFlowMarquee.getBoundingClientRect();
      const center = box.left + box.width / 2;
      const half = Math.max(box.width / 2, 1);
      slides.forEach((slide) => {
        const r = slide.getBoundingClientRect();
        if (r.right < box.left - 50 || r.left > box.right + 50) return;
        const d = Math.min(Math.abs(r.left + r.width / 2 - center) / half, 1);
        slide.style.opacity = (1 - d * 0.6).toFixed(3);
        slide.style.transform = 'scale(' + (1 - d * 0.1).toFixed(3) + ')';
      });
    };
    updateFocus();
    window.addEventListener('resize', updateFocus);

    if (!reduceMotion) {
      const tick = (ts) => {
        if (!lastTs) lastTs = ts;
        const dt = Math.min((ts - lastTs) / 1000, 0.05);
        lastTs = ts;

        if (!buttonPaused && !userInteracting && !document.hidden) {
          // 小数点以下の移動量を pos に貯めてから反映する。
          // （scrollLeft に直接 0.5px ずつ足すと、ブラウザが端数を切り捨てて止まって見えるため）
          if (pos === null || Math.abs(topFlowMarquee.scrollLeft - pos) > 2) {
            pos = topFlowMarquee.scrollLeft;
          }
          pos += pxPerSecond * dt;
          const w = loopWidth();
          if (w > 0 && pos >= w) pos -= w;
          topFlowMarquee.scrollLeft = pos;
          updateFocus();
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    topFlowMarquee.addEventListener('scroll', () => {
      normalizeLoop();
      updateFocus();
      if (userInteracting) pauseForUser();
    }, { passive: true });

    topFlowMarquee.addEventListener('touchstart', pauseForUser, { passive: true });
    topFlowMarquee.addEventListener('touchmove', pauseForUser, { passive: true });
    topFlowMarquee.addEventListener('wheel', pauseForUser, { passive: true });

    let isDragging = false;
    let startX = 0;
    let startScroll = 0;

    topFlowMarquee.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDragging = true;
      startX = e.clientX;
      startScroll = topFlowMarquee.scrollLeft;
      topFlowMarquee.classList.add('is-dragging');
      pauseForUser();
      topFlowMarquee.setPointerCapture(e.pointerId);
    });

    topFlowMarquee.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      pauseForUser();
      topFlowMarquee.scrollLeft = startScroll - (e.clientX - startX);
    });

    const endDrag = () => {
      isDragging = false;
      topFlowMarquee.classList.remove('is-dragging');
    };

    topFlowMarquee.addEventListener('pointerup', endDrag);
    topFlowMarquee.addEventListener('pointercancel', endDrag);

    document.addEventListener('visibilitychange', () => {
      lastTs = 0;
    });

    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        buttonPaused = !buttonPaused;
        pauseBtn.classList.toggle('is-paused', buttonPaused);
        pauseBtn.setAttribute(
          'aria-label',
          buttonPaused ? '自動再生を再開' : '自動再生の一時停止'
        );
      });
    }
  }

  // --- Header Scroll Effect ---
  const header = document.getElementById('header');
  let lastScroll = 0;

  function onScroll() {
    const scrollY = window.scrollY;

    // Add scrolled class
    if (scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    lastScroll = scrollY;
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // --- Hamburger Menu ---
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('fullscreenNav');

  const navCloseButton = nav ? nav.querySelector('.nav-close') : null;

  function openNav() {
    if (!nav || !menuToggle) return;
    nav.classList.add('open');
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    nav.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    if (!nav || !menuToggle) return;
    nav.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    nav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (menuToggle && nav) menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.contains('open');
    if (isOpen) closeNav();
    else openNav();
  });

  if (navCloseButton) navCloseButton.addEventListener('click', closeNav);

  // Close nav on link click
  if (nav) nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      closeNav();
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (nav && e.key === 'Escape' && nav.classList.contains('open')) {
      closeNav();
    }
  });

  // --- Scroll Reveal (IntersectionObserver) ---
  const reveals = document.querySelectorAll('.reveal');
  // Fallback: IntersectionObserver 未対応環境では常に表示する
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    reveals.forEach(el => revealObserver.observe(el));
  }

  // --- Page Top Button ---
  const pageTop = document.getElementById('pageTop');

  if (pageTop) window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      pageTop.classList.add('visible');
    } else {
      pageTop.classList.remove('visible');
    }
  }, { passive: true });

  if (pageTop) pageTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // --- Smooth Scroll for Anchor Links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = header.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
