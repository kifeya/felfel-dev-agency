/**
 * Felfel Dev Agency — Interactive Portfolio Controller
 * Edit the PROJECTS array below to showcase your own client work & designs.
 */

(function () {
  'use strict';

  const PROJECTS = [
    {
      id: 'kronos-capital',
      index: '01',
      title: 'Kronos Capital',
      category: 'design',
      categoryLabel: 'Product UI · Fintech',
      year: '2026',
      client: 'Kronos Institutional',
      impact: '3.2x faster portfolio audit workflows',
      image: './assets/kronos-capital.jpg',
      summary: 'Editorial treasury & institutional portfolio platform built on a custom Swiss-grid design system with live interactive yield curves.',
      details: 'We re-architected Kronos Capital’s institutional analytics suite from legacy tables into a serene, high-density editorial workspace. Every chart renders at 60fps with keyboard-first ledger navigation and zero visual noise.',
      stack: ['TypeScript', 'React', 'Canvas Charts', 'Design System']
    },
    {
      id: 'casa-travertina',
      index: '02',
      title: 'Casa Travertina',
      category: 'engineering',
      categoryLabel: '3D Web · Architecture',
      year: '2026',
      client: 'Studio Travertina',
      impact: '+68% average session duration',
      image: './assets/casa-travertina.jpg',
      summary: 'Interactive Mediterranean architectural web showcase with smooth WebGL transitions, sunlit material depth, and spatial navigation.',
      details: 'Built for a contemporary architectural collective spanning Tunis and Mallorca. We combined cinema-grade photography with custom shader water reflections and whisper-quiet scroll pacing.',
      stack: ['WebGL', 'GLSL Shaders', 'Vanilla JS', 'Art Direction']
    },
    {
      id: 'felfel-brand',
      index: '03',
      title: 'Felfel Brand System',
      category: 'brand',
      categoryLabel: 'Brand & Merch Identity',
      year: '2025',
      client: 'Felfel Dev Agency',
      impact: 'Full physical + digital identity suite',
      image: './assets/felfel-brand.jpg',
      summary: 'Our razor-sharp angular chili emblem translated seamlessly across hoodies, tees, kraft packaging, notebooks, and 3D web.',
      details: 'Rooted in the Tunisian word for pepper, the identity pairs a sharp boomerang-angled crimson chili (#F11B24) and sawtooth hooked green calyx (#1B9E54) against matte black and warm unbleached cotton.',
      stack: ['Logo Design', 'Packaging', 'Merch Kit', '3D Emblem']
    },
    {
      id: 'model-01-synth',
      index: '04',
      title: 'Model_01 Web Synth',
      category: 'engineering',
      categoryLabel: 'Web Audio · Creative Code',
      year: '2025',
      client: 'Nafas Audio Lab',
      impact: '< 4ms WebAudio DSP latency',
      image: './assets/model-01-synth.jpg',
      summary: 'Hardware-inspired dual-oscillator browser synthesizer with a real-time crimson oscilloscope, 16-step sequencer, and tactile rotary controls.',
      details: 'Engineered directly on the Web Audio API with custom AudioWorklet DSP filters and precision-drawn brushed charcoal knobs that respond smoothly to mouse, touch, and MIDI input.',
      stack: ['WebAudio API', 'AudioWorklet', 'Canvas 2D', 'Industrial UI']
    },
    {
      id: 'batch-coffee',
      index: '05',
      title: 'Batch Coffee Roasters',
      category: 'brand',
      categoryLabel: 'E-Commerce · Packaging',
      year: '2025',
      client: 'Batch Specialty Coffee',
      impact: '+44% subscription checkout conversion',
      image: './assets/batch-coffee.jpg',
      summary: 'Tactile kraft and deep espresso packaging system paired with a fast headless e-commerce storefront for single-origin coffee drops.',
      details: 'From physical roast-batch pouches and provenance cards to the interactive roast-finder storefront, every detail reinforces warm craft and effortless one-click reordering.',
      stack: ['Packaging', 'Headless Commerce', 'Typography', 'Photography']
    },
    {
      id: 'metro-wayfinding',
      index: '06',
      title: 'Metro Wayfinding OS',
      category: 'design',
      categoryLabel: 'Design System · Mobility',
      year: '2024',
      client: 'Urban Transit Initiative',
      impact: 'Adopted across 42 commuter stations',
      image: './assets/metro-wayfinding.jpg',
      summary: 'High-contrast geometric transit map, station signage specification, and real-time passenger display UI engineered for instant legibility.',
      details: 'We unified physical platform signage and mobile departure cards onto a single 8px Swiss typographic grid with WCAG AAA contrast ratios for bright outdoor sunlight.',
      stack: ['Wayfinding', 'SVG Systems', 'UI Spec', 'Accessibility']
    }
  ];

  // --- Initialize 3D Felfel Logo (smooth ambient float, zero scroll hijacking) ---
  const canvas = document.getElementById('pepper-canvas');
  const shadowEl = document.getElementById('pepper-shadow');
  let pepper = null;

  if (canvas && window.FelfelPepper3D) {
    pepper = new window.FelfelPepper3D(canvas, {
      shadowEl,
      theme: document.documentElement.getAttribute('data-theme') || 'light'
    });
  }

  // --- Theme Switcher ---
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (pepper) pepper.setTheme(theme);
    if (themeIcon) {
      themeIcon.innerHTML = theme === 'dark'
        ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  // --- Horizontal Projects Row Rendering & Controls ---
  const projectsRow = document.getElementById('projects-row');
  const rowCounter = document.getElementById('row-counter');
  const progressFill = document.getElementById('row-progress-fill');
  const filterTabs = document.querySelectorAll('.filter-tab');
  let activeFilter = 'all';

  function updateRowProgress() {
    if (!projectsRow || !progressFill) return;
    const maxScroll = projectsRow.scrollWidth - projectsRow.clientWidth;
    if (maxScroll <= 0) {
      progressFill.style.width = '100%';
      return;
    }
    const ratio = projectsRow.scrollLeft / maxScroll;
    const pct = 18 + ratio * 82;
    progressFill.style.width = `${pct.toFixed(1)}%`;
  }

  function renderProjects(filter) {
    if (!projectsRow) return;
    const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
    projectsRow.innerHTML = '';

    list.forEach((proj) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      card.setAttribute('data-project-id', proj.id);
      card.innerHTML = `
        <div class="project-media">
          <img src="${proj.image}" alt="${proj.title} showcase" />
          <span class="project-index-badge">${proj.index}</span>
        </div>
        <div class="project-body">
          <div class="project-meta-line">
            <span class="project-category-dot">${proj.categoryLabel}</span>
            <span>${proj.year}</span>
          </div>
          <h3 class="project-title">${proj.title}</h3>
          <p class="project-summary">${proj.summary}</p>
          <div class="project-footer">
            <div class="tech-tags">
              ${proj.stack.slice(0, 3).map((t) => `<span class="tech-tag">${t}</span>`).join('')}
            </div>
            <span class="card-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        if (wasRowDragged) return;
        openProjectModal(proj);
      });

      projectsRow.appendChild(card);
    });

    if (rowCounter) {
      const n = String(list.length).padStart(2, '0');
      rowCounter.textContent = `${n} PROJECT${list.length === 1 ? '' : 'S'}`;
    }

    projectsRow.scrollTo({ left: 0, behavior: 'smooth' });
    requestAnimationFrame(updateRowProgress);
  }

  function updateFilterCounts() {
    document.querySelectorAll('.filter-count[data-count-for]').forEach((el) => {
      const key = el.getAttribute('data-count-for');
      const count = key === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.category === key).length;
      el.textContent = String(count).padStart(2, '0');
    });
  }
  updateFilterCounts();

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle('is-active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
      });
      renderProjects(activeFilter);
    });
  });

  // Row arrow navigation
  const btnPrev = document.getElementById('row-prev');
  const btnNext = document.getElementById('row-next');

  function stepRow(direction) {
    if (!projectsRow) return;
    const card = projectsRow.querySelector('.project-card');
    const step = card ? card.getBoundingClientRect().width + 24 : 380;
    projectsRow.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  if (btnPrev) btnPrev.addEventListener('click', () => stepRow(-1));
  if (btnNext) btnNext.addEventListener('click', () => stepRow(1));

  // Drag-to-scroll on horizontal row
  let isRowDown = false;
  let rowStartX = 0;
  let rowStartScroll = 0;
  let wasRowDragged = false;

  if (projectsRow) {
    projectsRow.addEventListener('scroll', updateRowProgress, { passive: true });

    projectsRow.addEventListener('mousedown', (e) => {
      isRowDown = true;
      wasRowDragged = false;
      rowStartX = e.pageX;
      rowStartScroll = projectsRow.scrollLeft;
      projectsRow.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isRowDown) return;
      const dx = e.pageX - rowStartX;
      if (Math.abs(dx) > 6) wasRowDragged = true;
      projectsRow.scrollLeft = rowStartScroll - dx;
    });

    window.addEventListener('mouseup', () => {
      if (!isRowDown) return;
      isRowDown = false;
      projectsRow.classList.remove('is-dragging');
      setTimeout(() => { wasRowDragged = false; }, 60);
    });
  }

  // --- Case Study Modal ---
  const projectModal = document.getElementById('project-modal');
  const closeProjectBtn = document.getElementById('close-project-modal');
  const modalInquireBtn = document.getElementById('modal-inquire-btn');

  function openProjectModal(proj) {
    if (!projectModal) return;
    document.getElementById('modal-project-index').textContent = `CASE STUDY ${proj.index} · ${proj.categoryLabel.toUpperCase()}`;
    const img = document.getElementById('modal-project-img');
    img.src = proj.image;
    img.alt = `${proj.title} visual showcase`;
    document.getElementById('modal-project-title').textContent = proj.title;
    document.getElementById('modal-project-desc').textContent = proj.details;
    document.getElementById('modal-project-client').textContent = proj.client;
    document.getElementById('modal-project-year').textContent = proj.year;
    document.getElementById('modal-project-impact').textContent = proj.impact;
    document.getElementById('modal-project-tags').innerHTML = proj.stack
      .map((s) => `<span class="tech-tag">${s}</span>`)
      .join('');
    projectModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModals() {
    document.querySelectorAll('.modal-backdrop.is-open').forEach((m) => m.classList.remove('is-open'));
    document.body.style.overflow = '';
  }

  if (closeProjectBtn) closeProjectBtn.addEventListener('click', closeModals);

  // --- Start a Project Brief Modal ---
  const briefModal = document.getElementById('brief-modal');
  const closeBriefBtn = document.getElementById('close-brief-modal');
  const briefForm = document.getElementById('brief-form');
  const briefConfirm = document.getElementById('brief-confirmation');

  function openBriefModal(prefillService) {
    closeModals();
    if (!briefModal) return;
    if (prefillService) {
      const sel = document.getElementById('brief-service');
      if (sel) sel.value = prefillService;
    }
    if (briefConfirm) briefConfirm.classList.remove('is-visible');
    briefModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  ['open-brief-header', 'open-brief-hero', 'open-brief-cta'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => openBriefModal());
  });

  if (modalInquireBtn) {
    modalInquireBtn.addEventListener('click', () => openBriefModal('3D / Interactive Website'));
  }

  if (closeBriefBtn) closeBriefBtn.addEventListener('click', closeModals);

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModals();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
  });

  if (briefForm && briefConfirm) {
    briefForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('brief-name').value.trim();
      const service = document.getElementById('brief-service').value;
      briefConfirm.innerHTML = `<strong>Brief ready, ${name}!</strong> Your ${service} inquiry has been prepared. Connect this form to your backend or email endpoint (e.g., <code>hello@felfel.dev</code>) when you deploy live.`;
      briefConfirm.classList.add('is-visible');
      briefForm.reset();
    });
  }

  // --- Statistics Marquee Logical Count-Up Motion ---
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const statsBand = document.querySelector('.stats-marquee-band');
  const statGroups = document.querySelectorAll('.stats-marquee-group');

  if (!prefersReducedMotion && statsBand && statGroups.length) {
    function parseStatTarget(text) {
      const m = text.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
      if (!m) return null;
      const prefix = m[1];
      const numStr = m[2];
      const suffix = m[3];
      const end = parseFloat(numStr);
      const decimals = (numStr.split('.')[1] || '').length;
      const step = decimals > 0 ? Math.pow(10, -decimals) : 1;
      let start;
      if (decimals > 0) {
        start = Math.max(step, Number((end - step * 3).toFixed(decimals)));
      } else if (end >= 90 && end <= 100) {
        start = 90;
      } else {
        start = Math.max(0, end - 10);
      }
      const steps = [];
      const count = Math.round((end - start) / step);
      for (let i = 0; i <= count; i++) {
        const val = start + i * step;
        steps.push(`${prefix}${val.toFixed(decimals)}${suffix}`);
      }
      return steps;
    }

    const rollTargets = Array.from(statGroups[0].querySelectorAll('.stat-val'))
      .map((el, idx) => {
        const target = el.textContent;
        const steps = parseStatTarget(target);
        if (!steps) return null;
        const els = Array.from(statGroups)
          .map((g) => g.querySelectorAll('.stat-val')[idx])
          .filter(Boolean);
        return { idx, target, steps, els };
      })
      .filter(Boolean);

    // Lock minimum width so digit count changes (e.g. 9+ -> 10+) never shift the marquee
    rollTargets.forEach((item) => {
      item.els.forEach((el) => {
        const w = el.getBoundingClientRect().width;
        if (w > 0) {
          el.style.display = 'inline-block';
          el.style.minWidth = `${Math.ceil(w)}px`;
          el.style.textAlign = 'right';
        }
      });
    });

    const timers = new Map();

    function rollItem(item, duration = 900) {
      if (timers.has(item.idx)) {
        clearInterval(timers.get(item.idx));
        timers.delete(item.idx);
      }
      const steps = item.steps;
      if (steps.length <= 1) return;
      let i = 0;
      const intervalMs = Math.max(40, Math.floor(duration / steps.length));
      item.els.forEach((el) => { el.textContent = steps[0]; });
      const id = setInterval(() => {
        i++;
        if (i >= steps.length - 1) {
          clearInterval(id);
          timers.delete(item.idx);
          item.els.forEach((el) => { el.textContent = item.target; });
          return;
        }
        item.els.forEach((el) => { el.textContent = steps[i]; });
      }, intervalMs);
      timers.set(item.idx, id);
    }

    function runRollWave() {
      rollTargets.forEach((item, order) => {
        setTimeout(() => rollItem(item, 900), order * 55);
      });
    }

    // Hover individual stat item for a crisp logical replay
    statGroups.forEach((group) => {
      group.querySelectorAll('.stat-item').forEach((rowEl, idx) => {
        const match = rollTargets.find((t) => t.idx === idx);
        if (!match) return;
        rowEl.addEventListener('mouseenter', () => rollItem(match, 700));
      });
    });

    // Trigger when scrolling into view
    if ('IntersectionObserver' in window) {
      let lastObsRun = 0;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const now = Date.now();
          if (entry.isIntersecting && now - lastObsRun > 1500) {
            lastObsRun = now;
            runRollWave();
          }
        });
      }, { threshold: 0.25 });
      obs.observe(statsBand);
    }

    // Initial wave + rhythmic repeat every 4s while visible
    runRollWave();
    setInterval(() => {
      if (!document.hidden) runRollWave();
    }, 4000);
  }

  // Initial render
  renderProjects('all');
})();
