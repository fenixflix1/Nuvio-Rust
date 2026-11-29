// Layout da tela de detalhes — paridade com o NuvioMobile
// (Ajustes → Layout → Tela de detalhes: ordem/visibilidade das seções e estilo
// dos episódios em cartões horizontais ou lista).

const DETAIL_SECTION_DEFS = [
  { id: 'actions', label: 'Ações', desc: 'Assistir, trailer, biblioteca e episódio aleatório.', fixed: true },
  { id: 'overview', label: 'Visão geral', desc: 'Sinopse, créditos e notas do cabeçalho.', fixed: true },
  { id: 'episodes', label: 'Episódios', desc: 'Temporadas, busca e grade de episódios.' },
  { id: 'production', label: 'Produção', desc: 'Estúdios e emissoras.' },
  { id: 'cast', label: 'Elenco', desc: 'Atores e personagens.' },
  { id: 'trailers', label: 'Trailers', desc: 'Trailers, teasers e extras.' },
  { id: 'details', label: 'Detalhes', desc: 'Status, duração, classificação, país e idioma.' },
  { id: 'collection', label: 'Coleção', desc: 'Outros filmes da mesma coleção do TMDB.' },
  { id: 'similar', label: 'Mais como este', desc: 'Recomendações do TMDB.' },
];

const DETAIL_SECTION_IDS = DETAIL_SECTION_DEFS.map((def) => def.id);

const DETAIL_ICON_UP = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 5l6 7h-4v7h-4v-7H6z"/></svg>';
const DETAIL_ICON_DOWN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 19l-6-7h4V5h4v7h4z"/></svg>';
const DETAIL_ICON_EYE = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M12 5c-5 0-9 4.5-10 7 1 2.5 5 7 10 7s9-4.5 10-7c-1-2.5-5-7-10-7m0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8m0-2a2 2 0 1 0 0-4 2 2 0 0 0 0 4"/></svg>';
const DETAIL_ICON_EYE_OFF = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M2 4.3 3.3 3 21 20.7 19.7 22l-2.6-2.6A11 11 0 0 1 12 20C7 20 3 15.5 2 13a12 12 0 0 1 4.2-5.1zM12 6c5 0 9 4.4 10 6.9a12 12 0 0 1-3 3.9L15.6 13a4 4 0 0 0-5.1-5.1L8.5 6.4A11 11 0 0 1 12 6"/></svg>';

function detailSectionDef(id) {
  return DETAIL_SECTION_DEFS.find((def) => def.id === id) || null;
}

function detailLayoutSettings() {
  const settings = appSettings || {};
  const rawOrder = Array.isArray(settings.detail_sections) ? settings.detail_sections : [];
  const order = rawOrder.filter((id) => DETAIL_SECTION_IDS.includes(id));
  // Seções novas (ou nunca configuradas) entram no fim, na ordem padrão.
  for (const id of DETAIL_SECTION_IDS) {
    if (!order.includes(id)) order.push(id);
  }
  const hidden = (Array.isArray(settings.detail_hidden_sections) ? settings.detail_hidden_sections : [])
    .filter((id) => DETAIL_SECTION_IDS.includes(id));
  const episodeStyle = settings.episode_card_style === 'list' ? 'list' : 'horizontal';
  return { order, hidden, episodeStyle };
}

function detailSectionEnabled(id) {
  const { hidden } = detailLayoutSettings();
  return !hidden.includes(id);
}

// Monta o corpo da tela de detalhes na ordem escolhida, pulando seções ocultas
// e vazias. `blocks` é um mapa id -> HTML.
function orderedDetailHtml(blocks) {
  const { order, hidden } = detailLayoutSettings();
  return order
    .filter((id) => !hidden.includes(id))
    .map((id) => blocks[id] || '')
    .join('');
}

function detailEpisodeStyle() {
  return detailLayoutSettings().episodeStyle;
}

function applyDetailEpisodeStyleToGrid(grid) {
  if (!grid) return;
  grid.classList.toggle('is-list', detailEpisodeStyle() === 'list');
}

function syncDetailEpisodeStyleButtons() {
  const isList = detailEpisodeStyle() === 'list';
  document.querySelectorAll('[data-episode-style]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.episodeStyle === (isList ? 'list' : 'horizontal'));
    btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
  });
  const quick = document.getElementById('btn-detail-ep-style');
  if (quick) quick.textContent = isList ? 'Lista' : 'Cards';
  document.querySelectorAll('.episodes-grid').forEach(applyDetailEpisodeStyleToGrid);
}

async function saveDetailLayoutPatch(patch) {
  if (typeof persistSettingsPatch !== 'function') return;
  try {
    await persistSettingsPatch(patch);
    const status = document.getElementById('detail-sections-status');
    if (status) status.textContent = 'Salvo.';
  } catch (error) {
    const status = document.getElementById('detail-sections-status');
    if (status) status.textContent = String(error);
  }
}

