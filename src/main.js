import './styles/main.css';
import { PROFILE, PRODUCTS, CASES, CONTACTS, isVideo } from './data/portfolio.js';
import { mountAvatarScene } from './components/avatar-scene.js';
import { attachLiquidMetal } from './lib/metal.js';
import { createContactCardController } from './components/contact-card.js';

const ICONS = {
  themeToggle: `<svg class="theme-glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <defs>
      <mask id="theme-eclipse-mask">
        <rect width="24" height="24" fill="white" />
        <circle class="eclipse-cut" cx="12" cy="12" r="5.2" fill="black" />
      </mask>
    </defs>
    <g class="eclipse-rays" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
      <line x1="12" y1="2.2" x2="12" y2="4.4" />
      <line x1="12" y1="19.6" x2="12" y2="21.8" />
      <line x1="2.2" y1="12" x2="4.4" y2="12" />
      <line x1="19.6" y1="12" x2="21.8" y2="12" />
      <line x1="5.1" y1="5.1" x2="6.6" y2="6.6" />
      <line x1="17.4" y1="17.4" x2="18.9" y2="18.9" />
      <line x1="18.9" y1="5.1" x2="17.4" y2="6.6" />
      <line x1="6.6" y1="17.4" x2="5.1" y2="18.9" />
    </g>
    <circle class="eclipse-core" cx="12" cy="12" r="5.5" fill="currentColor" mask="url(#theme-eclipse-mask)" />
    <path class="eclipse-spark" d="M18.2 4.6L18.7 6.1L20.2 6.6L18.7 7.1L18.2 8.6L17.7 7.1L16.2 6.6L17.7 6.1Z" fill="currentColor" />
  </svg>`,
  close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  mail: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  check: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,
  arrowUpRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  telegram: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`,
  github: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
  link: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  linkedin: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`,
  flip: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
  monogram: `<svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="16" stroke="currentColor" stroke-width="2"/><path d="M11 23V13L16 19.5L21 13V23" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.5 13V23M24.5 18L29 13M25.5 17L29.5 23" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  monogramLarge: `<svg width="112" height="112" viewBox="0 0 120 120" fill="none" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="currentColor" stroke-width="5.5"/><circle cx="60" cy="60" r="39" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 5" opacity="0.32"/><path d="M33 76V44L50 66L67 44V76" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M77 44V76M77 61L92 44M80.5 57L93 76" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  portrait: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`,
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getTheme() {
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

function setTheme(theme) {
  document.documentElement.classList.remove('dark', 'light');
  document.documentElement.classList.add(theme);
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('theme', theme);
  } catch (_) {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#111111' : '#FDFDFC');
  syncThemeButton();
}

function syncThemeButton() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = getTheme() === 'dark';
  btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  btn.setAttribute('title', isDark ? 'Light theme' : 'Dark theme');
}

function renderProductIcon(item) {
  if (item.icon && typeof item.icon === 'object') {
    return `
      <span class="size-10 shrink-0 overflow-hidden rounded-[9px]">
        <img class="theme-dark-only h-full w-full scale-[1.04] object-cover" src="${escapeHtml(item.icon.dark)}" alt="" loading="lazy" />
        <img class="theme-light-only h-full w-full scale-[1.04] object-cover" src="${escapeHtml(item.icon.light)}" alt="" loading="lazy" />
      </span>
    `;
  }
  if (item.icon && isVideo(item.icon)) {
    return `
      <span class="size-10 shrink-0 overflow-hidden rounded-[9px]">
        <video class="h-full w-full object-cover" src="${escapeHtml(item.icon)}" autoplay muted loop playsinline></video>
      </span>
    `;
  }
  if (item.icon) {
    return `
      <span class="size-10 shrink-0 overflow-hidden rounded-[9px]">
        <img class="h-full w-full scale-[1.04] object-cover" src="${escapeHtml(item.icon)}" alt="" loading="lazy" />
      </span>
    `;
  }
  return `<span class="flex size-10 shrink-0 items-center justify-center rounded-[9px] border border-primary-10 bg-primary-5 text-xs font-normal text-primary-60">${escapeHtml(item.badge || '•')}</span>`;
}

function renderProductsSection() {
  if (!PRODUCTS.length) return '';

  const items = PRODUCTS.map((item) => {
    const inner = `
      ${renderProductIcon(item)}
      <div class="min-w-0 flex-1 space-y-0.5">
        <span class="block truncate text-sm font-normal leading-[125%] text-primary-90">${escapeHtml(item.title)}</span>
        <p class="truncate text-[13px] leading-[125%] text-primary-40">
          ${escapeHtml(item.description)}
        </p>
      </div>
    `;

    const cls = 'solution-item flex items-center gap-3.5';
    if (item.url) {
      return `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${inner}</a>`;
    }
    return `<div class="${cls}">${inner}</div>`;
  }).join('');

  const colsClass = PRODUCTS.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return `
    <section aria-labelledby="products-heading" class="space-y-4">
      <h2 id="products-heading" class="text-xs font-normal leading-[140%] text-primary-40">
        Products
      </h2>
      <div class="grid grid-cols-1 gap-6 ${colsClass}">
        ${items}
      </div>
    </section>
  `;
}

function renderCaseMedia(item) {
  const aspectStyle = item.aspect ? `aspect-ratio: ${escapeHtml(item.aspect)};` : 'aspect-ratio: 16 / 10;';

  if (!item.media) {
    return `
      <div class="project-media relative flex w-full items-center justify-center" style="${aspectStyle}">
        <span class="text-xs font-normal text-primary-25">
          ${escapeHtml(item.placeholderLabel || 'Case')}
        </span>
      </div>
    `;
  }

  if (isVideo(item.media)) {
    return `
      <div class="project-media relative w-full" style="${aspectStyle}">
        <video src="${escapeHtml(item.media)}" autoplay muted loop playsinline></video>
      </div>
    `;
  }

  return `
    <div class="project-media relative w-full" style="${aspectStyle}">
      <img src="${escapeHtml(item.media)}" alt="${escapeHtml(item.caption)}" loading="lazy" />
    </div>
  `;
}

function renderCasesSection() {
  const cards = CASES.map((item) => {
    const inner = `
      ${renderCaseMedia(item)}
      <h3 class="text-sm font-normal leading-[145%] text-primary-90">
        ${escapeHtml(item.caption)}
      </h3>
    `;

    if (item.url) {
      return `
        <article>
          <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="feed-card block space-y-2.5">
            ${inner}
          </a>
        </article>
      `;
    }

    return `<article class="space-y-2.5">${inner}</article>`;
  }).join('');

  return `
    <section aria-label="Work" class="grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2">
      ${cards}
    </section>
  `;
}

function renderFooter() {
  const socialLinks = CONTACTS.links.map(
    (link) =>
      `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" class="footer-link text-xs leading-[140%]">${escapeHtml(link.label)}</a>`,
  ).join('');

  return `
    <footer class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-4">
      <span class="text-xs leading-[140%] text-primary-25">
        ${escapeHtml(PROFILE.name)}
      </span>
      <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" id="footer-copy-email" class="footer-link cursor-pointer bg-transparent p-0 text-xs leading-[140%]">
          Copy Email
        </button>
        ${socialLinks}
      </div>
    </footer>
  `;
}

