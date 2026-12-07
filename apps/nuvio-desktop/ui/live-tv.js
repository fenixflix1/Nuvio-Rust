'use strict';

(() => {
  const el = id => document.getElementById('live-' + id);
  const profile = () => JSON.stringify([authState?.user_id || 'guest', authState?.active_profile_index || 1]);
  const db = new Promise((resolve, reject) => {
    const request = indexedDB.open('nuvio-live-tv', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('catalogs');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  async function storage(key, value) {
    const database = await db;
    return new Promise((resolve, reject) => {
      const tx = database.transaction('catalogs', value ? 'readwrite' : 'readonly');
      const store = tx.objectStore('catalogs');
      const request = value ? store.put(value, key) : store.get(key);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  function parsePlaylist(text, base) {
    return new Promise((resolve, reject) => {
      const worker = new Worker('live-playlist-worker.js');
      worker.onmessage = ({ data }) => {
        worker.terminate();
        if (data.error) reject(Error(data.error));
        else resolve(data.result);
      };
      worker.onerror = () => { worker.terminate(); reject(Error('Falha ao ler a playlist.')); };
      worker.postMessage({ text, base });
    });
  }
  const fetchDoc = url => invoke('live_tv_document', { url });
  let catalog, owner, generation = 0, limit = 100;
  function sourceFields() {
    const type = el('type').value;
    el('local').hidden = type !== 'file';
    el('address').hidden = type === 'file';
    el('login').hidden = el('secret').hidden = type !== 'xtream';
  }
  function groups() {
    el('group').replaceChildren(new Option('Todos os grupos', ''));
    for (const group of [...new Set(catalog.channels.map(c => c.group).filter(Boolean))].sort()) {
      el('group').add(new Option(group, group));
    }
  }
  function render() {
    if (!catalog || owner !== profile()) return;
    const term = el('search').value.trim().toLowerCase(), group = el('group').value, filter = el('filter').value;
    const fav = new Set(catalog.favorites), recent = new Map(catalog.recent.map((url, n) => [url, n]));
    const channels = catalog.channels.filter(c => (!group || group === c.group) && c.name.toLowerCase().includes(term)
      && (filter !== 'favorites' || fav.has(c.url)) && (filter !== 'recent' || recent.has(c.url)));
    if (filter === 'recent') channels.sort((a,b) => recent.get(a.url) - recent.get(b.url));
    const view = document.createDocumentFragment(), now = Date.now();
    for (const c of channels.slice(0, limit)) {
      const row = document.createElement('div'), play = document.createElement('button'), star = document.createElement('button');
      row.className = 'live-row';
      if (c.logo) {
        const img = document.createElement('img');
        img.loading = 'lazy'; img.alt = ''; img.src = c.logo; row.append(img);
      }
      const entries = catalog.guide?.[c.epg] || catalog.guide?.[c.name];
      const programme = (Array.isArray(entries) ? entries : []).find(p => p.start <= now && now < p.stop);
      play.textContent = [c.name, c.group, programme?.title].filter(Boolean).join(' · ');
      play.onclick = async () => {
        if (owner !== profile()) return;
        catalog.recent = [c.url, ...catalog.recent.filter(url => url !== c.url)].slice(0, 100);
        save();
        const playbackOwner = owner;
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(c.url));
        const id = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
        if (playbackOwner === profile()) startInAppPlayback({ url: c.url, headers: c.headers, title: c.name, mediaType: 'channel', contentId: 'iptv:' + id, poster: c.logo });
      };
      star.textContent = fav.has(c.url) ? '★' : '☆';
      star.setAttribute('aria-label', 'Favorito: ' + c.name);
      star.setAttribute('aria-pressed', String(fav.has(c.url)));
      star.onclick = () => {
        catalog.favorites = fav.has(c.url) ? catalog.favorites.filter(url => url !== c.url) : [...catalog.favorites,c.url];
        save(); render();
      };
      row.append(play, star); view.append(row);
    }
    el('list').replaceChildren(view);
    el('more').hidden = channels.length <= limit;
  }
  function save() {
    storage(owner, catalog).catch(() => { el('status').textContent = 'Falha ao salvar o catálogo.'; });
  }
  window.openLiveTv = async () => {
    const key = profile(), run = ++generation;
    owner = key; catalog = null; limit = 100;
    el('form').reset(); el('search').value = ''; el('filter').value = 'all';
    el('list').replaceChildren(); el('group').replaceChildren(); el('more').hidden = true;
    sourceFields(); el('status').textContent = '';
    try {
      const saved = await storage(key);
      if (run !== generation || key !== profile()) return;
      catalog = saved || { channels: [], favorites: [], recent: [] };
      const source = catalog.source || {};
      for (const field of ['type','url','user','pass','guide']) el(field).value = source[field] || (field === 'type' ? 'url' : '');
      sourceFields(); groups(); render();
    } catch { el('status').textContent = 'Falha ao abrir o catálogo local.'; }
  };
  el('type').onchange = sourceFields;
  el('form').onsubmit = async event => {
    event.preventDefault();
    if (!catalog || owner !== profile()) return;
    const key = owner, run = ++generation;
    const source = Object.fromEntries(['type','url','user','pass','guide'].map(f => [f,el(f).value.trim()]));
    if (source.type !== 'xtream') source.user = source.pass = '';
    if (source.type === 'file') source.url = '';
    const active = () => key === profile() && generation === run;
    try {
      el('status').textContent = 'Carregando canais…';
      let result;
      if (source.type === 'file') {
        const file = el('file').files[0];
        if (!file && catalog.source?.type === 'file') result = { channels: catalog.channels, guide: catalog.guideUrl };
        else if (!file) throw Error('Selecione uma playlist.');
        else result = await parsePlaylist(await file.text());
      } else if (source.type === 'xtream') {
        if (!source.user || !source.pass) throw Error('Informe usuário e senha.');
        result = await liveFormats.xtream(source, fetchDoc);
      } else {
        const doc = await fetchDoc(source.url);
        result = await parsePlaylist(doc.body, doc.url);
      }
      if (!result.channels.length) throw Error('Nenhum canal reproduzível encontrado.');
      if (!active()) return;
      const guideUrl = source.guide || result.guide;
      const next = { ...catalog, source, channels: result.channels, guideUrl, guide: {} };
      await storage(key, next);
      if (!active()) return;
      catalog = next; groups(); render();
      el('status').textContent = result.channels.length + ' canais';
      if (guideUrl) {
        try {
          const guide = liveFormats.programmes((await fetchDoc(guideUrl)).body);
          if (active()) { catalog.guide = guide; save(); render(); }
        } catch { if (active()) el('status').textContent += ' · Guia indisponível'; }
      }
    } catch (error) {
      if (active()) el('status').textContent = error instanceof SyntaxError ? 'Resposta inválida do provedor.' : String(error.message || error);
    }
  };
  for (const field of ['group','filter','search']) el(field).oninput = () => { limit = 100; render(); };
  el('more').onclick = () => { limit += 100; render(); };
  setInterval(() => { if (activeTabName() === 'live') render(); }, 60000);
})();
