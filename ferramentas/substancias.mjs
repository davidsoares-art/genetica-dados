/* A mesma substância vem com muitos nomes: em inglês e em português, com o sal, a dose, a maneira de a dar ou a situação em que foi estudada, e em misturas.
   Aqui decide-se a que nome pertence cada linha. Uma mistura entra em cada componente. */
const simples = s =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Nome a mostrar, e as outras maneiras de o escrever. O que só muda na língua ou no sal junta-se sozinho, mais abaixo. */
const NOMES = [
  ['5-fluorouracilo', 'fluorouracil|5-fluorouracil'],
  ['Ablação endovenosa', 'ablacao termica endovenosa da veia safena|ablacao endovenosa com laser|ablacao endovenosa por radiofrequencia'],
  ['Açafrão', 'saffron|crocus sativus|acafrao-verdadeiro'],
  ['Acetil-L-carnitina', 'acetylcarnitine|levacecarnine|acetyl-l-carnitine|acetilcarnitina'],
  ['Ácido 5-aminolevulínico', 'aminolevulinic acid|acido aminolevulinico'],
  ['Ácido alfa-linolénico', 'alpha-linolenic acid'],
  [
    'Ácido alfa-lipoico',
    'lipoic acid|alpha-lipoic acid|.alpha.-lipoic acid|thioctic acid|acido alfa lipoico|acido lipoico|r-lipoic acid|lipoic acid, (r)-|lipoic acid, alpha|alpha lipoic acid',
  ],
  ['Ácido azelaico', 'azelaic acid'],
  ['Ácido clorogénico', 'chlorogenic acid|extrato de cafe verde'],
  ['Ácido elagico', 'ellagic acid'],
  ['Ácido gama-linolénico', 'gamolenic acid|gamma-linolenic acid|.gamma.-linolenic acid'],
  ['Ácido glicólico', 'glycolic acid|peeling de acido glicolico|peelings de acido glicolico'],
  ['Ácido hialurónico', 'hyaluronic acid|hyaluronate sodium|hyaluronan|hialuronato de sodio'],
  ['Ácido kójico', 'kojic acid'],
  ['Ácido salicílico', 'salicylic acid|peeling de acido salicilico'],
  ['Ácido tranexâmico', 'tranexamic acid'],
  ['Adenosina', 'adenosine'],
  ['Alantoína', 'allantoin'],
  ['Alcaçuz', 'licorice|glabridin|glabridina|liquiritin|glycyrrhiza glabra|extrato de alcacuz|gel de alcacuz (glycyrrhiza) topico|gel de alcacuz'],
  ['Álcool', 'bebidas alcoolicas'],
  ['Aleitamento materno', 'aleitamento materno exclusivo|amamentacao exclusiva'],
  ['Alho e alho negro', 'black garlic|aged garlic extract|extrato de alho envelhecido|garlic|alho|extrato de alho|allium sativum'],
  ['Aloe vera', 'aloe|aloe vera leaf|gel de aloe vera'],
  ['Alongamentos', 'exercicios de alongamento|exercicio de flexibilidade|treino de flexibilidade'],
  ['Anakinra', 'anacinra'],
  ['Anti-histamínicos', 'anti-histaminicos h1 de segunda geracao|anti-histaminicos intranasais'],
  ['Anti-inflamatórios não esteroides', 'anti-inflamatorios nao esteroides por via retal|anti-inflamatorios nao esteroides em colirio'],
  ['Antibióticos', 'antibioticos sistemicos|antibioticos locais'],
  ['Antocianinas', 'antocianidinas'],
  ['Aparelho de avanço mandibular', 'aparelho intraoral de avanco mandibular|aparelhos orais de avanco mandibular'],
  ['Apigenina', 'apigenin'],
  ['Arbutina', 'alpha-arbutin|alfa-arbutina|arbutin'],
  ['Arginina', 'arginine|l-arginina'],
  [
    'Aromaterapia',
    'aromaterapia por inalacao|aromaterapia com oleos essenciais|aromaterapia com oleo essencial de geranio|aromaterapia por inalacao com oleo essencial de geranio',
  ],
  ['Ashwagandha', 'withania somnifera|withania somnifera root'],
  ['Aspirina', 'aspirin|acido acetilsalicilico'],
  ['Astaxantina', 'astaxanthin'],
  ['Banhos com lixívia diluída', 'banhos de hipoclorito de sodio diluido'],
  ['Benzofenona-3 (oxibenzona)', 'oxybenzone|benzofenona-3|oxibenzona'],
  ['Beta-caroteno', 'beta-carotene|beta carotene|betacarotene|betacaroteno'],
  ['Betaína', 'betaine|trimethylglycine|trimetilglicina|betaine anhydrous'],
  ['Beterraba', 'beetroot|beetroot juice|sumo de beterraba'],
  ['Bicarbonato de sódio', 'sodium bicarbonate'],
  ['Bimequizumab', 'bimecizumab'],
  ['Biotina', 'biotin|vitamin b7|vitamina b7'],
  ['Bromelaína', 'bromelains|stem bromelain'],
  ['Brometo de aclidínio', 'aclidinium bromide|aclidinium'],
  ['Bupropiom', 'bupropion|bupropiona'],
  ['Cacau', 'cocoa|flavanois de cacau'],
  ['Café', 'coffee|cafe descafeinado|cafe filtrado|cafe com cafeina'],
  ['Cafeina', 'caffeine|caffeine citrate|citrato de cafeina|caffeine anhydrous'],
  [
    'Cálcio',
    'calcium|calcium carbonate|calcium citrate|calcium gluconate|suplementos de calcio|calcio alimentar|dieta rica em calcio (1500 mg por dia), de origem lactea ou nao',
  ],
  ['Calcipotriol', 'calcipotriene|vitamina d topica (analogos)'],
  ['Calcitonina', 'calcitonin|calcitonin salmon|calcitonina de salmao|salmon calcitonin'],
  ['Canabidiol', 'cannabidiol'],
  ['Canakinumab', 'canaquinumab'],
  ['Canela', 'cinnamon|extrato hidrossoluvel de canela'],
  ['Capsaicina', 'capsaicin'],
  ['Carnitina', 'carnitine|levocarnitine|levocarnitina|l-carnitine|l-carnitina'],
  ['Carnosina', 'carnosine'],
  [
    'Casca de pinheiro (picnogenol)',
    'pycnogenol|pine bark extract|extrato de casca de pinheiro|casca de pinheiro|picnogenol|extrato de casca de pinheiro-maritimo|maritime pine bark extract|pinus pinaster bark',
  ],
  [
    'Castanha-da-índia',
    'horse chestnut|extrato de semente de castanheiro-da-india|aesculus hippocastanum|horse chestnut seed extract|extrato de castanheiro-da-india|castanheiro-da-india|extrato de semente de castanha-da-india',
  ],
  [
    'Centella asiatica',
    'gotu kola|centelha asiatica|centella asiatica extract|asiaticoside|madecassoside|centella asiatica topica (gel, creme ou batom com asiaticosideo)',
  ],
  ['Ceramidas', 'ceramides|ceramide'],
  ['Cessação tabágica', 'deixar de fumar|programa de cessacao tabagica'],
  ['Cetamina', 'ketamine|cetamina racemica|cetamina (r,s)'],
  ['Chá', 'tea|cha preto|cha preto descafeinado'],
  ['Cicloserina', 'cycloserine|d-cicloserina'],
  ['Ciclosporina', 'cyclosporine|ciclosporina a|cyclosporin a|cyclosporine a'],
  ['Cirurgia da apneia do sono', 'cirurgia da apneia obstrutiva do sono|cirurgia para a apneia obstrutiva do sono'],
  ['Citicolina (CDP-colina)', 'citicoline|citicolina|cdp-choline|cdp-colina|citicoline sodium'],
  ['Citrato de potássio', 'potassium citrate'],
  ['Clorexidina', 'chlorhexidine|clorhexidina|colutorio com clorhexidina|colutorio com clorexidina|chlorhexidine gluconate'],
  ['Cobre', 'copper|cupric sulfate|copper sulfate|cupric chloride|copper bisglycinate|bisglicinato de cobre|copper gluconate'],
  ['Coenzima Q10', 'ubidecarenone|coenzyme q10|ubiquinone|ubiquinona|ubiquinol'],
  [
    'Colagénio hidrolisado',
    'hydrolyzed collagen|collagen peptides|peptidos de colagenio|collagen hydrolysate|colagenio|peptidos de colagenio de baixo peso molecular|peptidos de colagenio especificos',
  ],
  ['Colagénio tipo II não desnaturado', 'undenatured type ii collagen'],
  ['Colina', 'choline'],
  ['Condroitina', 'chondroitin sulfate|chondroitin sulfate sodium|chondroitin|sulfato de condroitina|chondroitin sulfates'],
  ['Contracetivos orais combinados', 'contracetivo oral combinado|contracetivos orais'],
  [
    'Corticosteroides',
    'corticoides|glucocorticoides|glucocorticoides orais|corticosteroide|corticosteroides sistemicos|corticosteroides sistemicos convencionais|corticosteroides intralesionais|injecao de corticosteroide|injecoes de corticosteroides|injecao intra-articular de corticosteroide|injecao local de corticosteroide|injecao intralesional de corticosteroide|injecoes intralesionais de corticosteroides|injecao epidural de corticosteroide|corticosteroides intranasais|corticosteroide intranasal|corticosteroide nasal|corticosteroides nasais|corticosteroides inalados',
  ],
  ['Creatina', 'creatine|creatine monohydrate|creatina mono-hidratada|mono-hidrato de creatina|creatina monohidratada|creatina monoidratada'],
  ['Crioterapia', 'criocirurgia|crioterapia com azoto liquido'],
  ['Crómio', 'chromium|chromium picolinate|picolinato de cromio|chromic chloride|cromio (picolinato, levedura de cromio, cloreto ou nicotinato de cromio)'],
  [
    'Curcumina',
    'curcumin|turmeric|curcuma|curcuma longa|curcumin phytosome|curcumina com piperina|acafrao-da-india|curcuma longa root|curcuminoides|curcumin phosphatidylcholine complex|curcumina e extrato de curcuma longa|curcuma e curcumina|curcumina (com piperina)|curcumina (curcuma longa, oral e topica)|curcuma (acafrao-da-india) e curcumina, oral ou topica',
  ],
  ['Depemokimab', 'depemocimab'],
  ['DHEA', 'prasterone|deidroepiandrosterona'],
  ['Di-hidromiricetina', 'dihydromyricetin|ampelopsin'],
  ['Dieta de baixo índice glicémico', 'dieta com baixo indice glicemico|dieta de baixa carga glicemica'],
  ['Dieta hipocalórica', 'restricao calorica|dieta hipocalorica para perda de peso'],
  ['Dieta hipoproteica', ''],
  ['Dieta mediterrânica', 'padrao alimentar mediterranico'],
  ['Dieta pobre em hidratos de carbono', 'dieta pobre em hidratos de carbono refinados'],
  ['Dieta pobre em sal', 'restricao alimentar de sodio|restricao de sodio na dieta'],
  ['Dietilpropiona (anfepramona)', 'diethylpropion|anfepramona'],
  ['Difenciprona', 'diphencyprone|imunoterapia de contacto'],
  ['Diosmina', 'diosmin|fracao flavonoica purificada micronizada|diosmina micronizada'],
  ['Ectoína', 'ectoine|ectoin|ectoina topica nasal'],
  ['Eflornitina', 'eflornithine|difluorometilornitina'],
  [
    'EGCG e chá verde',
    'epigallocatechin gallate|epigallocatechin-3-gallate|egcg|epigalocatequina galato|epigalocatequina-3-galato|galato de epigalocatequina|epigalocatechin gallate|extrato de cha verde (epigalocatequina-3-galato, egcg)|cha verde|extrato de cha verde|catequinas do cha verde|polifenois de cha verde|polifenois do cha verde|green tea|sinecatechins|cha verde descafeinado|green tea extract|extrato de cha verde enriquecido em teaflavinas',
  ],
  ['Eletroacupuntura', ''],
  ['Elixir bucal', ''],
  ['Epinefrina', 'epinephrine|adrenalina'],
  ['Equol', ''],
  ['Eritropoietina', 'erythropoietin|eritropoietina humana recombinante|eritropoietina recombinante|epoetin alfa'],
  ['Escopolamina', 'scopolamine'],
  ['Esketamina', 'esketamine|esquetamina'],
  ['Espirulina', 'spirulina|arthrospira platensis'],
  ['Esponja de gentamicina e colagénio', 'esponja de gentamicina e colagenio antes do encerramento primario'],
  [
    'Estimulação do gânglio esfenopalatino',
    'estimulacao do ganglio esfenopalatino com agulha de acupuntura|estimulacao do ganglio esfenopalatino com uma agulha de acupuntura',
  ],
  ['Estimulação do nervo occipital', ''],
  ['Estimulação do nervo vago', 'estimulacao eletrica do nervo vago|estimulacao nao invasiva do nervo vago'],
  [
    'Estimulação magnética transcraniana',
    'estimulacao magnetica transcraniana repetitiva|estimulacao magnetica transcraniana de baixa frequencia|rtms|estimulacao magnetica transcraniana repetitiva do precuneus',
  ],
  ['Estimulação transcraniana por corrente alternada', 'estimulacao transcraniana por corrente alterna'],
  [
    'Estimulação transcraniana por corrente contínua',
    'tdcs|estimulacao transcraniana por corrente continua temporoparietal|estimulacao transcraniana por corrente continua catodica|estimulacao transcraniana por corrente continua do cortex pre-frontal dorsolateral',
  ],
  [
    'Exercício aeróbio',
    'treino de endurance|exercicio aerobio de resistencia cardiorrespiratoria|exercicio aerobio de intensidade vigorosa|exercicio aerobio em terra|exercicio supervisionado em passadeira|treino em passadeira|caminhada ou corrida',
  ],
  ['Exercício aquático', 'exercicios aquaticos|exercicio em meio aquatico|treino aquatico|hidroterapia|exercicio de alongamento aquatico'],
  [
    'Exercício físico',
    'exercicio|exercicio fisico regular|atividade fisica|programas de exercicio|programas de exercicio fisico|terapia por exercicio|exercicio fisico terapeutico|programa estruturado de exercicio|exercicio estruturado supervisionado|atividade fisica regular|treino de exercicio|treino de exercicio supervisionado|programa de exercicio|exercicio supervisionado|exercicio terapeutico|exercicio terapeutico supervisionado|programa de treino de exercicio|exercicio estruturado|atividade fisica moderada a vigorosa',
  ],
  ['Exercícios respiratórios', 'respiracao diafragmatica|treino de respiracao diafragmatica|respiracao com labios semicerrados'],
  ['Fenilalanina', 'phenylalanine'],
  [
    'Ferro',
    'iron|ferrous sulfate|sulfato ferroso|ferrous fumarate|fumarato ferroso|ferrous gluconate|gluconato ferroso|ferrous bisglycinate|bisglicinato ferroso|bisglicinato de ferro|ferrous sulfate anhydrous|ferro (oral ou endovenoso)|ferro (oral ou intravenoso)|ferro (correcao da carencia, por via oral ou endovenosa)|ferro (oral ou endovenosa)|ferro oral (sulfato ferroso, 40 mg de ferro por dia)|ferro e ferritina elevados no sangue|carboximaltose ferrica|complexo de ferro-polimaltose|ascorbato ferroso|iron sucrose|ferric carboxymaltose|iron isomaltoside 1000|ferric maltol|iron dextran|ferumoxytol|ferro alimentar|ferrous sodium citrate|sodium ferrous citrate',
  ],
  ['Fibra alimentar', 'suplementos de fibra alimentar|suplemento de fibra de farelo de trigo|fibra|dieta rica em fibra'],
  [
    'Fitoterapia chinesa',
    'formulas de fitoterapia chinesa|fitoterapia da medicina tradicional chinesa|compostos de fitoterapia chinesa|ervas chinesas|decoccoes de ervas chinesas',
  ],
  ['Flavonoides de citrinos', 'citrus flavonoids|flavonoides citricos|hesperidin|hesperidina|naringenin|naringenina'],
  [
    'Folato (vitamina B9)',
    'folinic acid|acido folinico|leucovorin|leucovorina|levoleucovorin|folic acid|acido folico|folate|folato|vitamin b9|vitamina b9|levoleucovorin calcium|leucovorin calcium|metilfolato|levomefolate|levomefolate calcium',
  ],
  ['Fosfatidilserina', 'phosphatidylserine|phosphatidyl serine'],
  ['Fosfato', 'phosphate|suplementacao de fosfato'],
  ['Fototerapia com UVB de banda estreita', ''],
  ['GABA', 'gamma-aminobutyric acid|acido gama-aminobutirico|.gamma.-aminobutyric acid|aminobutyric acid'],
  ['Gengibre', 'ginger|zingiber officinale|suplementos com gengibre|ginger root'],
  ['Ginkgo biloba', 'ginkgo|folha de ginkgo|extrato de ginkgo biloba|extrato de folha de ginkgo|injecao de shuxuening'],
  ['Ginseng', 'ginseng, asian|panax ginseng|ginseng vermelho'],
  ['Glicina', 'glycine'],
  ['Glucosamina', 'glucosamine|glucosamine sulfate|sulfato de glucosamina|glucosamina sulfato'],
  ['Glutamina', 'glutamine|l-glutamina'],
  ['Glutatião', 'glutathione'],
  ['Grainha de uva', 'grape seed extract|grape seed|extrato de semente de vitis vinifera'],
  ['Guselkumab', 'guselcumab'],
  ['Hanslim', ''],
  ['Heparina de baixo peso molecular', 'low molecular weight heparin|low molecular-weight heparin'],
  ['Hialuronato de sódio intranasal', ''],
  ['Hidroxiureia', 'hydroxyurea'],
  ['Hipericão (erva de São João)', "st. john's wort|hipericao"],
  ['HMB', 'β-hidroxi-β-metilbutirato|suplemento nutricional com β-hidroxi-β-metilbutirato|suplemento nutricional oral com β-hidroxi-β-metilbutirato'],
  [
    'Hormona de crescimento',
    'somatropin|hormona de crescimento humana recombinante|hormona de crescimento recombinante humana|hormona de crescimento recombinante',
  ],
  ['Imiquimod', 'imiquimode'],
  ['Imunoglobulina', 'immune globulin|imunoglobulina endovenosa|human immunoglobulin g|imunoglobulina humana'],
  ['Inibidores da calcineurina', 'inibidores topicos da calcineurina'],
  ['Inibidores seletivos da recaptação da serotonina', 'isrs'],
  ['Inositol', 'myo-inositol|mio-inositol|myoinositol'],
  ['Insulina', 'insulin|insulina intranasal|insulin human|insulina humana'],
  ['Inulina', 'inulin|frutanos tipo inulina de raiz de chicoria'],
  ['Iodo', 'iodine|potassium iodide|iodeto de potassio'],
  ['Ioga', 'yoga|respiracao de ioga|ioga com exercicios respiratorios'],
  ['Isoflavonas de soja', 'soy isoflavones|isoflavonas|fitoestrogenios|produtos de soja|proteina de soja|formulas infantis a base de soja'],
  ['Jogos de vídeo ativos', ''],
  ['Kava', 'piper methysticum'],
  ['Lactobacillus acidophilus', 'lactobacillus acidophilus dds-1'],
  ['Lactobacillus reuteri', 'limosilactobacillus reuteri|limosilactobacillus reuteri dsm 17938|lactobacillus reuteri dsm 17938'],
  ['Lactobacillus rhamnosus GG', ''],
  ['Lactoferrina', 'lactoferrin|lactoferrin human|lactoferrin bovine|lactoferrina bovina|lactoferrin, bovine'],
  ['Laser de Alexandrite', 'laser de alexandrite q-switched|laser de alexandrite de picossegundos'],
  [
    'Laser de baixa intensidade (fotobiomodulação)',
    'laser de baixa intensidade|laser de baixa potencia|fotobiomodulacao|terapia com luz de baixa intensidade|terapia com laser ou led de baixa intensidade|laser de baixa intensidade e led',
  ],
  [
    'Laser de CO2',
    'laser de co2 fracionado|laser fracionado de co2|resurfacing com laser de co2|laser de co2 fracionado periorbitario|laser de dioxido de carbono|laser de dioxido de carbono fracionado',
  ],
  ['Laser de érbio', 'laser de erbio:yag|resurfacing com laser de erbio:yag|laser de erbio (er:yag)'],
  ['Laser de Nd:YAG', 'laser nd:yag'],
  ['Laser de picossegundos', ''],
  ['Laser ou luz excímer', 'laser ou luz excimer de 308 nm|fototerapia direcionada|fototerapia dirigida|laser excimer'],
  ['Laser Q-switched', 'laser de rubi q-switched'],
  ['Laticínios', 'produtos lacteos'],
  ['Lavanda', 'lavender oil|silexan|oleo essencial de lavanda|aromaterapia com lavanda'],
  ['Leite com lactose reduzida', 'leite com teor de lactose reduzido'],
  ['Licopeno', 'lycopene'],
  ['Linhaça', 'flaxseed'],
  ['Lisina', 'lysine|l-lysine|l-lisina'],
  ['Lítio', 'lithium|lithium carbonate|lithium citrate|carbonato de litio|lithium cation|lithium orotate|lithium ion'],
  ['LSD', 'lysergide|mm120|lysergic acid diethylamide|lsd em microdoses|lsd em dose baixa repetida|lsd em dose baixa'],
  ['Luteína', 'lutein'],
  ['Luteolina', 'luteolin'],
  ['Luz intensa pulsada', 'luz pulsada intensa'],
  [
    'Magnésio',
    'magnesium|magnesium malate|magnesium oxide|magnesium citrate|oxido de magnesio|citrato de magnesio|magnesium glycinate|magnesium gluconate|magnesium cation|magnesium ion|magnesium sulfate|magnesium chloride|magnesium lactate, l-',
  ],
  ['Manganês', 'manganese|manganese chloride|manganese sulfate'],
  ['Massagem', 'tecnicas de massagem'],
  ['MDMA', 'midomafetamine|psicoterapia assistida por mdma|terapia assistida por mdma'],
  ['Meclozina', 'meclizine|meclizina'],
  ['Medroxiprogesterona', 'medroxyprogesterone acetate|medroxyprogesterone|acetato de medroxiprogesterona'],
  ['Melatonina', 'melatonin|melatonina de libertacao prolongada'],
  ['Mesalazina', 'mesalamine|supositorios de mesalazina'],
  ['Metotrexato', 'methotrexate'],
  ['Metoxsaleno', 'methoxsalen|8-metoxipsoraleno'],
  ['Microagulhamento', 'microagulhamento do couro cabeludo'],
  [
    'Mindfulness',
    'meditacao de atencao plena|intervencoes baseadas em mindfulness|terapias baseadas em mindfulness|meditacao e intervencoes baseadas em mindfulness',
  ],
  ['Moxabustão', 'moxabustao com bolo de moxa'],
  ['MSM (metilsulfonilmetano)', 'dimethyl sulfone|methylsulfonylmethane|metilsulfonilmetano|msm'],
  ['Multivitamínicos', 'multivitaminico|multivitaminas|micronutrientes|multivitaminico com minerais|multivitaminico e minerais'],
  ['Musicoterapia', 'musica|audicao de musica|audicao de musica gravada|audicao de musica durante a angiografia cerebral'],
  ['N-acetilcisteína (NAC)', 'acetylcysteine|n-acetilcisteina|nac'],
  ['NADH', 'nicotinamida adenina dinucleotido'],
  ['Neurofeedback', 'neurofeedback por eeg ou ressonancia magnetica funcional'],
  ['Niacinamida', 'niacinamide|nicotinamide|nicotinamida|nicotinamida (vitamina b3, 500 mg duas vezes por dia)'],
  ['Nitroglicerina', 'nitroglycerin|trinitrato de glicerina|trinitrato de glicerilo|glyceryl trinitrate|nitratos topicos'],
  ['Nutracêuticos para o cabelo', 'nutraceuticos orais comerciais para o cabelo|nutraceuticos orais para o cabelo'],
  [
    'Ómega-3 (óleo de peixe)',
    'omega-3|omega 3|omega-3 fatty acids|omega-3 (epa e dha)|omega-3 (epa+dha)|acidos gordos omega-3|omega-3-acid ethyl esters|omega-3 acid ethyl esters|fish oil|oleo de peixe|icosapent ethyl|icosapento de etilo|icosapent|doconexent|omega-3 carboxylic acids|omega-3-carboxylic acids|eicosapentaenoic acid|docosahexaenoic acid|acido eicosapentaenoico|acido docosa-hexaenoico|omega-3 fatty acid|acidos gordos polinsaturados omega-3|acidos gordos omega-3 (epa e dha)|omega-3 e oleo de peixe|oleo de peixe (epa e dha)|omega-3 (acidos gordos n-3, oleo de peixe)|omega-3 (mistura de epa e dha)|omega-3 marinho (epa e dha)|omega-3 marinho (epa e dha, peixe na alimentacao)|omega-3 de cadeia longa (epa e dha)|omega-3 de cadeia longa (epa, dpa e dha)|omega-3 de cadeia longa, sobretudo dha|omega-3 dha|omega-3 de origem marinha (epa e dha) em suplemento|oleo de peixe ou peixe na alimentacao da gravida|omega-3 (epa e dha) durante a gravidez|icosapentato de etilo|oleo de peixe ou peixe',
  ],
  ['Onabotulinumtoxina', ''],
  ['Ondas de choque extracorporais', 'terapia por ondas de choque extracorporais'],
  ['Oxitocina', 'oxytocin'],
  ['Paracetamol', 'acetaminophen'],
  ['PEA (palmitoiletanolamida)', 'palmidrol|palmitoylethanolamide|palmitoiletanolamida'],
  ['Peeling de ácido tricloroacético', 'peeling com acido tricloroacetico|peeling quimico com acido tricloroacetico|acido tricloroacetico'],
  ['Penicilamina', 'penicillamine|d-penicilamina'],
  ['Perda de peso', 'reducao do peso corporal'],
  ['Pimecrolímus', ''],
  ['Plasma rico em plaquetas', 'plasma rico em plaquetas ou fibrina rica em plaquetas|produtos derivados de plaquetas'],
  ['Potássio', 'potassium|potassium gluconate|potassium acetate'],
  ['Povidona iodada', 'povidone-iodine|colutorio de povidona iodada'],
  ['Prebióticos', 'prebiotico|prebiotico galacto-oligossacarideo gos|prebiotico galacto-oligossacaridos|prebioticos adicionados a formula infantil'],
  ['Preenchimento com ácido hialurónico', 'preenchimento com acido hialuronico reticulado'],
  [
    'Pressão positiva contínua nas vias aéreas (CPAP)',
    'cpap|pressao positiva continua|pressao positiva continua das vias aereas|pressao positiva continua na via aerea|pressao positiva continua nas vias aereas|pressao positiva continua nas vias aereas na apneia do sono associada',
  ],
  [
    'Probióticos',
    'probiotico|probioticos multiestirpe|probioticos orais|mistura de probioticos|probiotics|suplementos de probioticos|probioticos dados a lactentes|iogurte com probioticos',
  ],
  ['Propionil-L-carnitina', 'levocarnitine propionate'],
  ['Própolis', 'propolis wax'],
  ['Proteína do soro do leite (whey)', 'proteina de soro de leite|proteina do soro do leite|whey protein|whey'],
  [
    'Protetor solar',
    'protecao solar|sunscreen|fotoprotecao|protetores solares|protetor solar de largo espetro|uso diario de protetor solar|protetores solares com filtros que absorvem uvb',
  ],
  ['Psílio', 'psyllium|psyllium husk|plantago ovata|fibra de psilio|psilium|ispaghula|ispaghula husk|casca de psilio'],
  ['Psilocibina', 'psilocybin|psilocybine|terapia assistida por psilocibina|psilocibina com psicoterapia|psilocibina em dose baixa'],
  ['PUVA (psoraleno com UVA)', 'fototerapia puva|psoraleno com radiacao ultravioleta a|puva'],
  ['Quercetina', 'quercetin'],
  ['Reabilitação cardíaca', 'reabilitacao cardiaca com exercicio|reabilitacao cardiaca baseada em exercicio|telerreabilitacao cardiaca'],
  ['Reabilitação respiratória', 'reabilitacao pulmonar domiciliaria|reabilitacao respiratoria com exercicio|reabilitacao respiratoria baseada em exercicio'],
  ['Relaxamento', 'terapia de relaxamento|tecnicas de relaxamento|gestao do stress e tecnicas de relaxamento'],
  ['Resveratrol', ''],
  ['Ribósido de nicotinamida', 'nicotinamide riboside'],
  ['Rifampicina', 'rifampin'],
  ['Rutina', 'rutin|rutoside'],
  ['Salbutamol', 'albuterol'],
  ['SAMe (ademetionina)', 'ademetionine|ademetionina|s-adenosilmetionina|sam-e'],
  ['Secukinumab', 'secucinumab'],
  [
    'Selénio',
    'selenium|selenomethionine|l-selenometionina|selenometionina|selenito de sodio|sodium selenite|selenious acid|l-selenomethionine|selenio durante a radioterapia ou a quimioterapia',
  ],
  ['Silimarina (cardo-mariano)', 'silymarin|milk thistle|silibinin'],
  ['Simbióticos', 'sinbioticos|simbiotico'],
  ['Sirolímus (rapamicina)', 'sirolimus|rapamicina|rapamycin'],
  ['Suplementação proteica', 'proteina em suplemento'],
  ['Tacrolímus', ''],
  ['Tai chi e qigong', 'tai chi|qigong|tai chi e qi gong|tai chi ou qigong|exercicio tradicional chines|exercicio mente-corpo|treino mente-corpo'],
  ['Taurina', 'taurine'],
  ['Teanina', 'theanine|l-theanine|l-teanina'],
  ['Terapia de aceitação e compromisso', ''],
  ['Terapia fotodinâmica', 'terapia fotodinamica focal|terapia fotodinamica fracionada|terapia fotodinamica antimicrobiana'],
  ['Terapia hormonal da menopausa', 'terapeutica hormonal de substituicao|terapia hormonal de substituicao|estrogenio na terapeutica hormonal da menopausa'],
  ['Terapia manual', 'terapia manual toracica'],
  ['Tetra-hidrocanabinol (THC)', 'dronabinol|tetra-hidrocanabinol|tetrahydrocannabinol'],
  [
    'Toxina botulínica A',
    'toxina botulinica tipo a|toxina botulinica de tipo a|injecao subcutanea de toxina botulinica a|botulinum toxin type a|toxina botulinica',
  ],
  ['Toxina botulínica B', 'toxina botulinica tipo b|rimabotulinumtoxinb'],
  ['Transplante de microbiota fecal', 'transplante de microbiota fecal de dadores magros|transplante de microbiota fecal de um doente respondedor'],
  ['Trealose', 'trehalose|trehalose dihydrate'],
  ['Treino cognitivo', 'treino cognitivo computorizado|treino cognitivo computorizado das funcoes executivas'],
  ['Treino dos músculos respiratórios', 'treino dos musculos inspiratorios'],
  ['Treino intervalado de alta intensidade', 'exercicio intervalado de intensidade elevada|treino intervalado'],
  ['Tripterygium wilfordii', 'glicosidos de tripterygium|glicosidos de tripterygium wilfordii|agentes de tripterygium wilfordii'],
  ['Triptofano', 'tryptophan|l-triptofano'],
  ['Ultrassom terapêutico', 'ultrassons terapeuticos'],
  ['Ureia', 'urea'],
  ['Valeriana', 'valerian'],
  ['Vasopressina', 'vasopressin'],
  ['Ventosaterapia', 'ventosaterapia humida|ventosaterapia tradicional'],
  ['Vitamina A', 'vitamin a|retinol|vitamin a palmitate|vitamin a acetate|retinyl palmitate'],
  ['Vitamina B1 (tiamina)', 'benfotiamine|benfotiamina|thiamine|tiamina|vitamin b1|vitamina b1|thiamine ion'],
  [
    'Vitamina B12',
    'hydroxocobalamin|hidroxocobalamina|vitamin b12|cyanocobalamin|cianocobalamina|mecobalamin|methylcobalamin|metilcobalamina|cobalamin|cobamamide|hydroxocobalamin acetate',
  ],
  ['Vitamina B2 (riboflavina)', 'riboflavin|riboflavina|vitamin b2|vitamina b2|riboflavin 5-phosphate|flavin mononucleotide'],
  ['Vitamina B3 (niacina)', 'niacin|niacina|nicotinic acid|acido nicotinico'],
  ['Vitamina B5 (ácido pantoténico)', 'pantothenic acid|acido pantotenico|calcium pantothenate|vitamin b5|vitamina b5'],
  ['Vitamina B6', 'pyridoxal phosphate|pyridoxal 5-phosphate|pyridoxal phosphate anhydrous|pyridoxine|piridoxina|vitamin b6'],
  ['Vitamina C', 'vitamin c|ascorbic acid|acido ascorbico|sodium ascorbate|calcium ascorbate|ascorbate'],
  [
    'Vitamina D',
    'niveis sericos de vitamina d|vitamina d (prevencao primaria na gravidez e na infancia)|vitamin d|vitamin d3|vitamina d3|cholecalciferol|colecalciferol|ergocalciferol|vitamin d2|vitamina d2',
  ],
  ['Vitamina E', 'vitamin e|tocopherol|alpha-tocopherol|alfa-tocoferol|tocopherol acetate|tocofersolan|vitamina e (ingestao alimentar e em suplemento)'],
  ['Vitamina K', 'vitamin k'],
  ['Vitamina K1', 'phytonadione|phylloquinone|fitomenadiona|vitamin k1|phytomenadione|creme de vitamina k1'],
  ['Vitamina K2', 'menaquinone|menaquinone 7|menaquinone-7|menaquinona-7|vitamin k2|menatetrenone|menaquinone 6'],
  ['Vitaminas do complexo B', 'vitamin b complex'],
  ['Zeaxantina', 'zeaxanthin'],
  [
    'Zinco',
    'zinc|zinc sulfate|sulfato de zinco|zinc gluconate|gluconato de zinco|zinc acetate|acetato de zinco|zinc ion|zinc cation|zinc picolinate|zinc sulfate anhydrous|zinc acetate anhydrous',
  ],
];