function renderContactModal() {
  const linkRows = CONTACTS.links.map((link) => {
    const icon = ICONS[link.id] || ICONS.link;
    return `
      <a
        href="${escapeHtml(link.url)}"
        target="_blank"
        rel="noopener noreferrer"
        class="ticket-link-row"
      >
        <span class="ticket-link-icon">${icon}</span>
        <span class="min-w-0 flex-1">
          <span class="ticket-link-label">${escapeHtml(link.label)}</span>
          <span class="ticket-link-handle">${escapeHtml(link.handle)}</span>
        </span>
        <span class="ticket-link-arrow">${ICONS.arrowUpRight}</span>
      </a>
    `;
  }).join('');

  const telegramLink = CONTACTS.links.find((l) => l.id === 'telegram');

  return `
    <div id="contact-modal" class="modal-backdrop" data-open="false" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title" aria-hidden="true" inert>
      <div class="ticket-modal-shell">
        <div class="ticket-modal-bar">
          <span id="contact-modal-title" class="ticket-modal-kicker">${escapeHtml(CONTACTS.modalTitle)}</span>
          <button
            type="button"
            id="modal-close"
            class="ticket-close-btn"
            aria-label="Close contact card"
          >
            ${ICONS.close}
          </button>
        </div>

        <div id="contact-ticket-stage" class="ticket-stage" data-dragging="false">
          <div id="contact-ticket-card" class="ticket-card" data-side="front">
            <!-- Front face: Contact Pass -->
            <div id="contact-ticket-front" class="ticket-face ticket-front">
              <div class="ticket-holo" aria-hidden="true"></div>
              <div class="ticket-glare" aria-hidden="true"></div>
              <div class="ticket-edge-glint" aria-hidden="true"></div>

              <div class="ticket-body">
                <div class="ticket-header">
                  <div>
                    <span class="ticket-micro">PRODUCT DESIGNER</span>
                    <p class="ticket-name">${escapeHtml(PROFILE.name)}</p>
                  </div>
                  <div class="ticket-header-snap holo-portrait" aria-hidden="true">
                    <img
                      src="avatar/front-graded.png"
                      alt=""
                      class="holo-portrait-img"
                      draggable="false"
                    />
                  </div>
                </div>

                <div class="ticket-block">
                  <span class="ticket-micro">EMAIL</span>
                  <button
                    type="button"
                    id="modal-copy-email"
                    class="ticket-email-btn"
                  >
                    <span id="modal-email-icon" class="ticket-link-icon">${ICONS.mail}</span>
                    <span class="min-w-0 flex-1 truncate text-left">${escapeHtml(CONTACTS.email)}</span>
                    <span id="modal-email-label" class="ticket-copy-pill">Copy</span>
                  </button>
                </div>

                <div class="ticket-block">
                  <span class="ticket-micro">CHANNELS</span>
                  <div class="ticket-links">
                    ${linkRows}
                  </div>
                </div>
              </div>
            </div>

            <!-- Back face: Portrait -->
            <div id="contact-ticket-back" class="ticket-face ticket-back" aria-hidden="true" inert>
              <div class="ticket-holo" aria-hidden="true"></div>
              <div class="ticket-glare" aria-hidden="true"></div>
              <div class="ticket-edge-glint" aria-hidden="true"></div>

              <div class="ticket-back-body">
                <div class="ticket-back-photo holo-portrait">
                  <img
                    src="avatar/front-graded.png"
                    alt="${escapeHtml(PROFILE.name)}"
                    class="holo-portrait-img"
                    draggable="false"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="contact-card-live" class="sr-only" aria-live="polite"></div>
      </div>
    </div>
  `;
}

