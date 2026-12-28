/* Lê as bases do Notion e devolve as linhas em texto simples. Só faz leituras. */
const API = process.env.NOTION_API || 'https://api.notion.com/v1/', VERSAO = '2026-03-11';
export const BASES = {
  fontes: '441722ef-7a18-81ea-850b-000b9d5e862d',
  genes: '441722ef-7a18-81f7-ba81-000b8c2dcd2e',
  cond: '441722ef-7a18-8177-bd07-000bf7d3ee2f',
  snps: '441722ef-7a18-817c-90a7-000b0972a5bb',
  mec: '441722ef-7a18-81f6-bf6b-000bf1bf2973',
  assoc: '441722ef-7a18-815a-8a7a-000b51dd2afa',
  pont: '443722ef-7a18-81ac-b964-000b7a2b6af5',
  cor: '443722ef-7a18-810a-a3f3-000b65336076',
  viz: '443722ef-7a18-8179-abfc-000b675e23b6',
  eix: '443722ef-7a18-8177-93e7-000b79c62d42',
  mexe: '444722ef-7a18-8184-848d-000b21716655',
};
const espera = ms => new Promise(r => setTimeout(r, ms));

export const leitor = (chave, { pausa = 350 } = {}) => {
  const pede = async (caminho, corpo) => {
    for (let n = 0; ; n++) {
      let r;
      try {
        r = await fetch(API + caminho, { method: corpo ? 'POST' : 'GET', headers: { Authorization: `Bearer ${chave}`, 'Notion-Version': VERSAO, ...(corpo && { 'Content-Type': 'application/json' }) }, ...(corpo && { body: JSON.stringify(corpo) }), signal: AbortSignal.timeout(60e3) });
      } catch (e) {
        if (n >= 5) throw e;
        await espera(pausa * 2 ** n);
        continue;
      }
      if (r.ok) { await espera(pausa); return r.json(); }
      if ((r.status !== 429 && r.status < 500) || n >= 5) throw new Error(`O Notion respondeu ${r.status} a ${caminho}: ${(await r.json().catch(() => ({}))).code ?? ''}`);
      await espera(+r.headers.get('retry-after') * 1000 || pausa * 2 ** (n + 1));
    }
  };
  /* numa página com muitas ligações, o resto da lista pede-se à parte */
  const relacao = async (pagina, p) => {
    let l = p.relation;
    if (p.has_more) {
      l = [];
      for (let c; ; ) {
        const r = await pede(`pages/${pagina}/properties/${encodeURIComponent(decodeURIComponent(p.id))}?page_size=100${c ? '&start_cursor=' + encodeURIComponent(c) : ''}`);
        l.push(...r.results.map(x => x.relation));
        if (!r.has_more) break;
        c = r.next_cursor;
      }
    }
    return l.map(x => x.id);
  };
  const texto = l => l.map(x => x.plain_text).join('');
  const valor = async (pagina, p) => {
    switch (p.type) {
      case 'title': case 'rich_text': return texto(p[p.type]);
      case 'number': return p.number ?? '';
      case 'select': case 'status': return p[p.type]?.name ?? '';
      case 'multi_select': return p.multi_select.map(x => x.name);
      case 'checkbox': return p.checkbox ? '__YES__' : '__NO__';
      case 'relation': return relacao(pagina, p);
      case 'files': return p.files.map(f => f[f.type]?.url).filter(Boolean);
      case 'url': return p.url ?? '';
      default: return '';
    }
  };
  /* Uma consulta dá no máximo 10 000 linhas. Quando chega ao limite, continua a partir da data da última. */
  const base = async id => {
    const vistas = new Map();
    for (let desde = null; ; ) {
      let cursor, ultima = null, cortada = false;
      do {
        const r = await pede(`data_sources/${id}/query`, { page_size: 100, sorts: [{ timestamp: 'created_time', direction: 'ascending' }], ...(desde && { filter: { timestamp: 'created_time', created_time: { on_or_after: desde } } }), ...(cursor && { start_cursor: cursor }) });
        for (const p of r.results) {
          if (p.object !== 'page' || p.in_trash || p.archived) continue;
          ultima = p.created_time;
          if (vistas.has(p.id)) continue;
          const o = { url: p.id };
          for (const k in p.properties) o[k] = await valor(p.id, p.properties[k]);
          vistas.set(p.id, o);
        }
        cursor = r.has_more ? r.next_cursor : null;
        cortada = r.request_status?.type === 'incomplete';
      } while (cursor);
      if (!cortada) return [...vistas.values()];
      if (!ultima || ultima === desde) throw new Error('Não consegui passar do limite de linhas da base ' + id);
      desde = ultima;
    }
  };
  return { base };
};

export const leBases = async chave => {
  if (!chave) throw new Error('Falta a chave de leitura (NOTION_TOKEN)');
  const { base } = leitor(chave), linhas = {}, pesos = {};
  for (const k in BASES) {
    linhas[k] = await base(BASES[k]);
    console.log(k, linhas[k].length);
    if (!linhas[k].length) throw new Error(`A base ${k} veio vazia. A chave tem acesso a ela?`);
  }
  for (const x of linhas.pont) {
    const u = x['Variantes (ficheiro)']?.[0];
    if (!u || x['Mostrar na app'] === '__NO__') continue;
    const r = await fetch(u, { signal: AbortSignal.timeout(60e3) });
    if (!r.ok) throw new Error(`Não consegui descarregar os pesos de ${x['Identificador PGS']}: ${r.status}`);
    pesos[String(x['Identificador PGS']).trim().toUpperCase()] = await r.text();
  }
  return { linhas, pesos };
};