/* sais que não mudam a substância. "Sodium chloride" não perde nada: o que sobrava era um elemento */
const SAL =
  /\s+(sodium|disodium|potassium|calcium|hydrochloride|dihydrochloride|hcl|hydrobromide|dihydrobromide|hemihydrobromide|bromide|chloride|iodide|citrate|tartrate|bitartrate|maleate|mesylate|dimesylate|besylate|tosylate|ditosylate|sulfate|hemisulfate|bisulfate|phosphate|diphosphate|acetate|fumarate|hemifumarate|succinate|lactate|malate|nitrate|gluconate|oxalate|pamoate|palmitate|stearate|decanoate|enanthate|cypionate|undecanoate|propionate|dipropionate|valerate|furoate|benzoate|esylate|edisylate|isethionate|napsylate|xinafoate|tromethamine|meglumine|lysine|arginine|choline|adipate|hippurate|saccharate|aspartate|mucate|estolate|embonate|trihydrate|hexahydrate|sesquihydrate|heptahydrate|monohydrate|dihydrate|hemihydrate|pentahydrate|tetrahydrate|free base|hydrate|propanediol|methylsulfate|metilsulfate|magnesium|strontium|hexasodium|trihydrochloride|isopropyl|trelamine|galactarate|pidolate|aceponate|salicylate|diacetate|acetonide|hexacetonide|pivalate|hyclate|medoxomil|cilexetil|proxetil|axetil|etexilate|disoproxil|alafenamide|erbumine|olamine|camsylate|difumarate|cypionate hydrate|c 11|c-11|f 18|f-18|f18|i 123|i-123|tetrasodium|trifenatate|mesilate|besilate|glycinate|ditartrate|dimaleate|anhydrous|sodico|sodica|monossodico|de sodio)$/;