function renderApp() {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    <main class="mx-auto flex min-h-screen w-full max-w-[1360px] flex-col gap-10 px-5 py-6 lg:px-8 lg:py-8">
      <!-- Top profile header: mobile stacks Avatar → Bio → Experience → Contact; desktop aligns Contact to avatar bottom under Bio -->
      <header class="relative grid grid-cols-1 gap-5 md:grid-cols-[180px_minmax(0,1fr)_minmax(0,1fr)_40px] md:grid-rows-[auto_1fr] md:gap-x-6 md:gap-y-4 lg:grid-cols-[220px_minmax(0,1fr)_minmax(0,1fr)_40px] lg:gap-x-8">
        <div
          id="profile-photo-box"
          role="group"
          aria-label="Interactive 3D portrait of Makar Kabanov with orbiting MacBook Air"
          class="photo-frame relative h-[210px] w-[190px] md:col-start-1 md:row-span-2 lg:h-[240px] lg:w-[220px]"
        ></div>

        <div class="space-y-1.5 md:col-start-2 md:row-start-1">
          <p class="text-xs font-normal leading-[140%] text-primary-40">
            ${escapeHtml(PROFILE.name)}
          </p>
          <h1 class="text-sm font-normal leading-[150%] text-primary-90">
            ${escapeHtml(PROFILE.bio)}
          </h1>
        </div>

        <div class="space-y-1.5 md:col-start-3 md:row-span-2 md:row-start-1">
          <h2 class="text-xs font-normal leading-[140%] text-primary-40">
            ${escapeHtml(PROFILE.experienceLabel)}
          </h2>
          <p class="text-sm font-normal leading-[150%] text-primary-90">
            ${escapeHtml(PROFILE.experience)}
          </p>
        </div>

        <div class="md:col-start-2 md:row-start-2 md:self-end">
          <button
            type="button"
            id="contact-open"
            class="btn-metal inline-flex h-10 w-full cursor-pointer items-center justify-center px-5 text-sm font-normal md:w-auto md:min-w-[168px]"
          >
            <span>${escapeHtml(CONTACTS.buttonLabel)}</span>
          </button>
        </div>

        <button
          type="button"
          id="theme-toggle"
          class="icon-btn absolute right-0 top-0 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px]"
          aria-label="Toggle theme"
        >
          ${ICONS.themeToggle}
        </button>
      </header>

      <!-- Products in a single horizontal row -->
      ${renderProductsSection()}

      <!-- Cases feed (2-column grid, no heading) -->
      ${renderCasesSection()}

      <!-- Footer -->
      ${renderFooter()}
    </main>

    ${renderContactModal()}
  `;

  syncThemeButton();
  mountAvatarScene(document.getElementById('profile-photo-box'));
  attachLiquidMetal(document.getElementById('contact-open'), { radius: 10 });
  bindEvents();
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

function bindEvents() {
  const photoImg = document.getElementById('profile-photo-img');
  const photoFallback = document.getElementById('profile-photo-fallback');
  if (photoImg && photoFallback) {
    const showFallback = () => {
      photoImg.classList.add('hidden');
      photoFallback.classList.remove('hidden');
      photoFallback.classList.add('flex');
    };
    photoImg.addEventListener('error', showFallback);
    if (photoImg.complete && photoImg.naturalWidth === 0) {
      showFallback();
    }
  }

  const themeToggle = document.getElementById('theme-toggle');
  themeToggle?.addEventListener('click', () => {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });

  const modal = document.getElementById('contact-modal');
  const openBtn = document.getElementById('contact-open');
  const closeBtn = document.getElementById('modal-close');

  const contactCard = createContactCardController({
    stageEl: document.getElementById('contact-ticket-stage'),
    cardEl: document.getElementById('contact-ticket-card'),
    frontEl: document.getElementById('contact-ticket-front'),
    backEl: document.getElementById('contact-ticket-back'),
    liveEl: document.getElementById('contact-card-live'),
  });

  modal?.querySelectorAll('[data-action="flip-card"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      contactCard.flip(1);
    });
  });

  const modalShell = modal?.querySelector('.ticket-modal-shell');

  const syncFlyOrigin = () => {
    if (!modalShell || !openBtn) return;
    const btnRect = openBtn.getBoundingClientRect();
    const vpCenterX = window.innerWidth * 0.5;
    const vpCenterY = window.innerHeight * 0.5;
    const dx = btnRect.left + btnRect.width * 0.5 - vpCenterX;
    const dy = btnRect.top + btnRect.height * 0.5 - vpCenterY;
    modalShell.style.setProperty('--origin-x', `${dx.toFixed(1)}px`);
    modalShell.style.setProperty('--origin-y', `${dy.toFixed(1)}px`);
  };

  const setModalOpen = (open) => {
    if (!modal) return;
    syncFlyOrigin();
    modal.dataset.open = open ? 'true' : 'false';
    modal.setAttribute('aria-hidden', open ? 'false' : 'true');
    modal.inert = !open;
    document.body.dataset.modalOpen = open ? 'true' : 'false';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      contactCard.open();
      closeBtn?.focus();
    } else {
      contactCard.close();
      openBtn?.focus();
    }
  };

  openBtn?.addEventListener('click', () => setModalOpen(true));
  closeBtn?.addEventListener('click', () => setModalOpen(false));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) setModalOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.dataset.open === 'true') {
      setModalOpen(false);
      return;
    }

    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;

    if (e.code === 'KeyC' && modal?.dataset.open !== 'true') {
      e.preventDefault();
      setModalOpen(true);
    }
  });

  let modalCopyTimer;
  const modalCopyBtn = document.getElementById('modal-copy-email');
  const modalEmailIcon = document.getElementById('modal-email-icon');
  const modalEmailLabel = document.getElementById('modal-email-label');
  modalCopyBtn?.addEventListener('click', async () => {
    await copyText(CONTACTS.email);
    if (modalEmailIcon) modalEmailIcon.innerHTML = ICONS.check;
    if (modalEmailLabel) modalEmailLabel.textContent = 'Copied';
    clearTimeout(modalCopyTimer);
    modalCopyTimer = setTimeout(() => {
      if (modalEmailIcon) modalEmailIcon.innerHTML = ICONS.mail;
      if (modalEmailLabel) modalEmailLabel.textContent = 'Copy';
    }, 1800);
  });

  let footerCopyTimer;
  const footerCopyBtn = document.getElementById('footer-copy-email');
  footerCopyBtn?.addEventListener('click', async () => {
    await copyText(CONTACTS.email);
    footerCopyBtn.textContent = 'Copied';
    clearTimeout(footerCopyTimer);
    footerCopyTimer = setTimeout(() => {
      footerCopyBtn.textContent = 'Copy Email';
    }, 1800);
  });
}

renderApp();
