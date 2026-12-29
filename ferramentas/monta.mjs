import { agrupa, circunstancia, simples } from './substancias.mjs';
/* Transforma as linhas das bases no pacote de dados que a app usa (dados.json).
   Todo o texto é escapado aqui (T), porque a app o põe diretamente no HTML.
   `linhas`: { fontes, genes, cond, snps, mec, assoc, pont, cor, viz, eix, mexe }, cada linha com os nomes dos campos da base e o `url` da página.
   `pesos`: { PGS000000: texto do ficheiro de pesos }. `antes`: o pacote anterior, para saber o par de letras das variantes com três ou mais.
   Numa condição só de informação, a Unidade traz os dois lados, "mais X / menos X", e o Efeito por cópia só conta pelo sinal.
   `variacao`: { código: [PMID, desvio-padrão da característica, 'sd' se os efeitos afinal estão em desvios-padrão] }, só vale enquanto o estudo da ficha for esse.
   `ligacao`: { PGS000000: por quanto se multiplica o desvio-padrão da soma }, medido em 503 europeus dos 1000 Genomes: variantes vizinhas herdam-se juntas, e somá-las como independentes exagerava a distância à média.
   `evidencia`: o que já se conferiu à mão sobre cada estudo, por PMID. */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
/* Este endereço é público: uma frase que fale do caso de uma pessoa não pode sair das bases. */
const PESSOAL = /página antiga|estudo antigo(?! de \d{4})|teu estudo|estudo que (?:tu )?fizeste|\bDavid\b|teu painel|tellmeGen|SelfDecode/i;
export const limpa = t => {
  t = t.replace('que é a unidade dos teus boletins', 'que é a unidade habitual nos boletins');
  if (!PESSOAL.test(t)) return t;
  return t
    .replace(/,? (?:e )?(?:a mesma )?que está na tua página antiga/g, '')
    .replace(/ \([^()]*\)/g, m => (PESSOAL.test(m) ? '' : m))
    .split(/(?<=[.!?])\s+/)
    .filter(f => !PESSOAL.test(f))
    .join(' ');
};
const VERBO = {
  Ativa: 'ativa',
  Trava: 'trava',
  Transforma: 'passa a',
  Transporta: 'transporta',
  Sobe: 'sobe',
  Desce: 'desce',
  'Altera a análise': 'altera a análise de',
};
const T = x => esc(limpa(String(x ?? '')).trim()),
  hexa = u =>
    (String(u)
      .replace(/-/g, '')
      .match(/[0-9a-f]{32}(?=[^0-9a-f]*$)/i) || [''])[0].toLowerCase(),
  lst = x => {
    if (Array.isArray(x)) return x.map(String);
    try {
      const a = JSON.parse(x);
      return Array.isArray(a) ? a.map(String) : [];
    } catch {
      return [];
    }
  },
  nr = x => (x === '' || x == null || !isFinite(x) ? null : +x);
// "0 | media | Título | Texto", "1 | sobe | …", "2+ | …": uma linha por soma. Devolve [[mínimo, vale para mais?, sentido, título, texto]]
const somas = s =>
  String(s ?? '')
    .split(/\n|<br\s*\/?>/)
    .map(l => l.split('|').map(x => x.trim()))
    .filter(l => /^\d+\+?$/.test(l[0]) && l[2])
    .map(l => [parseInt(l[0]), l[0].endsWith('+') ? 1 : 0, { desce: -1, sobe: 1 }[l[1].toLowerCase()] || 0, T(l[2]), T(l.slice(3).join('|'))])
    .sort((a, b) => a[0] - b[0]);
const LPG = /(rs\d+)[\t ,;|]+([ACGT])[\t ,;|]+([ACGT])[\t ,;|]+(-?\d*\.?\d+(?:[eE][-+]?\d+)?)[\t ,;|]+(\d*\.?\d+)/;
function lePgs(tx) {
  const L = [],
    vis = new Set();
  for (const l of String(tx).replace(/\\n/g, '\n').replace(/\\t/g, '\t').split(/\r?\n/)) {
    const m = l.match(LPG);
    if (m && +m[5] > 0 && +m[5] < 1 && m[2] != m[3] && !vis.has(m[1])) {
      vis.add(m[1]);
      L.push([m[1], m[2], m[3], +m[4], +m[5]]);
    }
  }
  return L;
}
/* Tipo de estudo, pessoas e se é um varrimento do genoma, para a força da evidência. */
const pessoasDe = t =>
  (String(t).match(/\d{1,3}(?:[ .,\u00a0]\d{3})+|\d+/g) || [])
    .map(n => +n.replace(/\D/g, ''))
    .filter(n => n > 99)
    .reduce((a, b) => a + b, 0);

