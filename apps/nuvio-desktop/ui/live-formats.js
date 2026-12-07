'use strict';

const liveFormats = (() => {
  const defaultHeaders = { 'User-Agent': 'VLC/3.0.0 LibVLC/3.0.0' };
  function http(value, base) {
    if (!value) return '';
    try {
      const url = new URL(value, base || undefined);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }

  function attrs(line) {
    return Object.fromEntries(Array.from(line.matchAll(/([\w-]+)="([^"]*)"/g), m => [m[1].toLowerCase(), m[2]]));
  }

  function playlist(text, base) {
    const lines = text.trim().split(/\r?\n/).map(s => s.trim());
    if (lines.some(line => line.startsWith('#EXT-X-'))) {
      if (!base) throw Error('Para este manifesto HLS, informe a URL do stream.');
      return { channels: [{ name: new URL(base).pathname.split('/').pop() || 'Live stream', url: base, headers: defaultHeaders }] };
    }
    let meta = {}, name = '', headers = { ...defaultHeaders };
    const channels = [], seen = new Set();
    for (const line of lines) {
      if (line.startsWith('#EXTINF:')) {
        meta = attrs(line);
        name = line.replace(/"[^"]*"/g, '').split(',').slice(1).join(',').trim();
      } else if (/^#EXTVLCOPT:http-(user-agent|referrer)=/i.test(line)) {
        const eq = line.indexOf('=');
        headers[line.slice(0, eq).endsWith('referrer') ? 'Referer' : 'User-Agent'] = line.slice(eq + 1);
      } else if (line && !line.startsWith('#')) {
        const [address, options] = line.split('|');
        for (const [key, value] of new URLSearchParams(options)) {
          const canonical = ['User-Agent', 'Referer', 'Origin', 'Cookie'].find(h => h.toLowerCase() === key.toLowerCase());
          if (canonical && !/[\r\n]/.test(value)) headers[canonical] = value;
        }
        const candidate = /^https?:\/\//i.test(address) || lines[0]?.startsWith('#EXTM3U') || name;
        const url = candidate && http(address, base);
        if (url && !seen.has(url)) {
          channels.push({ url, name: name || meta['tvg-name'] || 'Live stream', group: meta['group-title'],
            logo: http(meta['tvg-logo'], base), epg: meta['tvg-id'], headers });
          seen.add(url);
        }
        meta = {}; name = ''; headers = { ...defaultHeaders };
      }
    }
    const head = attrs(lines[0] || '');
    return { channels, guide: http((head['url-tvg'] || head['x-tvg-url'] || '').split(',')[0], base) };
  }

  async function xtream(source, fetchDoc) {
    const address = http(source.url);
    if (!address) throw Error('Informe uma URL HTTP ou HTTPS para o servidor.');
    const server = new URL(address);
    server.search = ''; server.hash = '';
    server.pathname = server.pathname.replace(/\/player_api\.php\/?$/i, '').replace(/\/?$/, '/');
    const api = new URL('player_api.php', server);
    api.search = new URLSearchParams({ username: source.user, password: source.pass });
    async function request(action) {
      const endpoint = new URL(api);
      endpoint.searchParams.set('action', action);
      const data = JSON.parse((await fetchDoc(endpoint.href)).body);
      if (!Array.isArray(data)) throw Error('Resposta Xtream inválida. Confira as credenciais.');
      return data;
    }
    const [groups, streams] = await Promise.all([request('get_live_categories'), request('get_live_streams')]);
    const categories = new Map(groups.map(g => [String(g.category_id ?? g.id), g.category_name || g.name]));
    const channels = [], seen = new Set();
    for (const stream of streams) {
      const id = stream.stream_id ?? stream.id;
      if (id == null || !stream.name) continue;
      const path = [source.user, source.pass, String(id)].map(encodeURIComponent).join('/');
      const ext = String(stream.container_extension || 'ts').replace(/^\./, '');
      const url = http(stream.direct_source) || new URL('live/' + path + '.' + encodeURIComponent(ext), server).href;
      if (seen.has(url)) continue;
      seen.add(url);
      channels.push({ url, name: stream.name, group: categories.get(String(stream.category_id)),
        epg: stream.epg_channel_id || stream.tvg_id, logo: http(stream.stream_icon || stream.logo), headers: defaultHeaders });
    }
    const guide = new URL('xmltv.php', server);
    guide.search = api.search;
    return { channels, guide: guide.href };
  }

  function xmlTime(value) {
    const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?(?:\s*([+-])(\d\d)(\d\d))?$/.exec(value || '');
    if (!m) return NaN;
    const offset = ((+m[8] || 0) * 60 + (+m[9] || 0)) * (m[7] === '-' ? -1 : 1);
    return Date.UTC(+m[1], +m[2]-1, +m[3], +m[4], +m[5]-offset, +m[6] || 0);
  }
  function programmes(text) {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    if (doc.documentElement.localName !== 'tv') throw Error('Guia XMLTV inválido.');
    const schedules = Object.create(null), now = Date.now();
    for (const item of doc.querySelectorAll('programme')) {
      const start = xmlTime(item.getAttribute('start')), stop = xmlTime(item.getAttribute('stop'));
      if (stop > now && start < now + 86400000) {
        (schedules[item.getAttribute('channel')] ||= []).push({ start, stop, title: item.querySelector('title')?.textContent || '' });
      }
    }
    for (const channel of doc.querySelectorAll('channel')) {
      const entries = schedules[channel.id];
      if (entries) for (const label of channel.querySelectorAll('display-name')) schedules[label.textContent] ||= entries;
    }
    return schedules;
  }
  return { playlist, xtream, programmes, xmlTime };
})();