const SO =
  /^(sodium|potassium|calcium|magnesium|zinc|iron|ferric|ferrous|lithium|aluminum|aluminium|silver|gold|copper|cupric|manganese|barium|strontium|bismuth|ammonium|choline|cesium|gallium|lead|tin|thallium|thallous|rubidium|cobalt|cobaltous|chromic|stannous|selenious|sodium|benzyl|ethyl|methyl|insulin|calcio|ferro|adenosine|uridine|cytidine|guanosine|triethyl|glyceryl|mannose|fluoride|hydrogen|dimethyl|ammonia|edetate|dibasic|tribasic|.{1,4})$|, | acid$/;
/* sais de português escritos à frente: "cloridrato de X" */
const SAL_PT =
  /^(cloridrato|bromidrato|di-hidrocloreto|dicloridrato|succinato|tartarato|maleato|mesilato|sulfato|fosfato|acetato|decanoato|enantato|undecanoato|buciclato|propionato|dipropionato|furoato|valerato|citrato|fumarato) de (?!sodio|potassio|calcio|magnesio|zinco|ferro|cobre|litio|amonio|metilo|benzoilo|etilo|tocofer|cipro|medroxi)/;
const FRENTE =
  /^(suplementacao (de|com|materna com)|suplementos? (de|com|em)|suplemento oral de|capsulas? (de|com)|comprimidos? (sublingual )?(de|com)|extratos? (de|da|do|seco de)|adesivos? (transdermicos? )?(de|com)|penso (de|com)|emplastro de|gel (oftalmico |topico |transdermico )?(de|com)|creme (de|com)|pomada (de|com)|locao (de|com)|espuma (retal |topica )?de|solucao (topica |oral )?de|colirio (de|com)|spray nasal (de|com)|supositorios de|injecao (subcutanea |intradermica |intravenosa )?de|injecoes de|infusao (de folhas )?de|po de|implante (intravitreo|intraocular|subcutaneo) de|perfusao de|toma de|consumo de|uso de|ingestao de|niveis (sericos )?(de|altos de)|terapia com|tratamento com|terapeutica com|esponja de|hidrogel epicardico com libertacao de|derivados da|injecao intratecal de|microespuma endovenosa de|supositorios? (de|com)|biossimilar d[eo]|manta de|spray oral de|colutorios? (de|com)) /;