/* O que mexe em cada gene e condição, em códigos curtos porque são milhares de linhas. A app tem as palavras. */
const TIPO = { Suplemento: 'S', Tópico: 'T', Terapia: 'R', Medicamento: 'M', Outra: 'O' },
  FASE = {
    Aprovado: 'A',
    'Fase III': '3',
    'Fase II': '2',
    'Fase I': '1',
    'Pré-clínico': 'P',
    'Só em células': 'C',
    'Ensaio sem fase': 'E',
    'Sem fase indicada': '',
  },
  RESULTADO = {
    Funcionou: 'sim',
    'Não funcionou': 'nao',
    'Em curso': 'curso',
    Parado: 'parou',
    'Sem resultado publicado': 'sem',
    'Aprovado noutra doença': 'outra',
    'Efeito confirmado (faz mal)': 'mal',
    'Resultado incerto': 'incerto',
    'Só associação observada': 'assoc',
  },
  SENTIDO = { Inibe: '-', Ativa: '+', 'Pode ajudar': 'a', 'Pode agravar': 'p', Outro: 'o', 'Não se sabe': '?' },
  GRAU = { Forte: 'F', Moderada: 'M', Fraca: 'f', 'Muito fraca': 'mf' };
/* nestas linhas "estudo antigo" fala da idade do estudo citado, e não do estudo de ninguém */
const TM = x => {
  const t = String(x ?? '').trim();
  return /\bDavid\b|tellmeGen|SelfDecode/i.test(t) ? '' : esc(t);
};

/* tabelas cujo ficheiro de pesos já vem com o sinal trocado */
const JA_INVERTIDAS = ['PGS002582'];

