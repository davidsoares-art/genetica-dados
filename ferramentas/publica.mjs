/* Faz dados.json e indice.json na raiz.
   node ferramentas/publica.mjs                lê as bases (precisa de NOTION_TOKEN)
   node ferramentas/publica.mjs linhas.json    usa linhas já lidas: { linhas, pesos } */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { monta, recusa } from './monta.mjs';
import { leBases } from './notion.mjs';

const le = f => JSON.parse(readFileSync(f, 'utf8'));
const { linhas, pesos } = process.argv[2] ? le(process.argv[2]) : await leBases(process.env.NOTION_TOKEN);
const antes = existsSync('dados.json') ? le('dados.json') : null;
const { pacote, porCompletar } = monta(linhas, { pesos, antes, evidencia: le(new URL('evidencia.json', import.meta.url)), variacao: le(new URL('variacao.json', import.meta.url)), ligacao: le(new URL('ligacao.json', import.meta.url)) });

const porque = recusa(pacote, antes);
if (porque && process.env.ACEITA_MENOS !== 'sim') throw new Error(porque);
const mudou = !antes || JSON.stringify({ ...antes, versao: '' }) !== JSON.stringify({ ...pacote, versao: '' });
if (mudou) {
  const versao = new Date().toISOString().slice(0, 19) + 'Z', texto = JSON.stringify({ versao, ...pacote });
  writeFileSync('dados.json', texto);
  writeFileSync('indice.json', JSON.stringify({ formato: 1, versao, sha256: createHash('sha256').update(texto).digest('hex'), contagens: pacote.contagens }, null, 1) + '\n');
}
console.log(mudou ? 'Dados novos.' : 'Nada mudou.', pacote.contagens);
console.log(`Linhas por completar: ${porCompletar.length}`);
