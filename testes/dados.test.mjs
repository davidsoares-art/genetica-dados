import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { limpa, monta, recusa } from '../ferramentas/monta.mjs';
import { agrupa, circunstancia } from '../ferramentas/substancias.mjs';
import { estima, pessoas } from '../ferramentas/variacao.mjs';

const P = n => String(n).padStart(32, '0'), tsv = Array.from({ length: 60 }, (_, i) => `rs${i + 1}\tA\tG\t0.${10 + i}\t0.4`).join('\n');
const base = () => ({
  fontes: [{ Estudo: 'Silva 2020', PMID: 123456, Ano: 2020, Tipo: 'GWAS', 'Pessoas estudadas': '10 000 homens e 5.500 mulheres', url: P(1) }],
  genes: [{ Gene: 'ABC1', 'O que faz': 'Faz <b>isto</b>.', 'Certeza do papel': 'Conhecido', url: P(2) }],
  cond: [{ 'Condição': 'Ferro', Categoria: ['Sangue'], Tipo: 'Valor medido', 'Escala do efeito': 'Unidades', Unidade: 'mg', 'Código na app': 'ferro', 'Estudo principal': [P(1)], 'Como funciona': 'Uma frase. O teu estudo antigo dizia outra.', url: P(3) }],
  snps: [{ SNP: 'rs77', Genes: [P(2)], Alelos: 'A/G', url: P(4) }, { SNP: 'rs78', Genes: [P(2)], Alelos: 'C/T', url: P(5) }],
  assoc: [
    { 'Associação': 'a', SNP: [P(4)], 'Condição': [P(3)], 'Alelo do efeito': 'A', 'Efeito por cópia': 2, 'Frequência do alelo': 0.3, Fonte: [P(1)], url: P(6) },
    { 'Associação': 'b', SNP: [P(5)], 'Condição': [P(3)], 'Alelo do efeito': 'C', 'Efeito por cópia': 1, 'Frequência do alelo': 0.2, Fonte: [P(1)], Estado: 'Retirado', url: P(7) },
  ],
  mec: [], cor: [], viz: [], eix: [],
  pont: [{ 'Pontuação': 'Uma', 'Identificador PGS': 'PGS000001', 'Código na app': 'uma', 'Pesos invertidos': '__YES__', url: P(8) }],
});
const faz = d => monta(d, { pesos: { PGS000001: tsv } }).pacote;

