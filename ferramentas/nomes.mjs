/* A mesma substância aparece com sais diferentes nos registos ("Metformin hydrochloride") e em português nos estudos ("Metformina").
   Estas duas funções servem só para comparar nomes dentro da mesma condição ou gene, nunca para os mostrar. */
const SAL =
  / (?:(?:mono|di|tri|hemi|sesqui|bi)?(?:hydro)?(?:chloride|bromide|iodide)|(?:di|mono)?sodium|(?:di|mono)?potassium|calcium|magnesium|(?:hemi|di|bi)?(?:maleate|tartrate|fumarate|sulfate|phosphate|citrate|succinate|mesylate|tosylate|besylate|acetate|malate|oxalate|lactate)|(?:mono|di|hemi|tri|sesqui)?hydrate|anhydrous|benzoate|pamoate|gluconate|nitrate|camsylate|esylate|edisylate|napadisilate|xinafoate|decanoate|palmitate|enanthate|propionate|dipropionate|furoate|valerate|meglumine|lysine|arginine|tromethamine|olamine|medoxomil|hyclate|stearate|ethylsuccinate|adipate|hippurate)\b/gi;
/** Sem o sal, quando sobra alguma coisa que não seja um mineral: "Zinc sulfate" e "Zinc acetate" ficam como estão. */
export const semSal = n => {
  const s = n.replace(SAL, '').trim();
  return s.length > 4 && !/^(zinc|iron|ferrous|ferric|sodium|potassium|calcium|magnesium|lithium|copper|cupric|ammonium|aluminum|silver|barium|strontium|manganese|chromium|hydrogen|nitrous|betaine|choline)$/i.test(s) ? s : n;
};
/** O nome reduzido ao que o português e o inglês têm em comum. */
export const raiz = n =>
  semSal(n)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.*?\)|&#\d+;.*/g, '')
    .trim()
    .replace(/^acido (.*?)o?$/, '$1 acid')
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/y/g, 'i')
    .replace(/ch|k/g, 'c')
    .replace(/^es(?=[pt])/, 's')
    .replace(/(.)\1/g, '$1')
    .replace(/[oae]?s?$/, '')
    .replace(/[^a-z0-9]/g, '');
