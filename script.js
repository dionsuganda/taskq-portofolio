(() => {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- Screenshot data (used by the lightbox) ---------- */
  const SHOTS = [
    ['01-board-overview', 'Kanban board', 'Priority stripes, category tags, due dates and avatars on every card.'],
    ['02-create-task', 'Create task', 'Labelled form with a tag-style assignee input.'],
    ['03-form-validation', 'Form validation', 'Inline, field-level error messages.'],
    ['04-edit-task', 'Edit task', 'Edit dialog with a confirmed delete action.'],
    ['05-drag-and-drop', 'Drag & drop', 'Move cards within and across columns (Angular CDK).'],
    ['06-move-by-status', 'Move by status', 'Keyboard and touch alternative to dragging.'],
    ['07-export-pdf', 'PDF export', 'Landscape A4 report with summary counts and page numbers.'],
    ['08-export-excel', 'Excel export', 'Styled workbook with dropdown validation and auto-filter.'],
    ['09-template-pdf', 'PDF template', 'Fillable AcroForm for bulk entry in any PDF reader.'],
    ['10-import-preview', 'Import preview', 'Review tasks and warnings, then append or replace.'],
    ['11-import-success', 'Import success', 'Toast confirmation after importing.'],
    ['12-mobile-board', 'Mobile board', 'One column at a time with a bottom tab bar.'],
    ['13-mobile-actions', 'Mobile actions', 'Import / Export collapsed into a dropdown menu.'],
    ['14-mobile-edit', 'Mobile edit', 'Forms open as bottom sheets with pinned actions.'],
    ['15-manage-statuses', 'Manage statuses', 'Add, rename, recolour, reorder or delete columns.'],
    ['16-custom-status-board', 'Custom status', 'A new "Blocked" column in use on the board.'],
    ['17-search-filters', 'Search & filters', 'Combined filters with live "X of Y" counts.'],
    ['18-mobile-filters', 'Mobile filters', 'Filter fields stacked in one column on a phone.'],
    ['19-filters-collapsed', 'Filters collapsed', 'Removable chips keep the active filters visible.'],
  ].map(([file, title, text]) => ({ src: `assets/screenshots/${file}.png`, file, title, text }));

  /* ---------- Tiny TypeScript highlighter ---------- */
  const KEYWORDS = new Set(
    'export const let type interface function return if else switch case default readonly private class new as typeof import from extends implements null true false this for of in keyof'.split(' '),
  );
  const PRIMITIVES = new Set(['string', 'number', 'boolean', 'unknown', 'void', 'never', 'any']);
  const TOKEN =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(@[A-Za-z_]\w*)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)/g;

  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const wrap = (cls, s) => `<span class="${cls}">${escapeHtml(s)}</span>`;

  function highlight(source) {
    let out = '';
    let last = 0;
    for (const m of source.matchAll(TOKEN)) {
      out += escapeHtml(source.slice(last, m.index));
      const [token, comment, str, deco, num, word] = m;
      if (comment) out += wrap('tk-com', token);
      else if (str) out += wrap('tk-str', token);
      else if (deco) out += wrap('tk-dec', token);
      else if (num) out += wrap('tk-num', token);
      else if (word) {
        const next = source.slice(m.index + token.length).match(/^\s*([(<])/);
        if (KEYWORDS.has(word)) out += wrap('tk-kw', token);
        else if (PRIMITIVES.has(word)) out += wrap('tk-prim', token);
        else if (/^[A-Z]/.test(word)) out += wrap('tk-typ', token);
        else if (next) out += wrap('tk-fn', token);
        else out += escapeHtml(token);
      }
      last = m.index + token.length;
    }
    return out + escapeHtml(source.slice(last));
  }

  document.querySelectorAll('pre code.ts').forEach((el) => {
    el.innerHTML = highlight(el.textContent);
  });

  /* ---------- Accessible tabs ---------- */
  const tabs = [...document.querySelectorAll('.code-tabs [role="tab"]')];

  function selectTab(tab, focus) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      selectTab(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Lightbox ---------- */
  const dialog = document.querySelector('.lightbox');
  const img = dialog.querySelector('.lightbox__img');
  const count = dialog.querySelector('.lightbox__count');
  const title = dialog.querySelector('.lightbox__title');
  const text = dialog.querySelector('.lightbox__text');
  let current = 0;

  function show(index) {
    current = (index + SHOTS.length) % SHOTS.length;
    const shot = SHOTS[current];
    img.src = shot.src;
    img.alt = `${shot.title}: ${shot.text}`;
    count.textContent = `${String(current + 1).padStart(2, '0')} / ${SHOTS.length}`;
    title.textContent = shot.title;
    text.textContent = shot.text;
  }

  document.querySelectorAll('[data-shot]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const index = SHOTS.findIndex((s) => s.file === trigger.dataset.shot);
      show(Math.max(index, 0));
      dialog.showModal();
    });
  });

  dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.lightbox__nav--next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Highlight the current section in the sub-navigation ---------- */
  const navLinks = [...document.querySelectorAll('.subnav a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function updateActive() {
    const y = window.scrollY + 120;
    let active = sections[0];
    for (const section of sections) {
      if (section.offsetTop <= y) active = section;
    }
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${active.id}`));
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();
