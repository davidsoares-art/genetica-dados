/* Faz variacao.json: quanto varia cada característica entre pessoas (1 desvio-padrão), na unidade em que a ficha dá os efeitos.
   A app precisa disso para dizer que parte das diferenças entre pessoas os SNPs lidos explicam.
   node ferramentas/variacao.mjs             só as condições que faltam ou que mudaram de estudo
   node ferramentas/variacao.mjs envbio a1c  estas, mesmo que já lá estejam

   Os estudos raramente publicam o desvio-padrão, mas ele sai dos números que publicam. Num varrimento de N pessoas,
   um SNP de frequência f e efeito b tem z = b·√(2f(1-f)(N+z²)) / dp. O GWAS Catalog dá o p (logo z) e o N, e sobra só dp.
   Faz-se a conta em cada SNP e fica a mediana. Nas fichas que já estão em desvios-padrão dá perto de 1, o que serve de prova. Um terceiro valor, 'sd', põe-se à mão quando a conta mostra que a unidade da ficha está errada e os efeitos estão em desvios-padrão. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const API = 'https://www.ebi.ac.uk/gwas/rest/api/v2/', SAIDA = new URL('variacao.json', import.meta.url);
const pede = async u => {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(API + u, { signal: AbortSignal.timeout(90_000) });
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
      throw new Error(String(r.status));
    } catch (e) {
      if (i === 4) throw new Error(`${u}: ${e.message}`);
      await new Promise(k => setTimeout(k, 2000 * i));
    }
  }
};
const mediana = v => [...v].sort((a, b) => a - b)[v.length >> 1];
/** z de um p bilateral, pela aproximação da cauda da curva normal: aguenta p muito pequenos. */
export const zDe = (mantissa, expoente) => {
  const l = -(Math.log(mantissa) + expoente * Math.LN10);
  let z = Math.sqrt(2 * l);
  for (let i = 0; i < 60; i++) z = Math.sqrt(Math.max(1, 2 * (l - Math.log(z) - Math.log(Math.sqrt(Math.PI / 2)))));
  return z;
};
export const pessoas = t => (String(t ?? '').match(/\d{1,3}(?:,\d{3})+|\d+/g) || []).map(x => +x.replace(/,/g, '')).filter(x => x > 99).reduce((a, b) => a + b, 0);
/** `L`: linhas da ficha; `assoc`: { acc, rs, b, m, e } do catálogo; `N(acc)`: pessoas. Devolve o desvio-padrão, ou null. */
export async function estima(L, assoc, N) {
  const por = {};
  for (const a of assoc) {
    const r = L.find(r => r[0] === a.rs);
    if (r && a.b > 0 && a.m > 0 && r[3] > 0) (por[a.acc] ??= []).push({ r, a, q: Math.abs(r[4]) / a.b });
  }
  /* o mesmo artigo tem muitas características: a certa é a que bate com os efeitos da ficha, a menos de uma mudança de unidade */
  let bons = [];
  for (const l of Object.values(por)) {
    const m = mediana(l.map(x => x.q)), ok = l.filter(x => Math.abs(x.q / m - 1) < 0.04);
    if (ok.length > bons.length) bons = ok;
  }
  bons = bons.filter(x => x.a.e < -5);
  if (bons.length < Math.min(2, L.length) || bons.length < L.length * 0.3) return null;
  const n = await N(bons[0].a.acc);
  if (!n) return null;
  return +mediana(bons.map(({ r, a }) => { const z = zDe(a.m, a.e); return Math.abs(r[4]) * Math.sqrt(2 * r[3] * (1 - r[3]) * (n + z * z)) / z })).toPrecision(3);
}

if (process.argv[1]?.endsWith('variacao.mjs')) {
  const { A, C, FT } = JSON.parse(readFileSync('dados.json', 'utf8')), V = existsSync(SAIDA) ? JSON.parse(readFileSync(SAIDA, 'utf8')) : {}, pedidas = process.argv.slice(2);
  const L = pedidas.length ? pedidas : Object.keys(C).filter(c => /^(abs|ln)$/.test(C[c].k) && FT[c] && V[c]?.[0] !== FT[c][1]);
  const N = async acc => pessoas((await pede('studies/' + acc))?.initial_sample_size);
  for (const c of L) {
    const pm = FT[c][1], fila = A[c].map(r => r[0]), assoc = [];
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (fila.length) {
        const rs = fila.shift(), j = await pede(`associations?pubmed_id=${pm}&rs_id=${rs}&size=200`).catch(e => console.warn(e.message));
        for (const a of j?._embedded?.associations || []) assoc.push({ acc: a.accession_id, rs, b: parseFloat(a.beta), m: a.pvalue_mantissa, e: a.pvalue_exponent });
      }
    }));
    const dp = await estima(A[c], assoc, N).catch(e => console.warn(e.message));
    console.log(c, C[c].n, dp ?? 'não deu');
    if (dp) V[c] = V[c]?.[0] === pm && V[c][2] ? [pm, dp, V[c][2]] : [pm, dp];
  }
  writeFileSync(SAIDA, '{\n' + Object.keys(V).sort().map(c => `${JSON.stringify(c)}: ${JSON.stringify(V[c])}`).join(',\n') + '\n}\n');
}