test('monta: textos escapados, linhas retiradas fora, sinal dos pesos', () => {
  const p = faz(base());
  assert.equal(p.GEN.ABC1, 'Faz &#60;b&#62;isto&#60;/b&#62;.');
  assert.deepEqual(p.A.ferro.map(r => r[0]), ['rs77']);
  assert.equal(p.contagens.associacoes, 1);
  assert.equal(p.PGS.uma.v.split(';')[0], '1 A G -0.1 0.4');
  assert.deepEqual(p.EVF[123456].slice(0, 3), ['GWAS', 15500, 1]);
  assert.equal(p.C.ferro.mec, 'Uma frase.');
});
test('o que mexe: genes e condições à parte, sem as listas de quem escreve, e o que não se percebe fica de fora', () => {
  const l = o => ({ Alvo: 'Condição', 'Substância': 'Zinco', Tipo: 'Suplemento', Fase: 'Fase II', Resultado: 'Funcionou', Sentido: 'Pode ajudar', 'Evidência': 'Fraca', Avisos: [], 'Porquê este grau': ['Pequena amostra'], Resumo: 'Subiu <2>. Estudo antigo e pequeno.', Notas: '', Link: 'https://pubmed.ncbi.nlm.nih.gov/123456/', 'Condição': [P(3)], Suplemento: [P(99)], url: P(20), ...o });
  const g = { Alvo: 'Gene', 'Condição': [], 'Substância': 'Remedix', Tipo: 'Medicamento', Fase: 'Aprovado', Resultado: 'Aprovado noutra doença', Sentido: 'Inibe', Avisos: ['Retirado do mercado'], Link: 'https://platform.opentargets.org/drug/CHEMBL25' };
  const p = faz({ ...base(), mexe: [l(), l(), l({ ...g, Gene: [P(2)] }), l({ ...g, 'Substância': 'Outro', Gene: [P(98)], 'Gene ou via': 'ABC1' }), l({ Fase: 'Fase IX' }), l({ ...g, Fonte: 'ChEMBL', 'Substância': 'LEVODOPA', Sentido: 'Não se sabe', Link: 'https://www.ebi.ac.uk/chembl/compound_report_card/CHEMBL1009/', Gene: [P(2)] }), l({ ...g, Fonte: 'ChEMBL', 'Substância': 'REMEDIX', Sentido: 'Não se sabe', Link: 'https://www.ebi.ac.uk/chembl/compound_report_card/CHEMBL25/', Gene: [P(2)] }), l({ Link: 'javascript:1' }), l({ Estado: 'Retirado', Link: 'https://pubmed.ncbi.nlm.nih.gov/9999/' })] });
  assert.deepEqual(p.MX.C, { ferro: [[3, '2', 'sim', 'a', 0, 'f', 123456, [0], 'Subiu &#60;2&#62;. Estudo antigo e pequeno.', '']] });
  assert.deepEqual(p.MX.G, { ABC1: [[0, 'A', '-', 2, 'CHEMBL25'], [1, 'A', '-', 2, 'CHEMBL25']] });
  /* o que só se mediu em laboratório fica à parte, e só quando o mecanismo não é conhecido */
  assert.deepEqual(p.MX.B, { ABC1: [[2, 'A', 2, 'CHEMBL1009']] });
  assert.equal(p.MX.S[2][0], 'Levodopa');
  assert.equal(p.contagens.mexe, 4);
  assert.ok(!JSON.stringify(p.MX).includes(P(99)));
  assert.equal(faz(base()).MX, undefined);
});
test('a mesma substância não aparece duas vezes: sais juntos, e o registo dentro do estudo em português', () => {
  const pares = [['Spironolactone', 'Espironolactona'], ['Metformin hydrochloride', 'Metformina'], ['Ascorbic acid', 'Vitamina C'], ['Cyclosporine', 'Ciclosporina'], ['Biotin', 'Biotina (5 mg por dia)'], ['Fish oil', 'Ómega-3'], ['Acetylcysteine', 'N-acetilcisteína'], ['Chá verde', 'EGCG'], ['Cálcio', 'Cálcio na gravidez']],
    outros = [['Estradiol', 'Estriol'], ['Vitamin D', 'Vitamin E'], ['Vitamin C', 'Vitamin K'], ['Prednisone', 'Prednisolone'], ['Sodium chloride', 'Sodium fluoride']],
    e = agrupa([...pares, ...outros].flat().map(s => ({ s, t: 'Suplemento', pm: true }))), k = s => e(s, 'Suplemento').de.map(d => d.k).join();
  for (const [a, b] of pares) assert.equal(k(a), k(b), a);
  for (const [a, b] of outros) assert.notEqual(k(a), k(b), a);
  const l = (n, f, id, o) => ({ Alvo: 'Condição', 'Substância': n, Tipo: 'Medicamento', Fase: f, Resultado: 'Em curso', Sentido: 'Pode ajudar', 'Evidência': 'Fraca', Link: id, 'Condição': [P(3)], ...o }), ot = 'https://platform.opentargets.org/drug/CHEMBL';
  const p = faz({ ...base(), mexe: [l('Metformina', 'Ensaio sem fase', 'https://pubmed.ncbi.nlm.nih.gov/123456/'), l('Metformin', 'Fase II', ot + 1), l('Metformin hydrochloride', 'Fase III', ot + 2), l('Sitagliptin phosphate', 'Fase I', ot + 3, { Avisos: ['Aviso de segurança grave'] }), l('Sitagliptin', 'Fase II', ot + 4)] }).MX;
  assert.deepEqual(p.C.ferro.map(r => [p.S[r[0]][0], r[1], r[4], r[10]]), [['Metformina', 'E', 0, ['3', 'curso', 0, 'CHEMBL2']], ['Sitagliptin', '2', 1, undefined]]);
  assert.equal(p.S.length, 2);
});
test('uma mistura aparece em cada componente, com aviso, e vários estudos da mesma substância fazem um cartão', () => {
  const l = (n, pm, o) => ({ Alvo: 'Condição', 'Substância': n, Tipo: 'Suplemento', Fase: 'Ensaio sem fase', Resultado: 'Funcionou', Sentido: 'Pode ajudar', 'Evidência': 'Fraca', Resumo: 'Texto ' + pm + '.', Link: `https://pubmed.ncbi.nlm.nih.gov/${pm}/`, 'Condição': [P(3)], ...o });
  const p = faz({ ...base(), mexe: [l('Cálcio com vitamina D', 11111, { 'Evidência': 'Forte' }), l('Cálcio', 22222), l('Cálcio na gravidez <b>', 33333, { 'Evidência': 'Muito fraca' }), l('Calcium', 44444, { Resultado: 'Não funcionou' })] });
  const L = p.MX.C.ferro.map(r => [p.MX.S[r[0]][0], ...r]);
  assert.deepEqual(L.map(r => [r[0], r[3], r[7]]), [['Cálcio', 'sim', 22222], ['Vitamina D', 'sim', 11111], ['Cálcio', 'nao', 44444]]);
  assert.match(L[0][9], /^Texto 22222\.<br><b>Há mais 2 estudos/);
  assert.match(L[0][10], /Estudado junto com Vitamina D: o resultado é do conjunto.*Texto 11111/);
  assert.match(L[0][10], /gravidez &#60;b&#62;.*Vale para a gravidez/);
  assert.match(L[1][9], /Estudado junto com Cálcio/);
  assert.equal(p.contagens.mexe, 4);
});
test('a circunstância só se diz quando o nome não deixa dúvida', () => {
  const diz = { 'Cálcio na gravidez': /gravidez, e não/, 'Vitamina D (prevenção primária na gravidez e na infância)': /^Vale para a gravidez e para bebés ou crianças\.$/, 'Selénio (nível no sangue)': /nível no sangue/, 'Corticosteroides tópicos intranasais': /^Inalado/, 'BCG intravesical': /bexiga/, 'Ómega-3 alimentar': /alimentação/ };
  for (const n in diz) assert.match(circunstancia(n), diz[n], n);
  for (const n of ['Extrato de chá verde', 'Polifenóis de chá verde em cápsulas', 'Magnésio (suplemento alimentar)', 'Curcumina (oral e tópica)', 'Implante de lente intraocular', 'Testosterona (gel, penso, comprimidos ou injeção)', 'Progesterona micronizada (com estrogénio transdérmico)', 'Aplicação local de gelo', 'Fluticasona inalada e deglutida']) assert.equal(circunstancia(n), '', n);
});
test('desvio-padrão: sai dos valores de p e só vale para o estudo de onde veio', async () => {
  /* 10 000 pessoas, frequência 0,5, característica com desvio-padrão 4: um efeito de 0,4 dá z perto de 7,1 e p perto de 1e-12 */
  const L = [['rs1', 'A', 'G', 0.5, 0.4], ['rs2', 'A', 'G', 0.5, -0.4]], a = rs => ({ acc: 'x', rs, b: 0.4, m: 1.6, e: -12 });
  const dp = await estima(L, [a('rs1'), a('rs2'), { ...a('rs1'), acc: 'outra', b: 9 }], async () => 10_000);
  assert.ok(Math.abs(dp - 4) < 0.15, String(dp));
  assert.equal(await estima(L, [], async () => 10_000), null);
  assert.equal(pessoas('8,000 European ancestry men, 2,500 women'), 10_500);
  const m = v => monta(base(), { pesos: { PGS000001: tsv }, variacao: v }).pacote.C.ferro.dp;
  assert.equal(m({ ferro: [123456, 2.5] }), 2.5);
  assert.equal(m({ ferro: [999, 2.5] }), undefined);
  const p = monta(base(), { pesos: { PGS000001: tsv }, variacao: { ferro: [123456, 4, 'sd'] } }).pacote;
  assert.deepEqual([p.C.ferro.k, p.C.ferro.u, p.C.ferro.dp, p.A.ferro[0][4]], ['sd', '', undefined, 0.5]);
});
test('pontuação: leva a correção das variantes vizinhas só quando foi medida', () => {
  const dr = ligacao => monta(base(), { pesos: { PGS000001: tsv }, ligacao }).pacote.PGS.uma.dr;
  assert.equal(dr({ PGS000001: 2.5 }), 2.5);
  assert.equal(dr({}), undefined);
});
test('uma pontuação sem tabela de pesos trava a publicação', () => assert.throws(() => monta(base(), {}), /tabela de pesos/));
test('frases sobre o caso de uma pessoa não saem', () => {
  assert.equal(limpa('Conta pouco (vem do teu estudo antigo). O teu painel diz AA. Fica assim.'), 'Conta pouco. Fica assim.');
  assert.equal(limpa('As variantes do estudo antigo de 2012 ficaram.'), 'As variantes do estudo antigo de 2012 ficaram.');
});
test('uma descida grande não passa', () => {
  assert.match(recusa({ contagens: { genes: 80 } }, { contagens: { genes: 100 } }), /genes de 100 para 80/);
  assert.equal(recusa({ contagens: { genes: 95 } }, { contagens: { genes: 100 } }), '');
});
test('leitor: páginas, limite de linhas, listas longas e tentativas', async () => {
  const todas = Array.from({ length: 7 }, (_, i) => ({ object: 'page', id: P(100 + i), created_time: `2026-01-0${i + 1}T00:00:00.000Z`, properties: { Nome: { type: 'title', title: [{ plain_text: 'n' + i }] }, L: { id: 'a%3Ab', type: 'relation', relation: [{ id: P(1) }], has_more: i === 0 } } }));
  let falhas = 1;
  const s = createServer((q, r) => {
    let t = '';
    q.on('data', d => (t += d)).on('end', () => {
      const manda = (o, c = 200) => r.writeHead(c, { 'content-type': 'application/json' }).end(JSON.stringify(o));
      assert.equal(q.headers.authorization, 'Bearer x');
      if (falhas-- > 0) return manda({ code: 'rate_limited' }, 429);
      if (q.method === 'GET') return manda({ results: [1, 2, 3].map(n => ({ relation: { id: P(n) } })), has_more: false });
      const c = JSON.parse(t), l = todas.filter(p => !c.filter || p.created_time >= c.filter.created_time.on_or_after), i = +(c.start_cursor ?? 0), fim = i + 2;
      /* no máximo 4 linhas por consulta */
      const max = Math.min(l.length, 4), mais = fim < max;
      manda({ results: l.slice(i, Math.min(fim, max)), has_more: mais, next_cursor: mais ? String(fim) : null, ...(!mais && l.length > max && { request_status: { type: 'incomplete', incomplete_reason: 'query_result_limit_reached' } }) });
    });
  });
  await new Promise(k => s.listen(0, '127.0.0.1', k));
  process.env.NOTION_API = `http://127.0.0.1:${s.address().port}/`;
  const { leitor } = await import('../ferramentas/notion.mjs'), l = await leitor('x', { pausa: 1 }).base('b');
  s.close();
  assert.deepEqual(l.map(x => x.Nome), ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6']);
  assert.equal(l[0].L.length, 3);
});
test('o que está publicado: completo e sem nada de pessoal', async () => {
  const { readFileSync } = await import('node:fs'), { createHash } = await import('node:crypto');
  const t = readFileSync('dados.json', 'utf8'), i = JSON.parse(readFileSync('indice.json', 'utf8')), p = JSON.parse(t);
  assert.equal(createHash('sha256').update(t).digest('hex'), i.sha256);
  assert.equal(p.versao, i.versao);
  assert.doesNotMatch(t, /notion|página antiga|teu estudo|teu painel|tellmeGen|SelfDecode|\bDavid\b/i);
  assert.ok(Object.keys(p.C).length > 400);
});

test('só se leem as bases de conhecimento: as pessoais, que estão na mesma página, nunca', async () => {
  const { BASES } = await import('../ferramentas/notion.mjs');
  assert.deepEqual(Object.keys(BASES).sort(), ['assoc', 'cond', 'cor', 'eix', 'fontes', 'genes', 'mec', 'mexe', 'pont', 'snps', 'viz']);
  for (const id of Object.values(BASES)) assert.ok(!['444722ef7a188152bd84000b95f705da', '443722ef7a1881c29d7c000b0481073a'].includes(id.replace(/-/g, '')));
});
test('só informação: vai a letra e o sentido, nunca o tamanho, e o que não se sabe fica dito', () => {
  const d = base(), l = (n, s, o) => ({ 'Associação': n, SNP: [P(s)], 'Condição': [P(3)], Fonte: [P(1)], url: P(30 + s), ...o });
  d.cond.push({ ...d.cond[0], 'Condição': 'Outra', 'Código na app': 'outra', url: P(11) });
  Object.assign(d.cond[0], { 'Escala do efeito': 'Só informação', Unidade: 'mais ferro / menos ferro' });
  d.snps.push({ SNP: 'rs79', Genes: [P(2)], Alelos: 'A/C/T', url: P(9) }, { SNP: 'rs80', Genes: [P(2)], Alelos: 'A/C', url: P(10) });
  d.assoc = [{ ...d.assoc[0], 'Condição': [P(11)] }, l('rs77 · Ferro', 4, { 'Alelo do efeito': 'A', 'Efeito por cópia': -9.2 }), l('rs78 · Ferro', 5), l('rs79 · Ferro · na <urina>', 9, { 'Alelo do efeito': 'T', 'Efeito por cópia': 0.1 }), l('rs80 · Ferro', 10, { 'Alelo do efeito': 'G', 'Efeito por cópia': 1 })];
  const p = faz(d);
  assert.deepEqual(p.C.ferro.lb, ['mais ferro', 'menos ferro']);
  assert.deepEqual(p.FORA.ferro.map(r => [r[0], r[1], r[4], r[8], r[9], r[10]]), [['rs77', 'A', null, 0, -1, undefined], ['rs78', 'C', null, 1, 0, undefined], ['rs79', 'T', null, 0, 1, 'na &#60;urina&#62;'], ['rs80', 'A', null, 1, 0, undefined]]);
});
