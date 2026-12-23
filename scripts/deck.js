/* ==========================================================================
   NMAP SUNUMU — SADE SLAYT MOTORU
   16:9 Tam Ekran Ölçekleme · Klavye/Dokunma · 3D Etkileşimler · Ekran Görüntüsü
   ========================================================================== */

(function () {
  'use strict';

  const SLIDE_W = 1280;
  const SLIDE_H = 720;

  const stageArea = document.querySelector('.stage-area');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;

  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const dockCounter = document.getElementById('dock-counter');
  const liveAnnouncer = document.getElementById('live-announcer');

  let currentIndex = 0;

  /* --- 16:9 Orantılı Tam Ekran Sahne Ölçekleyici --- */
  function updateStageScale() {
    if (!stageArea) return;
    const rect = stageArea.getBoundingClientRect();
    const padX = 16;
    const padY = 16;
    const availW = Math.max(320, rect.width - padX);
    const availH = Math.max(180, rect.height - padY);
    const scale = Math.min(availW / SLIDE_W, availH / SLIDE_H);
    document.documentElement.style.setProperty('--stage-scale', scale.toFixed(4));
  }

  if (typeof ResizeObserver !== 'undefined' && stageArea) {
    new ResizeObserver(updateStageScale).observe(stageArea);
  }
  window.addEventListener('resize', updateStageScale);

  /* --- Slayt Geçişi --- */
  function goToSlide(index, updateHash) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, index));
    currentIndex = clamped;
    const slideNum = clamped + 1;

    slides.forEach(function (slide, i) {
      slide.classList.remove('is-active', 'is-prev');
      if (i === clamped) {
        slide.classList.add('is-active');
        slide.setAttribute('aria-hidden', 'false');
      } else {
        if (i < clamped) slide.classList.add('is-prev');
        slide.setAttribute('aria-hidden', 'true');
      }
    });

    const pad = String(slideNum).padStart(2, '0');
    if (dockCounter) dockCounter.textContent = pad + ' / ' + String(totalSlides).padStart(2, '0');
    if (btnPrev) btnPrev.disabled = clamped === 0;
    if (btnNext) btnNext.disabled = clamped === totalSlides - 1;

    if (window.NmapScene3D) {
      window.NmapScene3D.setActiveSlide(slideNum);
    }

    const title = slides[clamped].getAttribute('data-title') || '';
    if (liveAnnouncer) {
      liveAnnouncer.textContent = 'Slayt ' + slideNum + ' / ' + totalSlides + ': ' + title;
    }

    if (updateHash !== false) {
      try {
        window.history.replaceState(null, '', '#slide-' + slideNum);
      } catch (err) {
        /* file:// ortamında history kısıtı sessizce geçilir */
      }
    }
  }

  /* --- Tam Ekran (F) --- */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  }

  /* --- Slayt 12: 4 Adımlı Terminal Satır & 3D Radar Vurgulama --- */
  const analysisLines = document.getElementById('analysis-lines');
  const stepButtons = Array.from(document.querySelectorAll('[data-highlight-step]'));

  function setAnalysisStep(stepNum) {
    if (!analysisLines) return;
    const key = String(stepNum);
    stepButtons.forEach(function (btn) {
      const active = btn.getAttribute('data-highlight-step') === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    analysisLines.classList.add('has-focus');
    analysisLines.querySelectorAll('.term-line').forEach(function (line) {
      line.classList.toggle('is-lit', line.getAttribute('data-step') === key);
    });
    if (window.NmapScene3D && window.NmapScene3D.setScanmeStep) {
      window.NmapScene3D.setScanmeStep(Number(stepNum));
    }
  }

  stepButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setAnalysisStep(btn.getAttribute('data-highlight-step'));
    });
  });

  /* --- Slayt 06: 3D -A Katman Aç/Kapa Düğmesi --- */
  const btnExplodeA = document.getElementById('btn-explode-a');
  const isoStackA = document.getElementById('iso-stack-a');
  if (btnExplodeA && isoStackA) {
    btnExplodeA.addEventListener('click', function () {
      const exploded = isoStackA.classList.toggle('is-exploded');
      btnExplodeA.classList.toggle('is-active', exploded);
      btnExplodeA.setAttribute('aria-pressed', String(exploded));
      btnExplodeA.textContent = exploded ? '3D Katmanları Birleştir' : '3D Katmanları Aç';
    });
  }

  /* --- Kontrollü Manyetik 3D Kart Eğimi + Speküler Işık + Sahne Paralaksı --- */
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.querySelectorAll('[data-tilt-3d]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const nx = px - 0.5;
        const ny = py - 0.5;
        card.style.setProperty('--glare-x', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--glare-y', (py * 100).toFixed(1) + '%');
        card.style.transform =
          'perspective(950px) rotateX(' + (-ny * 6.5).toFixed(2) + 'deg) rotateY(' + (nx * 6.5).toFixed(2) + 'deg) translateZ(5px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });

    // Sahne geneli yumuşak 3D kamera paralaksı (sürükleme dışındaki anlarda)
    let pointerDown = false;
    window.addEventListener('pointerdown', function () { pointerDown = true; });
    window.addEventListener('pointerup', function () { pointerDown = false; });
    window.addEventListener('pointercancel', function () { pointerDown = false; });

    window.addEventListener('pointermove', function (e) {
      if (pointerDown) return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      document.documentElement.style.setProperty('--cam-ry', (nx * 1.6).toFixed(3) + 'deg');
      document.documentElement.style.setProperty('--cam-rx', (-ny * 1.3).toFixed(3) + 'deg');
    });

    document.addEventListener('mouseleave', function () {
      document.documentElement.style.setProperty('--cam-ry', '0deg');
      document.documentElement.style.setProperty('--cam-rx', '0deg');
    });
  }

  /* --- Slayt 8 & 12: Gerçek Ekran Görüntüsü Yükleyici ve Geçişi --- */
  function wireScreenshotToggle(config) {
    const btn = document.getElementById(config.btnId);
    const primaryEl = document.getElementById(config.primaryId);
    const slotEl = document.getElementById(config.slotId);
    const imgEl = document.getElementById(config.imgId);
    const emptyEl = document.getElementById(config.emptyId);
    if (!btn || !primaryEl || !slotEl || !imgEl || !emptyEl) return;

    let showingScreenshot = false;
    let imageLoaded = false;

    const probe = new Image();
    probe.onload = function () {
      imageLoaded = true;
      imgEl.src = config.src;
      imgEl.hidden = false;
      emptyEl.hidden = true;
    };
    probe.onerror = function () {
      imageLoaded = false;
      imgEl.hidden = true;
      emptyEl.hidden = false;
    };
    probe.src = config.src;

    btn.addEventListener('click', function () {
      showingScreenshot = !showingScreenshot;
      if (showingScreenshot) {
        primaryEl.style.display = 'none';
        slotEl.classList.add('is-visible');
        btn.textContent = config.backLabel;
        if (!imageLoaded) {
          imgEl.hidden = true;
          emptyEl.hidden = false;
        }
      } else {
        primaryEl.style.display = '';
        slotEl.classList.remove('is-visible');
        btn.textContent = 'Ekran Görüntüsü';
      }
    });
  }

  wireScreenshotToggle({
    btnId: 'toggle-zenmap-view',
    primaryId: 'zenmap-3d-wrap',
    slotId: 'zenmap-ss-slot',
    imgId: 'zenmap-ss-img',
    emptyId: 'zenmap-ss-empty',
    src: 'screenshots/zenmap.png',
    backLabel: '3D Topoloji'
  });

  wireScreenshotToggle({
    btnId: 'toggle-term-view',
    primaryId: 'analysis-lines',
    slotId: 'term-ss-slot',
    imgId: 'term-ss-img',
    emptyId: 'term-ss-empty',
    src: 'screenshots/scanme-output.png',
    backLabel: 'İnteraktif Terminal'
  });

  /* --- Kontroller & Klavye Kısayolları --- */
  if (btnPrev) btnPrev.addEventListener('click', function () { goToSlide(currentIndex - 1); });
  if (btnNext) btnNext.addEventListener('click', function () { goToSlide(currentIndex + 1); });
  if (btnFullscreen) btnFullscreen.addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
        e.preventDefault();
        goToSlide(currentIndex + 1);
        break;
      case ' ':
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault();
        goToSlide(currentIndex + 1);
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        goToSlide(currentIndex - 1);
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFullscreen();
        break;
      case '1':
      case '2':
      case '3':
      case '4':
        if (currentIndex + 1 === 12) {
          setAnalysisStep(Number(e.key));
        }
        break;
      default:
        break;
    }
  });

  /* --- Dokunmatik Kaydırma --- */
  let touchStartX = 0;
  let touchStartY = 0;
  if (stageArea) {
    stageArea.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    stageArea.addEventListener('touchend', function (e) {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
    }, { passive: true });
  }

  /* --- Yazdırma Öncesi Tüm 3D Sahneleri Tazele --- */
  window.addEventListener('beforeprint', function () {
    if (window.NmapScene3D) window.NmapScene3D.renderAllStatic();
  });

  /* --- Başlatma & Hash Senkronizasyonu --- */
  function readSlideFromHash() {
    const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
    return hashMatch ? Math.max(0, Math.min(totalSlides - 1, Number(hashMatch[1]) - 1)) : 0;
  }

  window.addEventListener('hashchange', function () {
    const idx = readSlideFromHash();
    if (idx !== currentIndex) goToSlide(idx, false);
  });

  updateStageScale();
  goToSlide(readSlideFromHash(), false);
})();
