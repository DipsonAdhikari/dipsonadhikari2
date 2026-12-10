const root = document.documentElement;
const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navPanel = document.querySelector('.nav-panel');
const themeToggle = document.querySelector('.theme-toggle');
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const sections = [...document.querySelectorAll('main section[id]')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Theme toggle ---------- */
const applyTheme = (theme) => {
  root.setAttribute('data-theme', theme);
  themeToggle?.setAttribute(
    'aria-label',
    theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  );
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#070a09' : '#f5f7f6');
};

applyTheme(root.getAttribute('data-theme') || 'dark');

themeToggle?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem('theme', next);
  } catch (e) {
    /* storage unavailable — theme still applies for this visit */
  }
});

/* ---------- Mobile menu ---------- */
const setMenu = (open) => {
  navPanel?.classList.toggle('is-open', open);
  menuToggle?.setAttribute('aria-expanded', String(open));
  menuToggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};

menuToggle?.addEventListener('click', () => {
  setMenu(!navPanel.classList.contains('is-open'));
});

navPanel?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

document.addEventListener('click', (event) => {
  if (!navPanel?.classList.contains('is-open')) return;
  if (!event.target.closest('.navbar')) setMenu(false);
});

/* ---------- Header border on scroll ---------- */
const updateHeader = () => {
  siteHeader?.classList.toggle('is-scrolled', window.scrollY > 8);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ---------- Reveal on scroll ---------- */
const revealElements = [...document.querySelectorAll('.reveal')];

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
}

/* ---------- Active nav link ---------- */
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((section) => sectionObserver.observe(section));
}

/* ---------- Copy email ---------- */
document.querySelectorAll('[data-copy]').forEach((button) => {
  const feedback = button.parentElement.querySelector('.copy-feedback');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      if (feedback) feedback.textContent = 'Copied!';
    } catch (e) {
      if (feedback) feedback.textContent = 'Press Ctrl+C to copy';
    }
    setTimeout(() => {
      if (feedback) feedback.textContent = '';
    }, 2000);
  });
});

/* ---------- Footer year ---------- */
const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = new Date().getFullYear();