function moveDetailSection(id, direction) {
  const { order } = detailLayoutSettings();
  const index = order.indexOf(id);
  if (index < 0) return;
  const target = direction === 'up' ? index - 1 : index + 1;
  if (target < 0 || target >= order.length) return;
  if (detailSectionDef(order[target])?.fixed || detailSectionDef(id)?.fixed) return;
  const next = [...order];
  [next[index], next[target]] = [next[target], next[index]];
  saveDetailLayoutPatch({ detail_sections: next }).then(renderDetailLayoutSettings);
}

function toggleDetailSection(id) {
  const { hidden } = detailLayoutSettings();
  const next = hidden.includes(id) ? hidden.filter((item) => item !== id) : [...hidden, id];
  saveDetailLayoutPatch({ detail_hidden_sections: next }).then(renderDetailLayoutSettings);
}

function renderDetailLayoutSettings() {
  const list = document.getElementById('detail-sections-list');
  if (!list) return;
  const { order, hidden } = detailLayoutSettings();
  list.innerHTML = order.map((id, index) => {
    const def = detailSectionDef(id) || { label: id, desc: '' };
    const isHidden = hidden.includes(id);
    const canUp = !def.fixed && index > 0 && !detailSectionDef(order[index - 1])?.fixed;
    const canDown = !def.fixed && index < order.length - 1;
    return `
      <div class="nv-order-row${isHidden ? ' is-off' : ''}${def.fixed ? ' is-fixed' : ''}" data-detail-section="${id}">
        <span class="nv-order-index">${index + 1}</span>
        <span class="nv-copy">
          <span class="nv-title">${def.label}</span>
          <span class="nv-desc">${def.desc}${def.fixed ? ' <em>(fica no topo)</em>' : ''}</span>
        </span>
        <span class="nv-order-actions">
          ${def.fixed ? '' : `
            <button type="button" data-order-move="up" title="Subir" aria-label="Subir" ${canUp ? '' : 'disabled'}>${DETAIL_ICON_UP}</button>
            <button type="button" data-order-move="down" title="Descer" aria-label="Descer" ${canDown ? '' : 'disabled'}>${DETAIL_ICON_DOWN}</button>
          `}
          <button type="button" data-order-toggle class="nv-order-eye${isHidden ? '' : ' is-on'}" aria-pressed="${isHidden ? 'false' : 'true'}" title="${isHidden ? 'Mostrar seção' : 'Ocultar seção'}">${isHidden ? DETAIL_ICON_EYE_OFF : DETAIL_ICON_EYE}</button>
        </span>
      </div>
    `;
  }).join('');

  list.querySelectorAll('[data-detail-section]').forEach((row) => {
    const id = row.dataset.detailSection;
    row.querySelector('[data-order-move="up"]')?.addEventListener('click', () => moveDetailSection(id, 'up'));
    row.querySelector('[data-order-move="down"]')?.addEventListener('click', () => moveDetailSection(id, 'down'));
    row.querySelector('[data-order-toggle]')?.addEventListener('click', () => toggleDetailSection(id));
  });

  syncDetailEpisodeStyleButtons();
}

document.querySelectorAll('[data-episode-style]').forEach((btn) => {
  btn.addEventListener('click', () => {
    saveDetailLayoutPatch({ episode_card_style: btn.dataset.episodeStyle }).then(syncDetailEpisodeStyleButtons);
  });
});

document.getElementById('btn-detail-sections-reset')?.addEventListener('click', () => {
  saveDetailLayoutPatch({
    detail_sections: [...DETAIL_SECTION_IDS],
    detail_hidden_sections: [],
    episode_card_style: 'horizontal',
  }).then(() => {
    renderDetailLayoutSettings();
    const status = document.getElementById('detail-sections-status');
    if (status) status.textContent = 'Padrão restaurado.';
  });
});

// Alternância rápida dentro da própria tela de detalhes (como o toggle de
// temporadas): alterna Lista/Cards e já persiste a preferência.
document.addEventListener('click', (event) => {
  const btn = event.target.closest?.('#btn-detail-ep-style');
  if (!btn) return;
  const next = detailEpisodeStyle() === 'list' ? 'horizontal' : 'list';
  // Aplica na hora (a classe fica no container, que não é recriado ao trocar de temporada).
  appSettings = { ...(appSettings || {}), episode_card_style: next };
  applyDetailEpisodeStyleToGrid(document.getElementById('detail-episodes-grid'));
  btn.textContent = next === 'list' ? 'Lista' : 'Cards';
  saveDetailLayoutPatch({ episode_card_style: next }).then(syncDetailEpisodeStyleButtons);
});