export function monta(d, { pesos = {}, antes = null, evidencia = {}, variacao = {}, ligacao = {} } = {}) {
  /* uma linha retirada na base é como se não existisse */
  d = Object.fromEntries(Object.entries(d).map(([k, l]) => [k, l.filter(x => x['Estado'] !== 'Retirado')]));
  const fo = {},
    ge = {},
    co = {},
    sn = {},
    NA = {},
    NC = {},
    NF = {},
    NFT = {},
    mk = [],
    fora = [];
  const NCO = [],
    NCF = {},
    NVZ = {},
    NEX = {},
    EMSD = {};
  for (const x of d.fontes)
    fo[hexa(x.url)] = {
      t: T(x['Estudo']),
      pm: /^\d{4,9}$/.test(String(x['PMID'] ?? '')) ? +x['PMID'] : 0,
      ano: nr(x['Ano']),
      N: T(x['Pessoas estudadas']),
      tipo: String(x['Tipo'] || ''),
    };
  const G = {},
    CE = {};
  for (const x of d.genes) {
    const n = T(x['Gene']);
    if (!n) continue;
    ge[hexa(x.url)] = n;
    G[n] = T(x['O que faz']);
    CE[n] = { Conhecido: 'C', Provável: 'P' }[x['Certeza do papel']] || 'S';
  }
  for (const x of d.cond) {
    const h = hexa(x.url),
      n = T(x['Condição']);
    if (!n || !h) continue;
    const cod = String(x['Código na app'] || '').trim(),
      c = /^[a-z][a-z0-9_-]{0,19}$/i.test(cod) && !NC[cod] && !(cod in Object.prototype) ? cod : 'n' + h,
      or = x['Tipo'] == 'Doença',
      k =
        { Unidades: 'abs', Percentagem: 'ln', 'Desvios-padrão': 'sd', 'Vezes o risco': 'or', 'Por cópias': 'cp', 'Só informação': 'inf' }[
          x['Escala do efeito']
        ] || (or ? 'or' : 'sd'),
      q = T(x['Quanto explicam os SNPs']),
      so = k == 'cp' ? somas(x['O que quer dizer cada soma']) : 0,
      m = q.match(/^((?:cerca de |menos de |até |mais de )?[\d.,]+(?: a [\d.,]+)?(?:%| vezes))\s*(.*)$/),
      f = fo[hexa(lst(x['Estudo principal'])[0] || '')],
      o = nr(x['Valor de 1 desvio-padrão']);
    co[h] = c;
    NC[c] = {
      n,
      cat: lst(x['Categoria']).map(T),
      g: T(x['Grupo']) || 'Outras',
      sx: { Homens: 'm', Mulheres: 'f' }[x['Sexo']],
      k,
      u: k == 'abs' ? T(x['Unidade']) : '',
      ps: k == 'sd' && o ? o : 0,
      pu: k == 'inf' ? '' : T(x['Unidade']),
      ...(k == 'inf' && String(x['Unidade'] || '').split(' / ').length == 2 ? { lb: x['Unidade'].split(' / ').map(T) } : {}),
      ex: m ? m[1] : 'Não indicado',
      exn: m ? m[2] : q,
      N: f?.N || '',
      mec: T(x['Como funciona']),
      aten: T(x['Atenção']),
      so,
      md: T(x['Medicamentos na Saúde']),
      mx: [],
      sy: [
        x['Peso da genética'] || '',
        x['Certeza da ciência'] || '',
        T(x['Análises na Saúde']),
        T(x['Doenças na Saúde']),
        lst(x['Hábitos na Saúde']).join(', '),
        x['Tema sensível'] == '__YES__' ? 1 : 0,
        T(x['O que fazer']),
      ],
    };
    if (!NC[c].cat.length) NC[c].cat = ['Sem categoria'];
    if (f?.pm) NFT[c] = [f.t, f.pm, f.ano];
    if (f?.pm && variacao[c]?.[0] === f.pm) {
      const [, dp, escala] = variacao[c];
      /* 'sd': a ficha diz uma unidade, mas os efeitos do estudo estão em desvios-padrão. Passam-se para lá, até a base ser corrigida. */
      if (escala === 'sd' && (NC[c].k !== 'sd' || dp > 1.5 || dp < 0.6)) {
        EMSD[c] = dp;
        Object.assign(NC[c], { u: '', pu: '', ps: 0 });
      } else if (escala !== 'sd') NC[c].dp = dp;
    }
    NA[c] = [];
    NF[c] = [];
  }
  const NGS = {},
    NX = [];
  for (const x of d.snps) {
    const id = String(x['SNP'] || '').trim();
    if (!/^(rs|i)\d+$/.test(id)) continue;
    sn[hexa(x.url)] = {
      id,
      al: String(x['Alelos'] || '')
        .toUpperCase()
        .split('/'),
    };
    NGS[id] = [
      lst(x['Genes'])
        .map(u => ge[hexa(u)])
        .filter(Boolean),
      T(x['Relação com cada gene']),
    ];
    if (/^(X|23):/.test(x['Posição (GRCh38)'] || '')) NX.push(id);
  }
  const val = (k, v) => (v == null ? null : k == 'ln' ? (v > -100 ? Math.log(1 + v / 100) : null) : k == 'or' ? (v > 0 ? Math.log(v) : null) : v);
  const PAR = {};
  for (const t of [antes?.A, antes?.FORA]) for (const c in t || {}) for (const r of t[c]) if (r[1] && r[2]) PAR[r[0]] ??= [r[1], r[2]];
  // o outro alelo do par: com dois alelos é o que sobra; com três ou mais vai ao par da cópia, que vem do estudo
  const par = (s, e) => {
    if (!s.al.includes(e)) return '';
    if (s.al.length == 2) return s.al.find(a => a != e) || '';
    const v = PAR[s.id];
    return v ? (v[0] == e ? v[1] : v[1] == e ? v[0] : '') : '';
  };
  for (const x of d.assoc) {
    const s = sn[hexa(lst(x['SNP'])[0] || '')],
      c = co[hexa(lst(x['Condição'])[0] || '')],
      nm = T(x['Associação']) || '(sem nome)';
    if (!s || !c) {
      fora.push([nm, 'falta o SNP ou a condição, ou um deles está retirado']);
      continue;
    }
    const e = String(x['Alelo do efeito'] || '')
        .trim()
        .toUpperCase(),
      o = par(s, e),
      b = val(NC[c].k, nr(x['Efeito por cópia'])),
      bm = val(NC[c].k, nr(x['Efeito em mulheres'])),
      f = nr(x['Frequência do alelo']);
    const inf = NC[c].k == 'inf';
    if (!inf) {
      if (!/^[ACGT]$/.test(e) || !/^[ACGT]$/.test(o || '')) {
        fora.push([nm, 'o alelo do efeito não está nos alelos do SNP']);
        continue;
      }
      if (b == null) {
        fora.push([nm, 'falta o efeito por cópia']);
        continue;
      }
      if (!(f > 0 && f < 1)) {
        fora.push([nm, 'falta a frequência do alelo, entre 0 e 1']);
        continue;
      }
    }
    const ft = fo[hexa(lst(x['Fonte'])[0] || '')],
      r = [s.id, e, o, f, b, NGS[s.id][0][0] || 'sem gene', bm, ft?.pm ? [ft.t, ft.pm] : null];
    if (inf) {
      /* Só para mostrar: a letra e para que lado puxa (1 mais, -1 menos, 0 não se sabe). O tamanho não vai, porque em cada estudo está numa escala diferente.
         Aqui a outra letra não faz falta, e uma terceira parte do nome da associação diz o que a variante mexe, quando muda de linha para linha. */
      const ok = /^[ACGT]$/.test(e) && s.al.includes(e),
        nota = T(String(x['Associação'] || '').split(' · ')[2]);
      NF[c].push([s.id, ok ? e : s.al[0] || '', ok ? o : s.al[1] || '', ok ? f : null, null, r[5], null, r[7], ok ? 0 : 1, ok && NC[c].lb && b ? Math.sign(b) : 0, ...(nota ? [nota] : [])]);
      continue;
    }
    if (x['Fora do padrão'] == '__YES__') {
      NF[c].push(r);
      continue;
    }
    const j = NA[c].findIndex(y => y[0] == s.id); // dois estudos para o mesmo par: só conta um, de preferência o estudo principal
    if (j < 0) NA[c].push(r);
    else if (NFT[c] && r[7]?.[1] == NFT[c][1] && NA[c][j][7]?.[1] != NFT[c][1]) NF[c].push(NA[c].splice(j, 1, r)[0]);
    else NF[c].push(r);
  }
  for (const c in EMSD) {
    NC[c].k = 'sd';
    NC[c].aten = NC[c].aten.replace(
      /O estudo dá o efeito em (?:mmol|g)\/L; .*?(?:boletins|= 100 mg\/dL\))\./,
      'O catálogo dá o efeito em unidades, mas as contas do próprio estudo mostram que está em desvios-padrão (DP), e é assim que aparece aqui.',
    );
    for (const r of [...NA[c], ...NF[c]]) for (const i of [4, 6]) if (r[i] != null) r[i] = +(r[i] / EMSD[c]).toPrecision(4);
  }
  if (!Object.values(NA).some(l => l.length)) throw new Error('As bases vieram sem associações que se possam usar.');
  // Pontuações poligénicas: os pesos de cada variante vêm do ficheiro junto à linha
  const NPG = {};
  for (const x of d.pont || []) {
    if (x['Mostrar na app'] == '__NO__') continue;
    const pg = String(x['Identificador PGS'] || '')
      .trim()
      .toUpperCase();
    if (!/^PGS\d{6}$/.test(pg)) continue;
    const cod = (String(x['Código na app'] || '')
      .trim()
      .match(/^[a-z][a-z0-9_-]{0,19}$/i) || [pg])[0];
    NPG[cod] = {
      n: T(x['Pontuação']),
      pgs: pg,
      tr: T(x['Medido em']),
      est: T(x['Estudo']),
      pm: /^\d{4,9}$/.test(String(x['PMID'] ?? '')) ? +x['PMID'] : 0,
      pes: T(x['Pessoas estudadas']),
      mec: T(x['Como funciona']),
      aten: T(x['Atenção']),
      sx: { Homens: 'm', Mulheres: 'f' }[x['Sexo']] || '',
      nv: nr(x['Variantes publicadas']) || 0,
      usa: nr(x['Variantes na app']) || 0,
      pw: nr(x['Peso na app']) || 0,
      ...(ligacao[pg] && { dr: ligacao[pg] }),
    };
    const L = lePgs(pesos[pg] || '');
    if (L.length < 50) throw new Error(`A pontuação ${pg} (${x['Pontuação']}) não tem uma tabela de pesos que se consiga ler.`);
    const sinal = (x['Pesos invertidos'] == '__YES__') != JA_INVERTIDAS.includes(pg) ? -1 : 1;
    NPG[cod].v = L.map(r => [r[0].slice(2), r[1], r[2], +(sinal * r[3]).toPrecision(6), r[4]].join(' ')).join(';');
  }
  for (const x of d.mec) {
    const n = T(x['Mecanismo']);
    if (!n) continue;
    const fs = lst(x['Fontes'])
        .map(u => fo[hexa(u)])
        .filter(Boolean),
      m = {
        n,
        d: T(x['Descrição']),
        fator: x['Tipo'] == 'Fator externo',
        via: lst(x['Via']).map(T),
        de: T(x['De']),
        para: T(x['Para']),
        ef: String(x['Efeito'] || ''),
        q: T(x['Quanto']),
        g: lst(x['Genes'])
          .map(u => ge[hexa(u)])
          .filter(Boolean),
        c: lst(x['Condições'])
          .map(u => co[hexa(u)])
          .filter(Boolean),
        pm: fs.map(f => f.pm).filter(Boolean),
        est: T(x['Estado']),
      };
    if (!m.via.length) m.via = ['Sem via'];
    mk.push(m);
    if (m.fator) for (const c of m.c) NC[c].mx.push([m.de || n, m.q || VERBO[m.ef] || 'mexe', m.d, m.pm[0] || 0]);
  }
  /* Extremos dos gráficos: as palavras das duas pontas de cada gráfico. */
  for (const x of d.eix || []) {
    const c = co[hexa(lst(x['Condição'])[0] || '')],
      nm = T(x['Extremos']) || '(sem nome)';
    const a = T(x['Extremo de baixo']),
      b = T(x['Extremo de cima']);
    if (!c) {
      fora.push([nm, 'falta a condição']);
      continue;
    }
    if (!a || !b) {
      fora.push([nm, 'faltam as palavras de uma das pontas']);
      continue;
    }
    NEX[c] = [a, b];
  }
  /* Vizinhos: variantes que o ficheiro em bruto não traz e que se leem por uma variante ao lado.
    Só entram pares com r2 de 0,8 para cima e com as duas letras da vizinha. */
  for (const x of d.viz || []) {
    const a = String(x['Variante'] || '').trim(),
      b = String(x['Vizinha'] || '').trim(),
      nm = T(x['Par']) || a + ' por ' + b;
    const r2 = nr(x['r2']),
      e = String(x['Alelo do efeito'] || '')
        .trim()
        .toUpperCase(),
      o = String(x['Outro alelo'] || '')
        .trim()
        .toUpperCase();
    if (!/^rs\d+$/.test(a) || !/^rs\d+$/.test(b) || a == b) {
      fora.push([nm, 'a variante ou a vizinha não é um rs']);
      continue;
    }
    if (!(r2 >= 0.8 && r2 <= 1)) {
      fora.push([nm, 'o r2 tem de estar entre 0,8 e 1']);
      continue;
    }
    if (!/^[ACGT]$/.test(e) || !/^[ACGT]$/.test(o) || e == o) {
      fora.push([nm, 'faltam as duas letras da vizinha']);
      continue;
    }
    NVZ[a] = [b, r2, e, o];
  }
  /* Correlações genéticas publicadas: o par vem das duas relações, o valor vem do texto "Valor publicado"
    (que pode ser um intervalo), e o estudo liga-se pelo PMID à base Fontes. */
  const PMT = {};
  for (const h in fo) if (fo[h].pm) PMT[fo[h].pm] = fo[h].t;
  for (const x of d.cor || []) {
    const a = co[hexa(lst(x['Condição A'])[0] || '')],
      b = co[hexa(lst(x['Condição B'])[0] || '')],
      nm = T(x['Correlação']) || '(sem nome)';
    if (x['Mostrar na app'] == '__NO__') continue;
    if (!a || !b || a == b) {
      fora.push([nm, 'falta uma das condições do par, ou é a mesma duas vezes']);
      continue;
    }
    const vn = nr(x['Valor (rg)']),
      vt = T(x['Valor publicado']) || (vn == null ? '' : String(vn).replace('.', ','));
    if (!vt || !/\d/.test(vt)) {
      fora.push([nm, 'falta o valor da correlação']);
      continue;
    }
    const pm = /^\d{4,9}$/.test(String(x['PMID'] ?? '')) ? +x['PMID'] : 0;
    if (!pm) {
      fora.push([nm, 'falta o PMID do estudo']);
      continue;
    }
    NCO.push([a, b, vt, pm]);
    NCF[pm] = [PMT[pm] || '', T(x['Nota'])];
  }
  /* S: [[substância, tipo]]. G: gene -> [[substância, fase, sentido, avisos, ChEMBL]], medicamentos com esse alvo e a fase mais alta em qualquer doença.
     B: gene -> [[substância, fase, avisos, ChEMBL]], substâncias que só se sabe que se ligam à proteína em laboratório. Vão à parte para nunca passarem por medicamentos feitos para o gene.
     C: condição -> [[substância, fase, resultado, sentido, avisos, grau, PMID ou ChEMBL, porquê, resumo, notas]]. Avisos: 1 segurança grave, 2 retirado do mercado, 3 os dois.
     Cada substância aparece uma vez em cada gaveta da app: os outros estudos dela vão nas notas do melhor. Uma mistura aparece em cada componente, com aviso.
     As ligações às listas de suplementos, tópicos e tratamentos de quem escreve as bases nunca se leem. */
  const MX = { S: [], G: {}, B: {}, C: {} },
    iS = {},
    PQ = [];
  /* o ChEMBL publica os nomes em maiúsculas; os códigos de laboratório ficam como estão */
  const nomeDe = x => {
    const n = String(x['Substância'] || '').trim();
    return /^[A-Z][A-Z ,'()-]{4,}$/.test(n) ? n[0] + n.slice(1).toLowerCase() : n;
  };
  const entrada = agrupa((d.mexe || []).map(x => ({ s: nomeDe(x), t: String(x['Tipo'] || ''), pm: /pubmed/.test(x['Link']) })).filter(x => x.s)),
    /* por linha: a chave da substância, e o nome que ela tinha na fonte com o que é preciso avisar */
    info = new Map();
  let nMexe = 0;
  const vistos = new Set(),
    porNome = Object.fromEntries(Object.entries(NC).map(([c, o]) => [o.n, c]));
  for (const x of d.mexe || []) {
    const bruto = nomeDe(x),
      nm = TM(bruto),
      tipo = TIPO[x['Tipo']] || 'O',
      /* há genes com duas linhas na base, e fichas repetidas que se juntaram: nesse caso vale o nome */
      c = co[hexa(lst(x['Condição'])[0] || '')] || porNome[TM(x['Nome da condição'])],
      g = ge[hexa(lst(x['Gene'])[0] || '')] || (Object.hasOwn(G, TM(x['Gene ou via'])) ? TM(x['Gene ou via']) : ''),
      fase = FASE[x['Fase']],
      res = RESULTADO[x['Resultado']],
      sent = SENTIDO[x['Sentido']],
      id = String(x['Link'] || '').match(
        /^https:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov\/(\d{4,9})|(?:platform\.opentargets\.org\/drug|www\.ebi\.ac\.uk\/chembl\/compound_report_card)\/(CHEMBL\d+))\/?$/,
      ),
      avisos = lst(x['Avisos']),
      av = (avisos.includes('Aviso de segurança grave') ? 1 : 0) + (avisos.includes('Retirado do mercado') ? 2 : 0);
    const falta = !nm
      ? 'falta a substância'
      : !c && !g
        ? 'falta o gene ou a condição, ou está retirado'
        : fase == null || !res || !sent
          ? 'a fase, o resultado ou o sentido não são dos conhecidos'
          : !id
            ? 'falta o link do estudo ou do registo'
            : '';
    if (falta) {
      fora.push([TM(x['Ligação']) || '(sem nome)', falta]);
      continue;
    }
    const ref = id[1] ? +id[1] : id[2],
      chave = [nm, tipo, g || '', c || '', ref].join('|');
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    nMexe++;
    const { de, junto } = entrada(bruto, String(x['Tipo'] || '')),
      indice = n => (iS[tipo + n] ??= MX.S.push([TM(n), tipo]) - 1),
      guarda = (T, k, r, e) => {
        info.set(r, { k: e.k, junto, nota: '' });
        (T[k] ??= []).push(r);
        return r;
      };
    if (g) {
      for (const e of de)
        guarda(x['Fonte'] === 'ChEMBL' ? MX.B : MX.G, g, x['Fonte'] === 'ChEMBL' ? [indice(e.n), fase, av, ref] : [indice(e.n), fase, sent, av, ref], e);
      continue;
    }
    const pq = lst(x['Porquê este grau']).map(p => {
      const t = TM(p);
      if (!PQ.includes(t)) PQ.push(t);
      return PQ.indexOf(t);
    });
    /* dos registos, a app só mostra a doença quando é parecida e a razão quando o ensaio parou: o resto era peso */
    const registo = !id[1],
      aprox = PQ.some((t, i) => pq.includes(i) && t.startsWith('Correspondência'));
    for (const e of de) {
      const r = guarda(
        MX.C,
        c,
        [
          indice(e.n),
          fase,
          res,
          sent,
          av,
          GRAU[x['Evidência']] || 'mf',
          ref,
          pq,
          registo && !aprox ? '' : TM(x['Resumo']),
          (registo && res !== 'parou') || /: undefined$/.test(x['Notas']) ? '' : TM(x['Notas']),
        ],
        e,
      );
      if (registo || simples(bruto) === simples(e.n)) continue;
      const outros = de.filter(o => o !== e).map(o => o.n);
      info.get(r).nota = [
        `No estudo: ${nm}.`,
        junto &&
          (outros.length
            ? `Estudado junto com ${TM(outros.join(', '))}: o resultado é do conjunto.`
            : 'Estudado junto com outra coisa: o resultado é do conjunto.'),
        tipo !== 'R' && tipo !== 'O' && circunstancia(bruto),
      ]
        .filter(Boolean)
        .join(' ');
    }
  }
  MX.PQ = PQ;
  const ORD = 'A321EPC',
    alta = f => (f ? ORD.indexOf(f) : 9),
    grau = r => 'F M f mf'.split(' ').indexOf(r[5]),
    deK = (L, mais = () => '') => Object.values(Object.groupBy(L, r => info.get(r).k + mais(r)));
  /* nos genes e nos registos fica a linha da fase mais alta. `av`: onde estão os avisos. */
  const junta = (L, av) =>
    deK(L).map(l => {
      l.sort((a, b) => alta(a[1]) - alta(b[1]));
      l[0][av] = l.reduce((a, r) => a | r[av], 0);
      return l[0];
    });
  for (const g in MX.G) MX.G[g] = junta(MX.G[g], 3);
  for (const g in MX.B) {
    /* se já se sabe o mecanismo, a medição de laboratório não acrescenta nada */
    const ja = new Set((MX.G[g] || []).map(r => info.get(r).k));
    MX.B[g] = junta(MX.B[g], 2).filter(r => !ja.has(info.get(r).k));
    if (!MX.B[g].length) delete MX.B[g];
  }
  /* as mesmas quatro gavetas da app */
  const gaveta = r => (r[2] == 'mal' || r[3] == 'p' ? 'mal' : r[2] == 'sim' ? 'sim' : r[2] == 'nao' || r[2] == 'parou' ? 'nao' : 'duvida'),
    RES = {
      sim: 'deu resultado',
      nao: 'não funcionou',
      curso: 'em curso',
      parou: 'ensaio parado',
      sem: 'sem resultado publicado',
      outra: 'aprovado noutra doença',
      mal: 'faz mal',
      incerto: 'resultado incerto',
      assoc: 'só associação observada',
    },
    FASES = { A: 'aprovado', 3: 'fase III', 2: 'fase II', 1: 'fase I', E: 'ensaio sem fase', P: 'pré-clínico', C: 'só em células' },
    GRAUS = { F: 'forte', M: 'moderada', f: 'fraca', mf: 'muito fraca' };
  for (const c in MX.C) {
    const E = MX.C[c].filter(r => typeof r[6] == 'number'),
      ordem = (a, b) => info.get(a).junto - info.get(b).junto || grau(a) - grau(b),
      cartoes = deK(E, r => '|' + gaveta(r)).map(l => l.sort(ordem)),
      por = Object.groupBy(
        cartoes.map(l => l[0]),
        r => info.get(r).k,
      ),
      soltos = junta(
        MX.C[c].filter(r => typeof r[6] != 'number'),
        4,
      ).filter(r => {
        /* quando há um estudo lido da mesma substância, o registo de ensaios vai dentro dele: [fase, resultado, avisos, ChEMBL] */
        const e = por[info.get(r).k]?.toSorted(ordem)[0];
        if (e) e[10] = [r[1], r[2], r[4], r[6]];
        return !e;
      });
    for (const [r, ...mais] of cartoes) {
      const n = info.get(r).nota,
        resumo = r[8];
      r[8] = [
        n && `<i>${n}</i>`,
        resumo,
        mais.length && `<b>Há mais ${mais.length == 1 ? '1 estudo' : mais.length + ' estudos'}, em “Mais sobre o estudo”.</b>`,
      ]
        .filter(Boolean)
        .join('<br>');
      const outros = mais.map(
        m =>
          `<b>${info.get(m).nota || MX.S[m[0]][0] + '.'}</b> ${m[8]}<br><small>${[FASES[m[1]], RES[m[2]]].filter(Boolean).join(', ')}. Evidência ${GRAUS[m[5]]}. <a href="https://pubmed.ncbi.nlm.nih.gov/${m[6]}/" target="_blank" rel="noopener">Ver estudo</a></small>`,
      );
      r[9] = [r[9], ...outros].filter(Boolean).join('<br><br>');
      r[4] = mais.reduce((a, m) => a | m[4], r[4]);
    }
    MX.C[c] = [...cartoes.map(l => l[0]), ...soltos];
  }
  /* só ficam as substâncias que alguma linha usa */
  const linhasMX = [MX.G, MX.B, MX.C].flatMap(o => Object.values(o).flat()),
    novo = new Map(),
    S0 = MX.S;
  MX.S = [];
  for (const r of linhasMX) {
    if (!novo.has(r[0])) novo.set(r[0], MX.S.push(S0[r[0]]) - 1);
    r[0] = novo.get(r[0]);
  }
  const EV = {};
  for (const f of Object.values(fo)) {
    if (!f.pm) continue;
    EV[f.pm] = evidencia[f.pm] || [f.tipo || 'Não registado', pessoasDe(f.N), f.tipo == 'GWAS' ? 1 : 0, f.N];
  }
  for (const k in NF) if (!NF[k].length) delete NF[k];
  const usados = new Set([...Object.values(NA), ...Object.values(NF)].flat().map(r => r[0]));
  const pares = o => Object.values(o).reduce((n, l) => n + l.length, 0);
  const pgsV = new Set(Object.values(NPG).flatMap(o => o.v.split(';').map(v => 'rs' + v.split(' ')[0])));
  const pacote = {
    formato: 1,
    contagens: {
      condicoes: Object.keys(NC).length,
      associacoes: d.assoc.length,
      snps: usados.size,
      snpsPontuacoes: pgsV.size,
      snpsTotal: new Set([...usados, ...pgsV]).size,
      genes: Object.keys(G).length,
      mecanismos: mk.length,
      estudos: new Set(Object.values(fo).map(f => f.pm || f.t)).size,
      pontuacoes: Object.keys(NPG).length,
      correlacoes: NCO.length,
      vizinhos: Object.keys(NVZ).length,
      ...(nMexe && { mexe: nMexe, mexeSubstancias: new Set(MX.S.map(s => s[0].toLowerCase())).size }),
    },
    C: NC,
    A: NA,
    FORA: NF,
    FT: NFT,
    GS: Object.fromEntries(Object.entries(NGS).filter(([k]) => usados.has(k))),
    GEN: G,
    CERT: CE,
    X: NX.filter(x => usados.has(x)),
    MK: mk,
    VIZ: Object.fromEntries(Object.entries(NVZ).filter(([k]) => usados.has(k))),
    EIXT: NEX,
    COR: NCO,
    CORF: NCF,
    EVF: EV,
    PGS: NPG,
    ...(nMexe && { MX }),
  };
  return { pacote, porCompletar: fora, ligacoes: pares(NA) + pares(NF) };
}

/* Um erro na leitura não pode apagar metade da app: compara-se com o pacote anterior antes de o trocar. */
export const recusa = (novo, antes) => {
  if (!antes) return '';
  const caiu = Object.keys(antes.contagens).filter(k => (novo.contagens[k] || 0) < antes.contagens[k] * 0.9);
  return caiu.length ? 'Desceu mais de 10%: ' + caiu.map(k => `${k} de ${antes.contagens[k]} para ${novo.contagens[k]}`).join(', ') : '';
};
