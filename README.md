# Dados da app Genética

O que os estudos publicados dizem sobre variantes genéticas, no formato que a app Genética lê. **Não há aqui dados de nenhuma pessoa**: nem genótipos, nem análises, nem ficheiros de testes.

- `dados.json`: o pacote. `indice.json`: a versão, o resumo SHA-256 e as contagens. A app compara a versão com a que tem e descarrega o pacote se houver um mais novo.
- `ferramentas/publica.mjs`: lê as bases onde os dados são escritos e faz os dois ficheiros. Só lê, nunca escreve nas bases.
- Todos os dias, o GitHub Actions volta a fazer o pacote e publica-o se algo mudou. Precisa do segredo `NOTION_TOKEN`, uma chave só de leitura. Se uma base vier vazia, se faltar uma tabela de pesos ou se alguma contagem descer mais de 10%, não publica nada.
- `ferramentas/substancias.mjs`: junta os muitos nomes da mesma substância (português e inglês, sais, doses, situações). Uma mistura aparece em cada componente, com aviso. Um repetido que ainda apareça resolve-se com uma linha na tabela `NOMES`.
- `ferramentas/evidencia.json`: tipo e tamanho de estudos conferidos à mão, por PMID.
- `ferramentas/ligacao.json`: por pontuação poligénica, a razão entre o desvio-padrão medido em 503 europeus dos 1000 Genomes (fase 3) e o que se obtém supondo que as variantes são independentes. Uma pontuação nova sem linha aqui aparece na app com o aviso de que a distância à média pode estar exagerada.
- `ferramentas/variacao.json`: quanto varia cada característica entre pessoas, estimado dos valores de p e do tamanho dos estudos com `ferramentas/variacao.mjs`, que explica a conta. Serve para dizer que parte das diferenças os SNPs explicam. Volta a correr-se à mão quando uma ficha muda de estudo.

Os textos são resumos feitos com ajuda de IA a partir dos estudos e não foram revistos por um profissional. São tendências estatísticas, não diagnósticos.

## Fontes
Estudos citados pelo PMID em cada ficha. Associações do [GWAS Catalog](https://www.ebi.ac.uk/gwas/), pesos das pontuações do [PGS Catalog](https://www.pgscatalog.org/) (EMBL-EBI, identificador em cada pontuação), frequências dos [1000 Genomes](https://www.internationalgenome.org/) e farmacogenética do [ClinPGx](https://www.clinpgx.org/). O que mexe em cada gene e condição (`MX`) vem de resumos da [PubMed](https://pubmed.ncbi.nlm.nih.gov/), pelo PMID, e do [Open Targets](https://platform.opentargets.org/) (CC0), que usa o [ChEMBL](https://www.ebi.ac.uk/chembl/) (EMBL-EBI, CC BY-SA 3.0; os identificadores ChEMBL estão em cada linha). Cada fonte mantém as suas condições de uso.
