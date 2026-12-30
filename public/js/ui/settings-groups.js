/**
 * Settings layout: collapsible groups (rarely changed options) and category filter.
 * Display only: inputs keep their ids and are saved by config.js / scheduler.js as before.
 *
 * data-sum on a group's summary lists what to show while it is closed, comma separated:
 *   id        current value        id:Text   Text when the checkbox is on        idA+idB   "A – B"
 */
(function () {
  const KEY_OPEN = 'stractz_cfg_open';
  const KEY_CAT = 'stractz_cfg_cat';
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

  const valueOf = (id) => {
    const el = document.getElementById(id);
    if (!el) return '';
    return el.tagName === 'SELECT' ? (el.selectedOptions[0]?.textContent.trim() || '') : el.value;
  };

  function describe(spec) {
    return spec.split(',').filter(Boolean).map((part) => {
      if (part.includes(':')) {
        const [id, text] = part.split(':');
        return document.getElementById(id)?.checked ? text : '';
      }
      return part.split('+').map(valueOf).filter(Boolean).join(' – ');
    }).filter(Boolean).join(' · ');
  }

  function refreshGroupSummaries() {
    document.querySelectorAll('.cfg-group-sum').forEach((el) => { el.textContent = describe(el.dataset.sum); });
  }
  window.refreshGroupSummaries = refreshGroupSummaries;

  function showCategory(cat) {
    document.querySelectorAll('#cfgCats button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    const grid = document.querySelector('.content-grid');
    grid.querySelectorAll('.card[data-cat]').forEach((c) => { c.hidden = Boolean(cat) && c.dataset.cat !== cat; });
    // A column with nothing left to show must not keep half of the page empty.
    const columns = [...grid.children].filter((c) => c.querySelector(':scope > .card[data-cat]'));
    columns.forEach((c) => { c.hidden = !c.querySelector(':scope > .card[data-cat]:not([hidden])'); });
    grid.classList.toggle('one-column', columns.some((c) => c.hidden));
    // Leaflet measures its container once; tell it when the map is visible again.
    if (window.map) setTimeout(() => window.map.invalidateSize(), 50);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const open = new Set(read(KEY_OPEN, []));
    document.querySelectorAll('.cfg-group').forEach((g) => {
      g.open = open.has(g.dataset.group);
      g.addEventListener('toggle', () => {
        if (g.open) open.add(g.dataset.group); else open.delete(g.dataset.group);
        write(KEY_OPEN, [...open]);
        refreshGroupSummaries();
      });
    });

    const cats = document.getElementById('cfgCats');
    cats.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      write(KEY_CAT, button.dataset.cat);
      showCategory(button.dataset.cat);
    });
    const saved = read(KEY_CAT, '');
    showCategory([...cats.children].some((b) => b.dataset.cat === saved) ? saved : '');

    document.querySelector('.content-grid').addEventListener('change', refreshGroupSummaries);
    refreshGroupSummaries();
  });
})();