const ATRAS =
  /\s+((por via |via )?(oral|orais|sublingual|retal|topic[oa]s?|cutanea|subcutane[oa]|intradermic[oa]|intramuscular|intravenos[oa]|endovenos[oa]|intranasal|nasal|inalad[oa]s?|nebulizad[oa]|deglutid[oa]|inalada e deglutida|transdermic[oa]s?|vaginal|epidural|intratimpanic[oa]|intravitre[oa]|intravesical|intralesional|intra-articular|intratecal|intradiscal|intraocular|oftalmic[oa]|parenteric[oa]|injetavel|injetaveis|sistemic[oa]s?|bucal|subacromial|transforaminal|caudal|transuretral)|(em |de )(creme|gel|pomada|locao|champo|espuma|spray( nasal)?|gotas|colirio|solucao|aerossol|emulsao oftalmica|suspensao( oral| oftalmica)?|suplemento|comprimidos?|capsulas?|supositorios?|adesivo|injecao|perfusao|sistema transdermico|dose (muito )?(baixa|alta|unica|media|reduzida)|(baixa|alta) dose|infusao|monoterapia|manutencao|microdoses)|creme|gel|pomada|locao|colutorio|de libertacao \S+|de acao (prolongada|rapida)|de deposito|recombinante|humana|suplementar|isolad[oa]s?|adjuvante|diari[oa]s?|marinh[oa]|de origem marinha|de cadeia longa|alimentar|da alimentacao|na alimentacao|racemic[oa]|biossimilar|materna|biossimilar|no sangue|supervisionad[oa]s?|domiciliari[oa]s?|em casa|breve|individual)$/;
