/**
 * Felfel Dev Agency — Interactive Portfolio Controller
 * Edit the PROJECTS array below to showcase your own client work & designs.
 */

(function () {
  'use strict';

  const PROJECTS = [
    {
      id: 'kanz',
      index: '01',
      title: 'Kanz',
      category: 'mobile',
      categoryLabel: 'Mobile App · Gamified Loyalty',
      year: '2026',
      client: 'Felfel Studio',
      impact: 'Daily streaks, chests & QR coupons',
      image: './assets/loyalty-app.jpg?v=2',
      summary: 'Flutter gamified loyalty app featuring local drops, daily streaks, Bronze/Silver/Gold Kanz Chests, Tunisian challenges, mini-games, and instant QR coupons.',
      details: 'Built with modular Flutter architecture pairing an engaging Games hub (daily streaks, chest progression, Tunisian Challenges in Derja/FR/EN, and 8 playable arcade games) with a clean My Coupons wallet for cafés, restaurants, and bakeries.',
      stack: ['Flutter', 'Dart', 'Gamification', 'QR Coupons']
    },
    {
      id: 'copa',
      index: '02',
      title: 'COPA',
      category: 'mobile',
      categoryLabel: 'Mobile App · Football Game',
      year: '2026',
      client: 'Felfel Studio',
      impact: '6 leagues, 289 clubs & 1v1 duels',
      image: './assets/cinq-zero-tunisie.jpg?v=2',
      summary: '5-0 Tunisie : Édition Prestige — Flutter football draft and match-simulation game with 6 leagues, 289 clubs, FR/AR/EN support, season roulette, and 1v1 friend duels.',
      details: 'Pairs a dark tactical hub (Coupe COPA, room-code 1v1 duels, daily chests, and boutique) with an interactive 4-3-3 season roulette squad builder and live pitch simulation featuring possession, shots, and clickable match highlights.',
      stack: ['Flutter', 'Match Engine', '1v1 Duels', 'FR / AR / EN']
    },
    {
      id: '216-chess',
      index: '03',
      title: '216 Chess',
      category: 'mobile',
      categoryLabel: 'Mobile App · 3D Chess',
      year: '2026',
      client: 'Felfel Studio',
      impact: 'Live 0°–45° 3D board tilt control',
      image: './assets/chess-3d-app.jpg?v=2',
      summary: 'Flutter 3D chess app UI with a dark monochrome board, sculpted pieces, real-time 0°–45° board tilt slider, ELO opponents, and live match clocks.',
      details: 'Built for distraction-free focus with smooth perspective board tilt controls, crisp high-contrast black-and-white squares, mint-green active indicators, and quick-access bottom actions for chat, analysis, move log, and resign.',
      stack: ['Flutter', '3D UI', 'Perspective Tilt', 'ELO Matchmaking']
    },
    {
      id: 'casefile-noir',
      index: '04',
      title: 'CaseFile Noir',
      category: 'mobile',
      categoryLabel: 'Mobile App · Detective Game',
      year: '2026',
      client: 'Felfel Studio',
      impact: 'Interactive Tunisian noir mysteries',
      image: './assets/casefile-noir.jpg?v=2',
      summary: 'Noir detective mystery Flutter app featuring leather case dossiers set across Tunisia, independent TN/FR/EN language toggles, suspect interrogation files, and confidential evidence boards.',
      details: 'Pairs a dark investigator desk (Cases 001–005 spanning Sidi Bou Said, Carthage, and Sousse) with tactile paper character files, pinned Polaroid photos, live suspect ratings, USB CCTV clips, and chat-log evidence.',
      stack: ['Flutter', 'TN / FR / EN', 'Evidence UI', 'Story Flows']
    },
    {
      id: 'beans-tn',
      index: '05',
      title: 'Beans.tn',
      category: 'web',
      categoryLabel: 'Web App · Loyalty & Arcade',
      year: '2026',
      client: 'Beans.tn',
      impact: 'Multi-tenant café loyalty & arcade',
      image: './assets/beans-tn.jpg?v=3',
      summary: 'Gamified coffee shop loyalty, spatial radar & arcade web app with daily games, QR P2P Bean transfers, Apple Wallet passes, custom café URLs, and 100m proximity alerts.',
      details: 'Engineered with React, Vite, Tailwind CSS, Supabase, PostgreSQL, and PostGIS spatial indexing. Gives each partner café a branded URL (beans.tn/espressolab, beans.tn/benrahim, beans.tn/cosmitto), Owner Studio management, Apple Wallet passes, and background proximity tracking.',
      stack: ['React', 'Supabase', 'PostGIS', 'Tailwind CSS']
    },
    {
      id: 'wifi-cone-sim',
      index: '06',
      title: 'WiFi Cone Sim',
      category: 'web',
      categoryLabel: 'Web App · IoT & Radar Sim',
      year: '2026',
      client: 'Felfel Lab',
      impact: 'Radar coverage simulator & IoT solution',
      confidential: true,
      image: './assets/wifi-cone-sim.jpg',
      summary: 'Radar coverage simulator and IoT solution for visualizing Wi-Fi signal cones, attenuation, dead zones, and spatial coverage across real environments.',
      details: 'Combines an interactive web-based radar coverage simulation (couverture radar) with IoT sensing workflows to model directional signal cones, test node placement, and analyze coverage zones before and after deployment.',
      stack: ['IoT', 'Radar Coverage', '3D Simulation', 'Web App']
    },
    {
      id: 'felfel-brand',
      index: '07',
      title: 'Felfel Brand System',
      category: 'brand',
      categoryLabel: 'Brand & Identity',
      year: '2026',
      client: 'Felfel Dev Agency',
      impact: 'Full physical + digital identity suite',
      image: './assets/felfel-brand.jpg?v=2',
      summary: 'Our razor-sharp angular chili emblem translated seamlessly across hoodies, tees, kraft packaging, notebooks, and 3D web.',
      details: 'Rooted in the Tunisian word for pepper, the identity pairs a sharp boomerang-angled crimson chili (#F11B24) and sawtooth hooked green calyx (#1B9E54) against matte black and warm unbleached cotton.',
      stack: ['Logo Design', 'Packaging', 'Merch Kit', '3D Emblem']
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
          <div class="project-frame">
            <img src="${proj.image}" alt="${proj.title} showcase" />
            ${proj.confidential ? `<span class="confidential-badge" aria-label="Confidentiel"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg><span>Confidentiel</span></span>` : ''}
          </div>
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
    const confBadge = document.getElementById('modal-confidential-badge');
    if (confBadge) confBadge.style.display = proj.confidential ? 'inline-flex' : 'none';
    document.getElementById('modal-project-title').textContent = proj.title;
    document.getElementById('modal-project-desc').textContent = proj.details;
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