const DOSE =
  /\s+(a |de |em |ate )?\d+([.,]\d+)?( \d{3})?( ?(a|-|e|ou) ?\d+([.,]\d+)?)? ?(%|mg\/ml|mg\/kg|mg|mcg|g|ui|µg|u\/ml|ml|microgramas|gramas)( ?\/ ?(dia|kg)| por (dia|semana|mes|toma))*(?=\s|$)/g;
const PEQUENAS =
  / (?=(?:na|no|nas|nos|durante|depois|apos|antes|para|em|ao|como|aplicad[oa]s?|adicionad[oa]s?|administrad[oa]s?|acrescentad[oa]s?|infundid[oa]s?|injetad[oa]s?|dad[oa]s?|comparad[oa]s?|sem|por|matern[oa]|neonatal|perioperatori[oa]|pre-operatori[oa]|pos-operatori[oa]|neoadjuvante|profilatic[oa]s?|tratad[oa]|intra\S+|versus) )|(?= (?:materno|neonatal|perioperatori[oa]|pre-operatori[oa]|pos-operatori[oa]|neoadjuvante)$)/g;
/* anticorpos com outro fármaco agarrado, e pró-fármacos com ação própria: não são a mesma substância */
const CONJUGADO = /deruxtecan|soravtansin|vedotin|govitecan|emtansin|ozogamicin|enacarbil|naturalis|monofosfato|trifosfato/;
/* palavras que sozinhas não são nome de nada */
const VAGO =
  /^(terapia|tratamento|dieta|treino|exposicao|estimulacao|ablacao|laser|programa|injec[a-z]+|cirurgia|vacina|extrato|oleo|acido|acid|vitamina|proteina|gravidez|creme|gel|luz|intervencao|aconselhamento|inibidor(es)?|agonistas?|fator|hormona|solucao|mistura|formula|peptidos)$/;
const LIGA =
  /\s+(?:com|e|ou|mais|junto (?:com|de|da|do|a|ao)|juntamente com|em associacao (?:a|ao|com|aos)|associad[oa]s? (?:a|ao|aos|com|as)|combinad[oa]s? com|seguid[oa]s? (?:de|por)|em conjunto com|and|with)\s+|\s*[,;+]\s*(?:e\s+)?|\s+\/\s+/;

const par = /\s*\(([^()]*)\)/g;
const limpa = s => {
  let t = s.replace(DOSE, '').replace(/\s+/g, ' ').trim();
  for (let a = ''; a !== t;) {
    a = t;
    t = t.replace(FRENTE, '').replace(ATRAS, '').trim();
  }
  return t || s;
};
/** Escrita comum às duas línguas: metformina e metformin, ácido azelaico e azelaic acid. */
const chave = s => {
  if (/^vitamina? [a-k]\d{0,2}$/.test(s)) return s.replace(/^vitamin /, 'vitamina ');
  let t = s
    .replace(SAL_PT, '')
    .replace(/(\S{6}) (phosphoric|fumaric|sulfuric) acid$/, '$1')
    .replace(/^es(?=[pt])/, 's')
    .replace(/^acido /, 'acid ')
    .replace(/^(.*) acid$/, 'acid $1');
  for (let a = ''; a !== t;) {
    a = t;
    const b = t.replace(SAL, '');
    if (b !== t && !SO.test(b)) t = b;
  }
  return t
    .replace(/^acid /, '#')
    .replace(/(\S)ium\b/g, '$1i')
    .replace(/(\S)ic\b/g, '$1ico')
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/ch/g, 'c')
    .replace(/x(?=[aeiou])/g, 'x')
    .replace(/y/g, 'i')
    .replace(/k|qu/g, 'c')
    .replace(/\bh(?=[aeiou])/g, 'h')
    .replace(/(.)\1/g, '$1')
    .replace(/[-'’]/g, ' ')
    .replace(/[aeo]+(?=\s|$)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};
/** "Vitaminas A, C e E" são três nomes. */
const abre = s =>
  s
    .replace(/\bvitaminas ((?:[a-ek]\d{0,2}(?:, | e )?)+)(?=[\s,)]|$)/g, (_t, l) =>
      l
        .trim()
        .split(/, | e /)
        .map(x => 'vitamina ' + x)
        .join(' e '),
    )
    .replace(/ e do complexo b\b/, ' e vitaminas do complexo b')
    .replace(/\s+/g, ' ')
    .replace(/\bvitamina e\b/g, 'vitamina_e')
    .trim();
const VIA = /^(por via )?(oral|topic[oa]|intra\S+|endovenos[oa]|subcutane[oa]|nasal|fps .*|outros .*)$/;
/* nestes, os nomes entre parênteses são exemplos de uma classe, e não uma mistura */
const CLASSE =
  /inibidor|antibiotic|antibioterapia|corticoster|glucocort|anti-|agonista|retinoides|estrogeni|contracetiv|nutraceutic|bloquead|ligandos|polifenois topicos|fitoterapia|peelings|proteinas|alimentos/;

/** `linhas`: { s: nome, t: tipo, pm: vem de um estudo lido? }. Devolve, para cada nome, as entradas a que pertence: { de: [{ k: chave, n: nome a mostrar }], junto }. */
const agrupa = linhas => {
  const nome = new Map(),
    certos = new Map();
  for (const [n, l] of NOMES)
    for (const x of [simples(n), simples(n).replace(par, ''), ...l.split('|')])
      if (x) {
        if (!nome.has(chave(x))) nome.set(chave(x), n);
        certos.set(x, n);
      }
  /* os registos usam vírgulas dentro do próprio nome: só os nomes lidos dos estudos são misturas */
  const lidos = new Set(linhas.filter(x => x.pm).map(x => x.s));
  const partes = n => {
    const s = abre(
      simples(n)
        .replace(/ e (cancro|doencas?) .*$/, '')
        .replace(/[’‘]/g, "'"),
    );
    return { s, fora: limpa(s.replace(par, '')), dentro: [...s.matchAll(par)].map(x => x[1]) };
  };
  /* os nomes simples que existem na base: só a eles se pode juntar um nome com situação ou uma mistura */
  const existe = new Map(),
    regra = s => nome.get(chave(s));
  for (const x of linhas) {
    const { fora } = partes(x.s),
      k = chave(fora);
    if ((x.pm && LIGA.test(fora)) || !k) continue;
    /* em português, e o mais curto */
    const peso = (x.pm ? 0 : 1000) + x.s.length,
      a = existe.get(k);
    if (!a || peso < a.peso) existe.set(k, { n: x.s, peso });
  }
  const mostra = n => {
    const s = n.replace(par, '').trim(),
      p = simples(s),
      l = limpa(p).replace(SAL_PT, ''),
      i = p.indexOf(l),
      x = i < 0 || l.length < 3 ? s : s.slice(i, i + l.length);
    return x[0].toUpperCase() + x.slice(1);
  };
  const um = (s, tipo, solto = true) => {
    const n = certos.get(s) ?? regra(s);
    if (n) return { k: chave(simples(n)), n, certo: true };
    const e = solto ? existe.get(chave(s)) : undefined;
    return e ? { k: chave(s), n: mostra(e.n) } : null;
  };
  let inteiroDe = '';
  const conhece = (x, tipo) => {
    const s = x.replaceAll('_', ' '),
      eu = um(s, tipo, false) ?? um(limpa(s), tipo, false);
    if (eu) return eu;
    /* "cálcio na gravidez" é cálcio: corta a situação, e fica com o nome conhecido mais comprido */
    const cortes = [...s.matchAll(PEQUENAS)].map(m => limpa(s.slice(0, m.index))).reverse();
    /* num produto, o que vem a seguir ao nome também só diz a forma: "insulina oral modificada" */
    if (tipo !== 'Terapia' && tipo !== 'Outra' && lidos.has(inteiroDe) && !LIGA.test(s) && !CONJUGADO.test(s)) {
      const w = limpa(s).split(' ');
      for (let i = w.length - 1; i > 0; i--) cortes.push(w.slice(0, i).join(' '));
    }
    for (const c of cortes)
      if (c.length > 3 && c !== limpa(s) && !VAGO.test(c)) {
        const d = um(c, tipo);
        if (d) return d;
      }
    return um(s, tipo) ?? um(limpa(s), tipo);
  };
  const feito = new Map();
  const resolve = (n, tipo) => {
    inteiroDe = n;
    const { s, fora, dentro } = partes(n),
      so = d => ({ de: [d], junto: false }),
      sem = simples(n).replace(par, '');
    const junta = l => {
      const m = new Map();
      for (const x of l) {
        const d = conhece(x.trim(), tipo);
        if (d) m.set(d.k, d);
      }
      return [...m.values()];
    };
    const inteiro = um(sem.replace(/\s+/g, ' '), tipo, false) ?? um(simples(n), tipo, false) ?? um(fora.replaceAll('_', ' '), tipo, false);
    if (inteiro) return so(inteiro);
    /* "CPL-01 (ropivacaína de libertação prolongada)" é ropivacaína */
    if (dentro.length === 1 && !LIGA.test(dentro[0]) && !LIGA.test(fora) && tipo !== 'Terapia' && tipo !== 'Outra' && !conhece(fora, tipo)?.certo) {
      const x = limpa(dentro[0]),
        d = um(x, tipo, true);
      if (d && x.length > 4 && !VAGO.test(x)) return so(d);
    }
    const lista = dentro.find(x => LIGA.test(x)),
      mistura = lidos.has(n) && LIGA.test(fora),
      terapia = tipo === 'Terapia' || tipo === 'Outra';
    if (lista && tipo === 'Suplemento' && !CLASSE.test(s)) {
      const l = junta([...(mistura ? fora.split(LIGA) : []), ...abre(lista).split(LIGA)]);
      if (l.length > 1) return { de: l, junto: true };
    }
    if (mistura) {
      const p = abre(fora)
          .split(LIGA)
          .filter(x => x && !VIA.test(x)),
        l = junta(p);
      /* numa terapia, "com" costuma dizer como se faz: só é mistura se conhecer as duas partes */
      if (l.length > 1 || (l.length && !terapia && !CLASSE.test(fora)))
        return l.length === 1 && p.every(x => conhece(x, tipo)) ? so(l[0]) : { de: l, junto: true };
      /* "acupuntura com tração" fica na acupuntura, e a linha diz o resto */
      const d = terapia && l.length ? conhece(p[0], tipo) : null;
      if (d) return so(d);
    }
    if (!mistura) {
      const d = conhece(fora, tipo);
      if (d) return so(d);
    }
    return so({ k: chave(s) || s, n });
  };
  return (n, tipo) => {
    const k = tipo + '|' + n;
    let v = feito.get(k);
    if (!v) feito.set(k, (v = resolve(n, tipo)));
    return v;
  };
};

const GRAVIDEZ = 'Vale para a gravidez, e não para outras situações.',
  CRIANCAS = 'Vale para bebés ou crianças.';
const QUANDO = [
  [
    /nivel serico|niveis (sericos|altos|baixos|no sangue|circulantes)|no sangue|niveis circulantes|homocisteina elevada/,
    'Mediu-se o nível no sangue. Não é o efeito de tomar.',
  ],
  [/\bgravid|(?<!aleitamento |leite )\bmatern|gestac|pre-natal/, GRAVIDEZ],
  [/amamentacao/, 'Vale para a amamentação.'],
  [/recem-nascid|prematur|lactente|crianca|infancia/, CRIANCAS],
  [/\b(antes|depois|apos|durante) .*(cirurg|anestes)|(peri|pre-|pos-)operatori/, 'À volta de uma cirurgia.'],
];
const VIAS = [
  [
    /\b(intraven|endoven|intramusc|injet|injec|parenter|subcutane|intra-?(artic|lesion|tecal|vitre|derm|timp|disc)|epidural)|em perfusao/,
    'Dado por injeção ou perfusão, e não pela boca.',
  ],
  [/\bintravesical/, 'Posto dentro da bexiga, e não pela boca.'],
  [/\b(inalad|nasa(l|is)|intranasa(l|is)|nebuliz)/, 'Inalado ou posto no nariz, e não pela boca.'],
  [/\b(topic[oa]|creme|gel\b|geis|pomada|locao|colirio|adesivos?|transdermic)/, 'Usado na pele, no olho ou noutro sítio do corpo, e não pela boca.'],
];
/* num aparelho, numa cirurgia ou num laser não faz sentido dizer que não é pela boca */
const APARELHO =
  /xpreshan|lente|laser|ablacao|lavagem|irrigac|canula|fototerapia|fotodinamica|hipotermia|arrefec|transplante|plasma rico|celulas|preench|implant|selante|acupont|hemostatic|mesoterapia|cateter/;
const COMIDA = /chavenas|ml por dia|\b(na|da) alimentacao|consumo habitual|\balimentar(es)?$/,
  NAO_COMIDA =
    /oleo de peixe ou|extrato|capsula|comprimido|suplement|catequina|polifeno|^(dieta|padrao|jejum|restric|interven|aconselh|educac|programa|terapia|auto|biblio|melhor|gordura)|perturbac|desejo/;
/** Em que circunstância foi estudada, quando o nome na fonte o diz sem dúvida. */
const circunstancia = nome => {
  const s = simples(nome),
    r = QUANDO.filter(([x]) => x.test(s)).map(x => x[1]);
  /* só conta a via da primeira substância: em "vareniclina com adesivo de nicotina", o adesivo é da outra, e "após anestesia intravenosa" diz só quando */
  const p = s.split(/[ (](?:com|associad[oa]|junto|juntamente|em conjunto|antes|depois|apos|durante) /)[0],
    vias = VIAS.filter(([x]) => x.test(p)).map(x => x[1]);
  /* duas vias diferentes, ou a boca pelo meio, já não dizem nada de certo; no nariz também se pode dizer "tópico" */
  if (
    !APARELHO.test(s) &&
    !/\b(oral|orais|boca|retal|supositorio|comprimido|pastilha|colutorio|aftas|deglut|gengiv|subgengiv|dentari)/.test(s) &&
    (vias.length === 1 || (vias.length === 2 && vias[0].startsWith('Inalado')))
  )
    r.push(vias[0]);
  if (COMIDA.test(s) && !NAO_COMIDA.test(s)) r.push('Vem da alimentação, e não de um suplemento.');
  if (r.includes(GRAVIDEZ) && r.includes(CRIANCAS)) r.splice(0, r.length, 'Vale para a gravidez e para bebés ou crianças.');
  return r.slice(0, 2).join(' ');
};
export { agrupa, circunstancia, simples };
