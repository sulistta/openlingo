import type { Course } from "./types";

export interface WordGlossEntry {
  text: string;
  translationPt: string;
  translationEn?: string;
  phonetic?: string;
  phraseNote?: {
    phrase: string;
    translationPt: string;
    translationEn?: string;
  };
}

export interface WordToken {
  id: string;
  raw: string;
  display: string;
  clickable: boolean;
  gloss: WordGlossEntry | null;
  speakableText: string;
}

export interface CourseGlossary {
  lang: string;
  fromLang: string;
  words: Map<string, WordGlossEntry>;
  foldedWords: Map<string, WordGlossEntry>;
  phrases: Map<string, WordGlossEntry>;
  foldedPhrases: Map<string, WordGlossEntry>;
  jaSegWords: Map<string, WordGlossEntry>;
  jaMaxKeyLen: number;
}

type CompactWordTuple = readonly [pt: string, en?: string];
type CompactJaTuple = readonly [pt: string, en: string, romaji: string];
type CompactPhraseTuple = readonly [pt: string, en?: string, label?: string];

function normalizeLang(lang?: string | null): string {
  if (!lang) return "";
  return lang.trim().toLowerCase().split(/[-_]/)[0] ?? "";
}

function foldAccents(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function normalizeTokenKey(value: string): string {
  return value
    .trim()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase();
}

function normalizeCompare(value: string): string {
  return foldAccents(value)
    .replace(/[’‘`]/g, "'")
    .replace(/[\p{P}\p{S}_]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTight(value: string): string {
  return foldAccents(value)
    .replace(/[\p{P}\p{S}\s_]+/gu, "")
    .trim();
}

function hasJapaneseScript(value: string): boolean {
  return /[\u3040-\u30ff\u4e00-\u9faf]/u.test(value);
}

function isLatinWordChar(ch: string): boolean {
  return /[\p{L}\p{M}]/u.test(ch);
}

// ============================================================================
// Tier 2 Offline Dictionaries
// ============================================================================

const EN_WORDS: Record<string, CompactWordTuple> = {
  // Pronouns, determiners, articles, conjunctions, prepositions, auxiliaries
  a: ["um / uma", "indefinite article (a/an)"],
  an: ["um / uma", "indefinite article (before vowel)"],
  the: ["o / a / os / as", "definite article"],
  i: ["eu", "first-person pronoun"],
  me: ["me / mim", "object pronoun (I)"],
  my: ["meu / minha", "possessive (I)"],
  mine: ["meu / minha", "possessive pronoun"],
  myself: ["eu mesmo(a)", "reflexive (I)"],
  you: ["você / vocês", "second-person pronoun"],
  your: ["seu / sua", "possessive (you)"],
  yours: ["seu / sua", "possessive pronoun"],
  yourself: ["você mesmo(a)", "reflexive (you)"],
  he: ["ele", "third-person singular (he)"],
  him: ["ele / o / lhe", "object pronoun (he)"],
  his: ["dele / seu", "possessive (he)"],
  she: ["ela", "third-person singular (she)"],
  her: ["ela / dela / sua", "object/possessive (she)"],
  hers: ["dela", "possessive pronoun (she)"],
  it: ["isso / ele / ela", "third-person neuter pronoun"],
  its: ["seu / sua (disso)", "possessive (it)"],
  we: ["nós", "first-person plural pronoun"],
  us: ["nos / nós", "object pronoun (we)"],
  our: ["nosso / nossa", "possessive (we)"],
  ours: ["nosso / nossa", "possessive pronoun"],
  they: ["eles / elas", "third-person plural pronoun"],
  them: ["eles / elas / os / as", "object pronoun (they)"],
  their: ["deles / delas", "possessive (they)"],
  this: ["este / esta / isto", "near singular demonstrative"],
  that: ["esse / essa / aquilo / que", "demonstrative / conjunction"],
  these: ["estes / estas", "near plural demonstrative"],
  those: ["esses / essas / aqueles", "far plural demonstrative"],
  there: ["lá / ali / há", "place / existential"],
  here: ["aqui", "in this place"],
  what: ["o que / qual", "interrogative / relative"],
  which: ["qual / o qual", "selection / relative"],
  who: ["quem / que", "person interrogative / relative"],
  whom: ["quem (objeto)", "formal object of who"],
  whose: ["cujo / de quem", "possessive interrogative"],
  where: ["onde", "place interrogative / relative"],
  when: ["quando", "time interrogative / conjunction"],
  whenever: ["sempre que", "at whatever time"],
  while: ["enquanto", "during / contrast"],
  whereas: ["enquanto que / ao passo que", "in contrast"],
  why: ["por que", "reason interrogative"],
  how: ["como / quão", "manner / degree"],
  however: ["no entanto / porém", "nevertheless"],
  although: ["embora / apesar de que", "even though"],
  as: ["como / enquanto / tão", "as / while"],
  though: ["embora / porém", "even though / however"],
  despite: ["apesar de", "in spite of"],
  unless: ["a menos que", "except if"],
  until: ["até", "up to a point in time"],
  since: ["desde / já que", "from a time / because"],
  because: ["porque", "for the reason that"],
  if: ["se", "conditional conjunction"],
  so: ["então / tão / assim", "therefore / very"],
  yet: ["ainda / mas / contudo", "so far / nevertheless"],
  nevertheless: ["mesmo assim / no entanto", "in spite of that"],
  and: ["e", "coordinating conjunction"],
  or: ["ou", "alternative conjunction"],
  but: ["mas / porém", "contrast conjunction"],
  nor: ["nem", "neither / not either"],
  not: ["não", "negation"],
  no: ["não / nenhum", "negative / zero"],
  yes: ["sim", "affirmative"],
  yeah: ["sim / é", "informal yes"],
  in: ["em / dentro", "inside / during"],
  on: ["em / sobre / no(a)", "surface / day / active"],
  at: ["em / às / no(a)", "point in time or place"],
  to: ["para / a", "direction / infinitive marker"],
  from: ["de / desde", "origin / starting point"],
  for: ["para / por / durante", "purpose / duration"],
  of: ["de", "belonging / part of"],
  with: ["com", "accompanied by"],
  without: ["sem", "lacking"],
  by: ["por / até / de", "agent / deadline / means"],
  about: ["sobre / cerca de", "regarding / approximately"],
  against: ["contra", "in opposition to"],
  across: ["do outro lado / através", "from side to side"],
  along: ["ao longo de / junto", "moving forward with"],
  around: ["ao redor / por volta de", "surrounding / approximately"],
  between: ["entre (dois)", "in the space separating"],
  through: ["através de / por", "from one side to the other"],
  during: ["durante", "throughout a period"],
  before: ["antes / antes de", "earlier than"],
  after: ["depois / após", "later than"],
  under: ["sob / abaixo de", "beneath"],
  over: ["sobre / acima de / terminado", "above / across"],
  into: ["para dentro de / em", "entering / transforming"],
  onto: ["para cima de", "moving onto a surface"],
  out: ["fora / para fora", "outside / away"],
  up: ["para cima / acima", "upward / complete"],
  down: ["para baixo / abaixo", "downward"],
  off: ["fora / desligado / de desconto", "away / off / discount"],
  away: ["longe / embora", "at a distance"],
  near: ["perto / perto de", "close to"],
  toward: ["em direção a", "in the direction of"],
  inside: ["dentro / do lado de dentro", "interior"],
  indoors: ["em ambiente fechado / dentro de casa", "inside a building"],
  downstairs: ["no andar de baixo", "to a lower floor"],
  upstairs: ["no andar de cima", "to an upper floor"],
  all: ["todo / tudo / todos", "the whole quantity"],
  each: ["cada", "every single one"],
  every: ["todo / cada", "all without exception"],
  everyone: ["todos / todo mundo", "every person"],
  everything: ["tudo", "all things"],
  anything: ["qualquer coisa / algo", "any thing"],
  something: ["algo / alguma coisa", "an unspecified thing"],
  some: ["algum / alguns / um pouco", "an unspecified amount"],
  any: ["qualquer / algum / nenhum", "any amount"],
  both: ["ambos / os dois", "two together"],
  other: ["outro / outra", "different / additional"],
  another: ["outro(a)", "one more"],
  same: ["mesmo / igual", "identical"],
  such: ["tal / tão", "of that kind"],
  too: ["também / demais", "also / excessively"],
  very: ["muito", "to a high degree"],
  much: ["muito", "a large amount"],
  more: ["mais", "greater amount"],
  most: ["mais / a maioria", "greatest amount"],
  less: ["menos", "smaller amount"],
  few: ["poucos", "small number"],
  lot: ["muito / monte", "large amount"],
  enough: ["suficiente", "as much as needed"],
  only: ["apenas / só / único", "solely"],
  just: ["apenas / só / acabou de", "simply / recently"],
  still: ["ainda", "continuing up to now"],
  already: ["já", "before now"],
  soon: ["em breve / logo", "shortly"],
  now: ["agora", "at the present time"],
  then: ["então / depois", "at that time / next"],
  always: ["sempre", "at all times"],
  often: ["frequentemente / muitas vezes", "many times"],
  usually: ["geralmente / normalmente", "most of the time"],
  rarely: ["raramente", "seldom"],
  never: ["nunca", "at no time"],
  even: ["até / mesmo", "surprisingly / level"],
  also: ["também", "in addition"],
  maybe: ["talvez", "perhaps"],
  really: ["realmente / muito", "truly"],
  actually: ["na verdade", "in fact"],
  honestly: ["sinceramente / honestamente", "truthfully"],
  truly: ["verdadeiramente / realmente", "genuinely"],
  genuinely: ["genuinamente / de verdade", "sincerely"],
  seriously: ["seriamente / sério", "earnestly"],
  clearly: ["claramente", "in a clear manner"],
  deeply: ["profundamente", "profoundly"],
  briefly: ["brevemente / rapidamente", "for a short time"],
  finally: ["finalmente / por fim", "at last"],
  completely: ["completamente", "totally"],
  necessarily: ["necessariamente", "as a necessary result"],
  notoriously: ["notoriamente / sabidamente", "famously (negative)"],
  perfectly: ["perfeitamente", "flawlessly"],
  quickly: ["rapidamente / depressa", "fast"],
  smoothly: ["suavemente / sem problemas", "without difficulty"],

  // Contractions & time abbreviations
  "i'm": ["eu sou / eu estou", "I am"],
  "i've": ["eu tenho / eu já", "I have"],
  "i'll": ["eu vou / eu irei", "I will"],
  "i'd": ["eu gostaria / eu teria", "I would / I had"],
  "you're": ["você é / você está", "you are"],
  "you've": ["você tem / você já", "you have"],
  "you'll": ["você vai", "you will"],
  "you'd": ["você deveria / você teria", "you would / you had"],
  "he's": ["ele é / ele está", "he is / he has"],
  "she's": ["ela é / ela está", "she is / she has"],
  "it's": ["é / está / isso é", "it is / it has"],
  "we're": ["nós somos / estamos", "we are"],
  "we've": ["nós temos / já", "we have"],
  "we'll": ["nós vamos", "we will"],
  "we'd": ["nós gostaríamos / teríamos", "we would / we had"],
  "they're": ["eles são / estão", "they are"],
  "they've": ["eles têm / já", "they have"],
  "they'll": ["eles vão", "they will"],
  "that's": ["isso é / esse é", "that is"],
  "what's": ["o que é / qual é", "what is"],
  "there's": ["há / tem / existe", "there is"],
  "here's": ["aqui está", "here is"],
  "let's": ["vamos", "let us"],
  "don't": ["não (presente)", "do not"],
  "doesn't": ["não (ele/ela)", "does not"],
  "didn't": ["não (passado)", "did not"],
  "can't": ["não pode / não consigo", "cannot"],
  cannot: ["não pode / não consegue", "can not"],
  "won't": ["não vai / não irá", "will not"],
  "wouldn't": ["não iria / não teria", "would not"],
  "couldn't": ["não pôde / não conseguiria", "could not"],
  "shouldn't": ["não deveria", "should not"],
  "isn't": ["não é / não está", "is not"],
  "aren't": ["não são / não estão", "are not"],
  "wasn't": ["não era / não estava", "was not"],
  "weren't": ["não eram / não estavam", "were not"],
  "hasn't": ["não tem (ele/ela)", "has not"],
  "haven't": ["não têm / não tenho", "have not"],
  "hadn't": ["não tinha / não havia", "had not"],
  "o'clock": ["horas (em ponto)", "exact hour"],
  "a.m.": ["da manhã (AM)", "ante meridiem (morning)"],
  "p.m.": ["da tarde/noite (PM)", "post meridiem (afternoon/evening)"],
  "vs.": ["versus / contra", "versus / compared with"],
  vs: ["versus / contra", "versus"],
  "q&a": ["perguntas e respostas", "questions and answers"],
  a2: ["A2 (básico avançado)", "CEFR elementary level"],
  b2: ["B2 (intermediário avançado)", "CEFR upper-intermediate level"],
  c1: ["C1 (avançado)", "CEFR advanced level"],

  // Auxiliary & modal verbs + core verbs (all course forms)
  am: ["sou / estou", "be (1st sg.)"],
  is: ["é / está", "be (3rd sg.)"],
  are: ["é / são / está / estão", "be (pl. / you)"],
  was: ["era / estava / foi", "be (past sg.)"],
  were: ["eram / estavam / foram", "be (past pl.)"],
  be: ["ser / estar", "infinitive of be"],
  been: ["sido / estado", "past participle of be"],
  being: ["sendo / estando / ser", "present participle of be"],
  have: ["ter / tomar", "possess / auxiliary"],
  has: ["tem", "have (3rd sg.)"],
  had: ["tinha / teve / havia", "past of have"],
  do: ["fazer / auxiliar", "perform / auxiliary"],
  does: ["faz / auxiliar", "do (3rd sg.)"],
  did: ["fez / auxiliar (passado)", "past of do"],
  can: ["poder / conseguir", "ability / permission"],
  could: ["podia / poderia", "past or polite can"],
  will: ["vai / irá (futuro)", "future auxiliary"],
  would: ["gostaria / iria (condicional)", "conditional auxiliary"],
  should: ["deveria", "advice / obligation"],
  must: ["deve / precisa", "necessity / strong deduction"],
  might: ["pode ser que / talvez", "possibility"],
  may: ["pode / talvez", "permission / possibility"],

  // Course nouns, verbs, adjectives, adverbs, numbers, days, names
  abroad: ["no exterior", "in a foreign country"],
  achievable: ["alcançável / realizável", "possible to achieve"],
  achieve: ["alcançar / conquistar", "accomplish"],
  achieved: ["alcançou / alcançamos", "past of achieve"],
  add: ["adicionar / somar", "include / combine"],
  address: ["endereço / abordar", "location / deal with"],
  adults: ["adultos", "grown-up people"],
  affordable: ["acessível (preço)", "reasonably priced"],
  afternoon: ["tarde", "time after noon"],
  agenda: ["pauta / agenda", "meeting schedule"],
  agendas: ["pautas / agendas", "plural of agenda"],
  agree: ["concordar", "have the same opinion"],
  agreed: ["concordou / combinado", "past of agree"],
  ahead: ["à frente / adiante", "in front / in advance"],
  airport: ["aeroporto", "place where planes land"],
  aisle: ["corredor (avião/loja)", "passageway between seats"],
  allergic: ["alérgico(a)", "having an allergy"],
  allergies: ["alergias", "plural of allergy"],
  allergy: ["alergia", "immune reaction"],
  amazing: ["incrível / maravilhoso", "astonishing"],
  ambitious: ["ambicioso(a)", "having big goals"],
  ana: ["Ana (nome)", "proper name"],
  ankle: ["tornozelo", "joint above foot"],
  answer: ["responder / resposta", "reply"],
  answered: ["respondeu / atendeu", "past of answer"],
  antibiotic: ["antibiótico", "infection medicine"],
  antibiotics: ["antibióticos", "plural of antibiotic"],
  apartment: ["apartamento", "flat / dwelling"],
  appetizer: ["entrada / aperitivo", "starter dish"],
  applaud: ["aplaudir", "clap hands"],
  applause: ["aplausos", "clapping approval"],
  apple: ["maçã", "red/green fruit"],
  appointment: ["consulta / compromisso", "scheduled meeting"],
  arrive: ["chegar", "reach a destination"],
  arrived: ["chegou / chegamos", "past of arrive"],
  art: ["arte", "creative expression"],
  articulated: ["articulado / bem expresso", "clearly expressed"],
  ask: ["perguntar / pedir", "inquire / request"],
  asked: ["perguntou / pediu", "past of ask"],
  ate: ["comeu / comi", "past of eat"],
  attach: ["anexar", "include a file"],
  attached: ["anexou / anexado", "past of attach"],
  attention: ["atenção", "focus / notice"],
  attract: ["atrair", "draw interest"],
  audience: ["público / plateia", "spectators"],
  audio: ["áudio / som", "sound recording"],
  avoid: ["evitar", "keep away from"],
  back: ["voltar / trás / costas", "return / rear"],
  backed: ["apoiou / deu suporte", "supported"],
  backstage: ["bastidores", "behind the stage"],
  backup: ["reserva / cópia de segurança", "reserve / copy"],
  bag: ["bolsa / sacola / mala", "sack / handbag"],
  bakery: ["padaria", "bread shop"],
  banana: ["banana", "yellow fruit"],
  bank: ["banco", "financial institution"],
  battery: ["bateria / pilha", "power cell"],
  beach: ["praia", "sandy shore"],
  become: ["tornar-se / ficar", "come to be"],
  bed: ["cama", "furniture for sleeping"],
  bedroom: ["quarto (de dormir)", "sleeping room"],
  beg: ["implorar / pedir muito", "plead"],
  began: ["começou", "past of begin"],
  believe: ["acreditar", "accept as true"],
  best: ["melhor", "superlative of good"],
  better: ["melhor", "comparative of good"],
  big: ["grande", "large in size"],
  bill: ["conta / nota (dinheiro)", "check / banknote"],
  black: ["preto(a)", "darkest color"],
  blocks: ["quarteirões / blocos", "city blocks"],
  blog: ["blog", "online journal"],
  blue: ["azul", "sky color"],
  board: ["embarcar / quadro / conselho", "get on / panel"],
  boarding: ["embarque", "getting onto transport"],
  bold: ["ousado(a) / negrito", "daring / brave"],
  book: ["livro / reservar", "reading volume / reserve"],
  booked: ["reservou / reservado", "past of book"],
  bookstore: ["livraria", "book shop"],
  boost: ["impulsionar / aumento", "increase / help"],
  booted: ["inicializou / ligou", "started a computer"],
  boston: ["Boston (cidade)", "US city"],
  bother: ["incomodar / se dar ao trabalho", "disturb / trouble"],
  bought: ["comprou / comprei", "past of buy"],
  brazil: ["Brasil", "South American country"],
  bread: ["pão", "baked loaf"],
  break: ["pausa / intervalo / quebrar", "rest / fracture"],
  breakfast: ["café da manhã", "morning meal"],
  breath: ["respiração / fôlego", "air inhaled"],
  bridge: ["ponte", "crossing structure"],
  bright: ["brilhante / claro", "full of light"],
  brilliant: ["brilhante / genial", "exceptional"],
  bring: ["trazer", "carry toward"],
  brother: ["irmão", "male sibling"],
  brought: ["trouxe / trouxe à tona", "past of bring"],
  browser: ["navegador", "web browser"],
  budget: ["orçamento", "financial plan"],
  bug: ["erro / falha (software)", "software defect"],
  builds: ["constrói / desenvolve", "creates / assembles"],
  busy: ["ocupado(a) / movimentado", "having much to do"],
  buy: ["comprar", "purchase"],
  cable: ["cabo", "cord / wire"],
  cafe: ["café / cafeteria", "coffee shop"],
  café: ["café / cafeteria", "coffee shop"],
  caffeine: ["cafeína", "coffee stimulant"],
  call: ["ligar / chamar / chamada", "telephone / name"],
  called: ["chamou / ligou / chamado", "past of call"],
  calls: ["ligações / chamadas / chama", "plural/3rd sg. of call"],
  calm: ["calmo / tranquilo", "peaceful"],
  came: ["veio / vieram", "past of come"],
  card: ["cartão", "payment/ID card"],
  carries: ["carrega / leva", "3rd sg. of carry"],
  carrying: ["carregando", "holding while moving"],
  case: ["caso / estojo", "instance / container"],
  catch: ["pegar / alcançar", "grab / catch transport"],
  caught: ["pegou / alcançou", "past of catch"],
  cause: ["causa / causar", "reason / make happen"],
  caused: ["causou", "past of cause"],
  celebrate: ["comemorar / celebrar", "mark an occasion"],
  central: ["central", "in the center"],
  chair: ["cadeira", "seat with back"],
  change: ["troco / mudar / mudança", "coins / alter"],
  charge: ["cobrar / carregar", "ask price / power up"],
  chats: ["conversas / bate-papos", "informal talks"],
  check: ["conta / checar / conferir", "bill / verify"],
  "check-out": ["check-out / saída do hotel", "hotel departure"],
  checked: ["verificou / conferiu", "past of check"],
  checks: ["contas / verifica", "plural/3rd sg. of check"],
  checkup: ["check-up / exame de rotina", "medical exam"],
  chicago: ["Chicago (cidade)", "US city"],
  cinematography: ["fotografia (de cinema)", "film camera art"],
  city: ["cidade", "large town"],
  claire: ["Claire (nome)", "proper name"],
  clarifying: ["esclarecendo", "making clear"],
  classes: ["aulas / turmas", "lessons / courses"],
  classic: ["clássico(a)", "timeless / traditional"],
  clear: ["claro / nítido / limpar", "easy to see / remove"],
  clerk: ["atendente / recepcionista", "shop/hotel worker"],
  clicks: ["cliques / clica", "mouse clicks"],
  client: ["cliente", "customer"],
  close: ["perto / fechar", "near / shut"],
  closed: ["fechado / fechou", "past of close"],
  cloudy: ["nublado", "full of clouds"],
  coast: ["litoral / costa", "seashore"],
  coat: ["casaco / sobretudo", "outer garment"],
  cold: ["frio(a)", "low temperature"],
  coffee: ["café", "brewed beverage"],
  coffees: ["cafés", "plural of coffee"],
  collaborate: ["colaborar", "work together"],
  collaborating: ["colaborando", "working together"],
  community: ["comunidade", "social group"],
  commuters: ["passageiros (trajeto diário)", "daily travelers"],
  commuting: ["indo/voltando do trabalho", "traveling to work"],
  companies: ["empresas", "businesses"],
  compare: ["comparar", "examine differences"],
  complex: ["complexo(a)", "not simple"],
  complicated: ["complicado(a)", "difficult to understand"],
  compromise: ["acordo / concessão", "mutual settlement"],
  computer: ["computador", "electronic machine"],
  concern: ["preocupação / dizer respeito", "worry / matter to"],
  concerned: ["preocupado / envolvido", "worried / involved"],
  concert: ["show / concerto", "live music performance"],
  confident: ["confiante", "self-assured"],
  confirm: ["confirmar", "verify"],
  consensus: ["consenso", "general agreement"],
  consider: ["considerar", "think about"],
  cooked: ["cozinhou / cozido", "past of cook"],
  coordinating: ["coordenando", "organizing together"],
  copy: ["cópia / copiar", "duplicate"],
  corner: ["esquina / canto", "street intersection"],
  corners: ["esquinas / cantos / atalhos", "plural of corner"],
  costs: ["custos / custa", "expenses"],
  cough: ["tosse / tossir", "throat clearing reflex"],
  count: ["contar / contar com", "tally / rely"],
  counter: ["balcão", "service desk"],
  counterargument: ["contra-argumento", "opposing argument"],
  course: ["curso / claro / prato", "class / path"],
  covered: ["cobriu / coberto", "past of cover"],
  cozy: ["aconchegante", "warm and comfortable"],
  crash: ["travar / cair (sistema)", "sudden failure"],
  crashed: ["travou / caiu", "past of crash"],
  crashing: ["travando / caindo", "failing suddenly"],
  credit: ["crédito", "payment card / praise"],
  credits: ["créditos (finais)", "film end titles"],
  critic: ["crítico(a)", "reviewer"],
  croissant: ["croissant", "flaky pastry"],
  customer: ["cliente", "buyer"],
  cut: ["cortar / reduzir", "slice / skip"],
  cutting: ["cortando", "present participle of cut"],
  daily: ["diário / todos os dias", "every day"],
  dark: ["escuro(a)", "without light"],
  data: ["dados / informações", "facts / statistics"],
  dates: ["datas", "calendar days"],
  day: ["dia", "24 hours"],
  days: ["dias", "plural of day"],
  deadline: ["prazo final", "time limit"],
  deadlines: ["prazos finais", "plural of deadline"],
  deal: ["acordo / lidar", "agreement / handle"],
  debate: ["debate / debater", "structured discussion"],
  debating: ["debatendo", "discussing opposing views"],
  decades: ["décadas", "ten-year periods"],
  decided: ["decidiu / decidi", "past of decide"],
  deep: ["profundo(a)", "extending far down"],
  delayed: ["atrasado(a)", "late"],
  deliberate: ["deliberado / intencional", "done on purpose"],
  delicious: ["delicioso(a)", "very tasty"],
  demo: ["demonstração", "product preview"],
  dental: ["dentário(a)", "relating to teeth"],
  dentist: ["dentista", "tooth doctor"],
  deserve: ["merecer", "be worthy of"],
  design: ["design / projetar", "visual plan"],
  designers: ["designers / projetistas", "plural of designer"],
  desk: ["mesa / recepção", "work table / reception"],
  detail: ["detalhe", "small feature"],
  differ: ["divergir / diferir", "disagree / be unlike"],
  dinner: ["jantar", "evening meal"],
  director: ["diretor(a)", "leader / film director"],
  discount: ["desconto", "price reduction"],
  dizzy: ["tonto(a)", "feeling lightheaded"],
  doctor: ["médico(a)", "physician"],
  documentary: ["documentário", "non-fiction film"],
  dollars: ["dólares", "US currency"],
  dolphins: ["golfinhos", "marine mammals"],
  doors: ["portas", "plural of door"],
  dosage: ["dosagem", "medicine amount"],
  "double-check": ["conferir duas vezes", "verify again"],
  downtown: ["centro da cidade", "city center"],
  dozens: ["dezenas", "groups of twelve"],
  draining: ["exaustivo / drenando", "tiring"],
  draw: ["atrair / desenhar", "pull / sketch"],
  dream: ["sonho / sonhar", "aspiration / sleep vision"],
  drink: ["beber / bebida", "consume liquid"],
  drinks: ["bebe / bebidas", "3rd sg. / plural of drink"],
  drive: ["dirigir", "operate a vehicle"],
  driving: ["dirigindo", "present participle of drive"],
  drop: ["deixar / largar / gota", "leave off / fall"],
  drowsiness: ["sonolência", "sleepiness"],
  dry: ["seco(a) / secar", "without moisture"],
  due: ["devido / previsto", "expected / owed"],
  dull: ["monótono / sem graça", "boring"],
  earlier: ["mais cedo / antes", "sooner"],
  early: ["cedo", "before usual time"],
  eat: ["comer", "consume food"],
  eats: ["come", "3rd sg. of eat"],
  edit: ["editar", "revise / modify"],
  effect: ["efeito", "result / impact"],
  effects: ["efeitos", "plural of effect"],
  effort: ["esforço", "hard work"],
  egg: ["ovo", "breakfast food"],
  eight: ["oito", "number 8"],
  "eighty-four": ["oitenta e quatro", "number 84"],
  elevator: ["elevador", "vertical lift"],
  else: ["mais / outro", "in addition / otherwise"],
  email: ["e-mail", "electronic message"],
  emails: ["e-mails", "plural of email"],
  ending: ["final / desfecho", "conclusion"],
  endless: ["interminável / sem fim", "never ending"],
  engineer: ["engenheiro(a)", "technical builder"],
  engineers: ["engenheiros", "plural of engineer"],
  english: ["inglês", "English language"],
  enjoy: ["aproveitar / curtir", "take pleasure in"],
  entire: ["inteiro(a)", "whole"],
  entrance: ["entrada", "way in"],
  espresso: ["café expresso", "concentrated coffee"],
  essay: ["ensaio / redação", "written composition"],
  evening: ["noite (início da noite)", "early night"],
  event: ["evento", "planned occasion"],
  exchange: ["trocar / câmbio", "trade / swap"],
  excited: ["animado(a) / empolgado(a)", "eager / thrilled"],
  excuse: ["desculpar / licença", "pardon"],
  exhausted: ["exausto(a)", "extremely tired"],
  experience: ["experiência", "practical knowledge"],
  explanation: ["explicação", "clarification"],
  extent: ["ponto / extensão / grau", "degree / scope"],
  extra: ["extra / adicional", "additional"],
  face: ["rosto / enfrentar", "front of head / confront"],
  fails: ["falha / fracassa", "3rd sg. of fail"],
  fair: ["justo(a) / feira", "equitable / market"],
  family: ["família", "relatives"],
  far: ["longe / distante", "at a great distance"],
  fare: ["tarifa / passagem", "ticket price"],
  fast: ["rápido", "quick"],
  faster: ["mais rápido", "comparative of fast"],
  fastest: ["o mais rápido", "superlative of fast"],
  father: ["pai", "male parent"],
  favor: ["favor", "kind act"],
  favorite: ["favorito(a)", "most liked"],
  feel: ["sentir / sentir-se", "experience emotion/state"],
  feeling: ["sentindo / sentimento", "experiencing / emotion"],
  feels: ["sente / parece", "3rd sg. of feel"],
  fees: ["taxas", "service charges"],
  felt: ["sentiu / parecia", "past of feel"],
  festival: ["festival", "cultural celebration"],
  fever: ["febre", "high body temperature"],
  fifteen: ["quinze", "number 15"],
  figure: ["descobrir / figura / valor", "calculate / solve"],
  figures: ["números / cifras / figuras", "statistics"],
  file: ["arquivo", "digital document"],
  files: ["arquivos", "plural of file"],
  film: ["filme", "movie"],
  final: ["final", "last"],
  finalize: ["finalizar", "complete"],
  fine: ["bem / ótimo / multa", "good / well"],
  finish: ["terminar / finalizar", "complete"],
  finishing: ["terminando", "present participle of finish"],
  first: ["primeiro(a)", "ordinal 1st"],
  fit: ["servir / caber / em forma", "right size / healthy"],
  fits: ["serve / cabe", "3rd sg. of fit"],
  fitting: ["prova / provador", "trying on clothes"],
  five: ["cinco", "number 5"],
  fix: ["consertar / resolver", "repair"],
  flew: ["voou / voei", "past of fly"],
  flexibility: ["flexibilidade", "adaptability"],
  flight: ["voo", "air journey"],
  floor: ["chão / andar", "ground / story"],
  fluent: ["fluente", "smoothly speaking"],
  focus: ["foco / focar", "concentration"],
  follow: ["seguir / acompanhar", "go after / pursue"],
  forecast: ["previsão (do tempo)", "weather prediction"],
  forgot: ["esqueceu / esqueci", "past of forget"],
  forty: ["quarenta", "number 40"],
  "forty-five": ["quarenta e cinco", "number 45"],
  "forty-two": ["quarenta e dois", "number 42"],
  forward: ["para frente / adiante", "ahead"],
  four: ["quatro", "number 4"],
  fourth: ["quarto(a) (4º)", "ordinal 4th"],
  friday: ["sexta-feira", "day of the week"],
  friend: ["amigo(a)", "companion"],
  friends: ["amigos", "plural of friend"],
  front: ["frente", "forward side"],
  froze: ["travou / congelou", "past of freeze"],
  frozen: ["travado / congelado", "immobile / icy"],
  full: ["cheio(a) / completo(a)", "filled"],
  "full-time": ["tempo integral", "standard full work week"],
  funding: ["financiamento / verba", "financial backing"],
  funny: ["engraçado(a)", "amusing"],
  future: ["futuro", "time ahead"],
  gallery: ["galeria", "art space"],
  games: ["jogos", "plural of game"],
  garlic: ["alho", "pungent bulb"],
  gate: ["portão (de embarque)", "airport boarding door"],
  gather: ["reunir / juntar", "collect together"],
  gave: ["deu / dei", "past of give"],
  generous: ["generoso(a)", "giving freely"],
  get: ["pegar / conseguir / chegar", "obtain / become / arrive"],
  gets: ["pega / fica / consegue", "3rd sg. of get"],
  give: ["dar", "hand over"],
  glitch: ["falha técnica / bug", "minor technical fault"],
  go: ["ir", "move / travel"],
  goal: ["meta / objetivo", "target / aim"],
  goals: ["metas / objetivos", "plural of goal"],
  goes: ["vai", "3rd sg. of go"],
  going: ["indo", "present participle of go"],
  good: ["bom / boa", "positive quality"],
  goodbye: ["tchau / adeus", "farewell"],
  gorgeous: ["deslumbrante / lindo(a)", "very beautiful"],
  got: ["pegou / conseguiu / ficou", "past of get"],
  grab: ["pegar rápido", "take quickly"],
  grabbed: ["pegou", "past of grab"],
  grain: ["grão / pitada", "tiny particle"],
  grandparents: ["avós", "parents of parents"],
  great: ["ótimo / excelente / grande", "very good"],
  greatest: ["maior / melhor", "superlative of great"],
  green: ["verde", "emerald color"],
  grilled: ["grelhado(a)", "cooked on a grill"],
  gripping: ["envolvente / emocionante", "holding attention"],
  guard: ["proteger / guarda", "protect / watch"],
  guess: ["acho / adivinhar", "suppose / estimate"],
  ha: ["há (riso)", "laughter"],
  hallway: ["corredor", "building passage"],
  hand: ["mão / entregar", "body part / pass"],
  handing: ["entregando", "giving by hand"],
  hands: ["mãos", "plural of hand"],
  hang: ["esperar / aguentar / pendurar", "wait / suspend"],
  happened: ["aconteceu", "past of happen"],
  happy: ["feliz / contente", "joyful"],
  head: ["cabeça / seguir em direção", "top body part"],
  headache: ["dor de cabeça", "pain in the head"],
  headlines: ["manchetes", "news titles"],
  hear: ["ouvir / escutar", "perceive sound"],
  heavy: ["pesado(a) / forte (chuva)", "having great weight"],
  hello: ["olá", "greeting"],
  help: ["ajudar / ajuda", "assist"],
  helps: ["ajuda", "3rd sg. of help"],
  hey: ["ei / oi", "casual greeting"],
  hi: ["oi", "informal hello"],
  hidden: ["escondido(a) / oculto(a)", "concealed"],
  high: ["alto(a)", "elevated"],
  higher: ["mais alto / maior", "comparative of high"],
  highlight: ["destacar / destaque", "emphasize"],
  hike: ["trilha / caminhada", "nature walk"],
  hindsight: ["olhando para trás / retrospectiva", "understanding afterward"],
  hit: ["acertar / bater", "strike"],
  hmm: ["hum (pensando)", "hesitation sound"],
  hold: ["segurar / esperar", "grasp / wait"],
  holding: ["segurando", "grasping"],
  holds: ["segura / mantém", "3rd sg. of hold"],
  home: ["casa / lar", "residence"],
  homesick: ["com saudade de casa", "missing home"],
  host: ["anfitrião / apresentar", "event presenter"],
  hot: ["quente", "high temperature"],
  hotel: ["hotel", "lodging place"],
  hour: ["hora", "60 minutes"],
  hours: ["horas", "plural of hour"],
  house: ["casa", "building for living"],
  hybrid: ["híbrido(a)", "combined mode"],
  hydrated: ["hidratado(a)", "having enough water"],
  hype: ["alarde / expectativa exagerada", "intense publicity"],
  ice: ["gelo", "frozen water"],
  iced: ["gelado (com gelo)", "chilled with ice"],
  ideas: ["ideias", "thoughts / concepts"],
  immune: ["imune / imunológico", "resistant to illness"],
  improve: ["melhorar", "make better"],
  included: ["incluído(a)", "contained within"],
  initial: ["inicial", "at the beginning"],
  instead: ["em vez disso", "as an alternative"],
  interpreter: ["intérprete", "oral translator"],
  interview: ["entrevista", "job/press Q&A"],
  interviewer: ["entrevistador(a)", "person conducting interview"],
  interviews: ["entrevistas", "plural of interview"],
  investing: ["investindo", "putting money/effort into"],
  issue: ["problema / questão", "concern / problem"],
  item: ["item / peça", "single object"],
  jacket: ["jaqueta", "light coat"],
  jeans: ["calça jeans", "denim pants"],
  job: ["trabalho / emprego", "paid work"],
  join: ["juntar-se / entrar (na reunião)", "connect / participate"],
  joked: ["brincou", "made a joke"],
  jump: ["pular / saltar", "leap"],
  junior: ["júnior / iniciante", "entry-level"],
  keep: ["manter / ficar com", "retain / continue"],
  keeps: ["mantém / continua", "3rd sg. of keep"],
  kennedy: ["Kennedy (nome)", "proper name"],
  kept: ["manteve / guardou", "past of keep"],
  key: ["chave / principal", "lock opener / essential"],
  keys: ["chaves", "plural of key"],
  kilometers: ["quilômetros", "distance unit"],
  kitchen: ["cozinha", "cooking room"],
  known: ["conhecido(a)", "familiar / famous"],
  label: ["rótulo / etiqueta", "tag / sticker"],
  language: ["idioma / língua", "system of speech"],
  languages: ["idiomas / línguas", "plural of language"],
  laptop: ["notebook / laptop", "portable computer"],
  larger: ["maior", "comparative of large"],
  last: ["último / passado / durar", "final / previous"],
  late: ["tarde / atrasado", "after expected time"],
  later: ["mais tarde / depois", "afterward"],
  latest: ["mais recente", "newest"],
  laughing: ["rindo", "expressing amusement"],
  laughs: ["ri", "3rd sg. of laugh"],
  launch: ["lançamento / lançar", "start / release"],
  leans: ["inclina-se", "bends forward"],
  learn: ["aprender", "gain knowledge"],
  leave: ["sair / deixar / partir", "depart / let stay"],
  left: ["esquerda / saiu / deixou", "opposite of right / past of leave"],
  leo: ["Leo (nome)", "proper name"],
  let: ["deixar / permitir", "allow"],
  libraries: ["bibliotecas", "plural of library"],
  library: ["biblioteca", "book lending hall"],
  lifelong: ["para a vida toda", "lasting a lifetime"],
  light: ["luz / leve / claro", "illumination / not heavy"],
  lights: ["luzes", "plural of light"],
  like: ["gostar / como", "enjoy / similar to"],
  line: ["linha / fila", "row / queue"],
  lips: ["lábios", "mouth edges"],
  lisbon: ["Lisboa", "capital of Portugal"],
  listen: ["ouvir / escutar", "pay attention to sound"],
  live: ["morar / viver / ao vivo", "reside / exist"],
  lived: ["morou / viveu", "past of live"],
  lives: ["mora / vive / vidas", "3rd sg. / plural of life"],
  living: ["morando / vivendo", "residing"],
  load: ["carregar / carga", "fill / burden"],
  lobby: ["saguão / recepção", "hotel entrance hall"],
  local: ["local", "nearby / regional"],
  login: ["login / acesso", "sign-in credentials"],
  logs: ["registros / logs", "system records"],
  long: ["longo / comprido", "great length/duration"],
  "long-term": ["de longo prazo", "lasting far into future"],
  look: ["olhar / parecer", "direct eyes / appear"],
  looked: ["olhou / parecia", "past of look"],
  looking: ["olhando / procurando", "directing eyes / seeking"],
  looks: ["olha / parece", "3rd sg. of look"],
  loop: ["informado / laço / ciclo", "circle / communication loop"],
  lose: ["perder", "misplace / fail to win"],
  loud: ["alto (som)", "high volume"],
  love: ["amar / adorar / amor", "deep affection"],
  loved: ["amou / adorou", "past of love"],
  luggage: ["bagagem", "travel bags"],
  lunch: ["almoço", "midday meal"],
  made: ["fez / fabricado", "past of make"],
  main: ["principal", "most important"],
  make: ["fazer", "create / produce"],
  makes: ["faz", "3rd sg. of make"],
  management: ["gestão / administração", "handling / leadership"],
  match: ["combinar / partida", "pair / game"],
  matters: ["importa / assuntos", "is important / things"],
  maya: ["Maya (nome)", "proper name"],
  "maya's": ["da Maya", "possessive of Maya"],
  meal: ["refeição", "food eaten at one time"],
  medicine: ["remédio / medicina", "medical drug"],
  medium: ["médio / ao ponto", "middle size/cooking"],
  meet: ["conhecer / encontrar", "encounter / assemble"],
  meeting: ["reunião / encontro", "scheduled gathering"],
  mentoring: ["mentoria", "guiding someone"],
  mentorship: ["mentoria", "guidance program"],
  menu: ["cardápio / menu", "food list"],
  metrics: ["métricas / indicadores", "measurements"],
  metro: ["metrô", "subway train"],
  mic: ["microfone (abrev.)", "microphone"],
  microphone: ["microfone", "voice pickup device"],
  mild: ["leve / suave", "not severe"],
  milestone: ["marco / conquista", "key achievement"],
  milk: ["leite", "dairy drink"],
  miller: ["Miller (sobrenome)", "proper surname"],
  mind: ["mente / se importar", "thought / care"],
  minute: ["minuto", "60 seconds"],
  minutes: ["minutos", "plural of minute"],
  miss: ["perder / sentir falta", "fail to catch / long for"],
  missed: ["perdeu / sentiu falta", "past of miss"],
  mixed: ["misto / misturado", "combined"],
  mobile: ["celular / móvel", "portable phone"],
  moment: ["momento / instante", "brief time"],
  monday: ["segunda-feira", "first weekday"],
  mondays: ["às segundas-feiras", "plural of Monday"],
  money: ["dinheiro", "currency"],
  months: ["meses", "plural of month"],
  morale: ["moral / ânimo (da equipe)", "team spirit"],
  morning: ["manhã", "early part of day"],
  mother: ["mãe", "female parent"],
  mountain: ["montanha", "high landform"],
  move: ["mover / mudar", "change place"],
  movie: ["filme", "motion picture"],
  moving: ["mudando / emocionante", "changing place / touching"],
  mug: ["caneca", "large cup"],
  museum: ["museu", "exhibition building"],
  mute: ["mudo / silenciar", "silence audio"],
  muted: ["silenciado / no mudo", "turned off sound"],
  nail: ["prego / acertar em cheio", "metal pin / fingernail"],
  name: ["nome", "identifier"],
  nap: ["cochilo", "short sleep"],
  need: ["precisar / necessidade", "need / require"],
  neighborhood: ["bairro / vizinhança", "local area"],
  new: ["novo(a)", "recently made"],
  newcomers: ["novatos / recém-chegados", "recent arrivals"],
  next: ["próximo(a) / seguinte", "immediately following"],
  nice: ["agradável / legal / bom", "pleasant"],
  night: ["noite", "dark hours"],
  nights: ["noites", "plural of night"],
  nine: ["nove", "number 9"],
  noon: ["meio-dia", "12:00 PM"],
  notebook: ["caderno", "writing pad"],
  notes: ["anotações / notas", "written reminders"],
  nuance: ["nuance / sutileza", "subtle distinction"],
  nutritious: ["nutritivo(a)", "healthy to eat"],
  ocean: ["oceano / mar", "large sea"],
  offered: ["ofereceu", "past of offer"],
  office: ["escritório", "workplace"],
  oh: ["ah / oh", "exclamation"],
  old: ["velho(a) / antigo(a)", "aged"],
  once: ["uma vez / assim que", "one time"],
  one: ["um / uma", "number 1 / pronoun"],
  onstage: ["no palco", "on the theater stage"],
  open: ["abrir / aberto(a)", "not closed"],
  opening: ["abertura / abrindo", "beginning"],
  opens: ["abre", "3rd sg. of open"],
  outdated: ["desatualizado(a)", "obsolete"],
  overnight: ["durante a noite / noturno", "through the night"],
  overrated: ["superestimado(a)", "valued too highly"],
  overwhelmed: ["sobrecarregado(a)", "overloaded"],
  packed: ["lotado / arrumou as malas", "crowded / filled bags"],
  page: ["página", "sheet of paper"],
  painkiller: ["analgésico", "pain reliever"],
  pale: ["pálido(a)", "light in color"],
  panel: ["painel / mesa-redonda", "discussion group"],
  panic: ["pânico", "sudden fear"],
  paper: ["papel / documento", "sheet / essay"],
  park: ["parque / estacionar", "green space"],
  parks: ["parques", "plural of park"],
  pass: ["cartão / passe / passar", "ticket / go past"],
  passport: ["passaporte", "travel ID book"],
  password: ["senha", "secret access code"],
  past: ["passado / depois de", "earlier time / beyond"],
  pasta: ["massa / macarrão", "Italian noodle dish"],
  pastries: ["doces / folhados", "baked sweet goods"],
  pay: ["pagar", "give money for"],
  pays: ["paga / compensa", "3rd sg. of pay"],
  peanuts: ["amendoins", "nuts"],
  penicillin: ["penicilina", "antibiotic"],
  people: ["pessoas / gente", "human beings"],
  percent: ["por cento (%)", "out of 100"],
  perfect: ["perfeito(a)", "flawless"],
  perspective: ["perspectiva / ponto de vista", "viewpoint"],
  persuasive: ["persuasivo(a)", "convincing"],
  pharmacist: ["farmacêutico(a)", "medicine specialist"],
  pharmacy: ["farmácia", "drugstore"],
  phone: ["telefone / celular", "telephone"],
  photos: ["fotos", "pictures"],
  pick: ["pegar / escolher", "choose / collect"],
  pico: ["Pico (mascote do OpenLingo)", "OpenLingo mascot"],
  pier: ["píer / cais", "waterfront walkway"],
  pitch: ["apresentação rápida (pitch)", "short persuasive talk"],
  plan: ["plano / planejar", "scheme / intend"],
  plans: ["planos", "plural of plan"],
  plants: ["plantas", "flora"],
  played: ["tocou / jogou / brincou", "past of play"],
  please: ["por favor", "polite request"],
  plot: ["enredo / trama", "storyline"],
  pocket: ["bolso", "clothing pouch"],
  point: ["ponto / apontar", "argument / spot"],
  policies: ["políticas / diretrizes", "plural of policy"],
  policy: ["política / norma", "official rule"],
  polite: ["educado(a) / gentil", "courteous"],
  porto: ["Porto (cidade)", "Portuguese city"],
  portuguese: ["português", "Portuguese language"],
  praised: ["elogiou / elogiado", "spoke highly of"],
  premiere: ["estreia", "first showing"],
  preparation: ["preparação", "getting ready"],
  prescription: ["receita médica", "doctor's medicine order"],
  presentation: ["apresentação", "talk / slides"],
  presents: ["apresenta / presentes", "shows / gifts"],
  pretty: ["bem / bonito(a)", "fairly / attractive"],
  price: ["preço", "cost"],
  problems: ["problemas", "difficulties"],
  profits: ["lucros", "financial gains"],
  progress: ["progresso / avanço", "forward movement"],
  project: ["projeto", "planned endeavor"],
  projector: ["projetor", "screen display device"],
  promise: ["promessa / prometer", "pledge"],
  proposal: ["proposta", "suggested plan"],
  proposals: ["propostas", "plural of proposal"],
  prototype: ["protótipo", "early model"],
  public: ["público(a)", "open to everyone"],
  pulled: ["puxou", "past of pull"],
  punchline: ["frase final (da piada)", "joke climax"],
  put: ["colocar / pôr", "place"],
  putting: ["colocando", "present participle of put"],
  quarter: ["trimestre / quarto (1/4)", "one-fourth"],
  questions: ["perguntas / dúvidas", "inquiries"],
  quick: ["rápido(a)", "fast"],
  quiet: ["quieto(a) / silencioso(a)", "calm / low noise"],
  quieter: ["mais silencioso(a)", "comparative of quiet"],
  race: ["correr / corrida", "hurry / competition"],
  rain: ["chuva / chover", "water from clouds"],
  rained: ["choveu", "past of rain"],
  rains: ["chove", "3rd sg. of rain"],
  rainy: ["chuvoso(a)", "with much rain"],
  ran: ["correu / durou", "past of run"],
  rare: ["raro(a) / malpassado (bife)", "uncommon / lightly cooked"],
  reach: ["alcançar / atingir", "arrive at / achieve"],
  reaches: ["alcança / chega", "3rd sg. of reach"],
  reaching: ["alcançando", "present participle of reach"],
  read: ["ler / leu", "interpret text"],
  ready: ["pronto(a)", "prepared"],
  real: ["real / verdadeiro(a)", "genuine"],
  recognize: ["reconhecer", "identify"],
  recommended: ["recomendado(a) / recomendou", "suggested"],
  recover: ["recuperar-se", "get better"],
  refused: ["recusou", "declined"],
  relax: ["relaxar / descansar", "rest"],
  release: ["lançamento / liberar", "public launch"],
  reliable: ["confiável", "dependable"],
  relocate: ["mudar-se (de cidade)", "move to a new place"],
  relocated: ["mudou-se", "past of relocate"],
  remote: ["remoto(a)", "distant / working from home"],
  rent: ["aluguel / alugar", "lease payment"],
  replied: ["respondeu", "answered"],
  reply: ["responder / resposta", "answer"],
  report: ["relatório / relatar", "written summary"],
  reschedule: ["remarcar / reagendar", "move to another time"],
  researched: ["pesquisado / pesquisou", "investigated"],
  reservation: ["reserva", "booking"],
  resonated: ["ressoou / tocou o público", "evoked emotion"],
  respect: ["respeito / respeitar", "regard"],
  rest: ["descansar / descanso / resto", "relax / remainder"],
  restart: ["reiniciar", "start again"],
  restarting: ["reiniciando", "starting again"],
  restaurant: ["restaurante", "dining place"],
  results: ["resultados", "outcomes"],
  review: ["resenha / revisão / revisar", "critique / inspect"],
  reviewing: ["revisando", "examining"],
  rhythm: ["ritmo", "beat / flow"],
  right: ["direita / certo / logo", "opposite left / correct"],
  rings: ["toca (telefone) / anéis", "3rd sg. of ring"],
  rio: ["Rio de Janeiro", "Brazilian city"],
  river: ["rio", "flowing water"],
  role: ["papel / função", "position / part"],
  roll: ["rolar / passar (créditos)", "move along"],
  room: ["quarto / sala / espaço", "chamber / space"],
  run: ["correr / funcionar / prazo", "sprint / operate"],
  runs: ["corre / funciona", "3rd sg. of run"],
  rush: ["pressa / correr", "hurry"],
  safe: ["seguro(a)", "free from danger"],
  said: ["disse", "past of say"],
  sale: ["promoção / venda", "discount event"],
  salmon: ["salmão", "pink fish"],
  salt: ["sal", "seasoning mineral"],
  saturday: ["sábado", "day of the week"],
  sauce: ["molho", "liquid seasoning"],
  save: ["economizar / salvar", "keep / rescue"],
  saved: ["economizou / salvou", "past of save"],
  saw: ["viu / vi", "past of see"],
  say: ["dizer", "speak words"],
  says: ["diz", "3rd sg. of say"],
  scene: ["cena", "movie segment"],
  schedule: ["cronograma / agenda", "timetable"],
  screen: ["tela", "display monitor"],
  screens: ["telas", "plural of screen"],
  script: ["roteiro", "written text"],
  seafood: ["frutos do mar", "ocean food"],
  seat: ["assento / lugar", "chair / place to sit"],
  seattle: ["Seattle (cidade)", "US city"],
  second: ["segundo(a) / instante", "ordinal 2nd / moment"],
  see: ["ver / entender", "perceive / understand"],
  seen: ["visto", "past participle of see"],
  send: ["enviar / mandar", "dispatch"],
  sense: ["sentido / bom senso", "meaning / logic"],
  separate: ["separado(a) / separar", "apart"],
  september: ["setembro", "9th month"],
  server: ["garçom / servidor", "waiter / computer host"],
  service: ["atendimento / serviço", "assistance"],
  sessions: ["sessões", "meetings / periods"],
  seven: ["sete", "number 7"],
  severe: ["grave / intenso(a)", "serious"],
  share: ["compartilhar", "divide / show together"],
  shared: ["compartilhou / compartilhado", "past of share"],
  sharing: ["compartilhando", "present participle of share"],
  shirt: ["camisa", "upper-body garment"],
  shop: ["loja / fazer compras", "store / buy"],
  shopping: ["compras", "buying goods"],
  short: ["curto(a) / baixo(a)", "brief / small height"],
  shoulders: ["ombros", "upper back joints"],
  show: ["mostrar / espetáculo / show", "display / performance"],
  showing: ["mostrando", "displaying"],
  side: ["lado", "edge / flank"],
  sidewalk: ["calçada", "pedestrian path"],
  sign: ["placa / sinal / assinar", "notice / symbol"],
  single: ["único(a) / solteiro(a)", "only one"],
  sister: ["irmã", "female sibling"],
  sisters: ["irmãs", "plural of sister"],
  sits: ["senta-se / fica", "3rd sg. of sit"],
  six: ["seis", "number 6"],
  sixty: ["sessenta", "number 60"],
  size: ["tamanho", "dimensions"],
  skip: ["pular", "omit / pass over"],
  sleep: ["dormir / sono", "rest in bed"],
  sleeping: ["dormindo", "resting asleep"],
  sleeves: ["mangas (de camisa)", "arm parts of shirt"],
  slide: ["slide / escorregar", "presentation page"],
  slides: ["slides", "presentation pages"],
  small: ["pequeno(a)", "little"],
  smaller: ["menor", "comparative of small"],
  smart: ["inteligente / esperto(a)", "clever"],
  smells: ["cheira", "3rd sg. of smell"],
  sneakers: ["tênis", "athletic shoes"],
  sofa: ["sofá", "couch"],
  software: ["software / programa", "computer programs"],
  solving: ["resolvendo", "finding a solution"],
  sore: ["dolorido(a) / inflamado(a)", "painful"],
  sorry: ["desculpe / sinto muito", "apologetic"],
  sounds: ["soa / sons", "3rd sg. of sound"],
  soup: ["sopa", "liquid dish"],
  spare: ["sobra / reserva / poupar", "extra"],
  sparkling: ["com gás / espumante", "carbonated"],
  sparks: ["faíscas / desperta", "triggers / flashes"],
  speak: ["falar", "talk"],
  split: ["dividir", "divide"],
  spontaneous: ["espontâneo(a)", "unplanned"],
  spot: ["lugar / ponto / avistar", "location / notice"],
  spots: ["lugares / pontos", "plural of spot"],
  sprints: ["sprints (ciclos de trabalho)", "work cycles"],
  stage: ["palco / estágio", "theater platform / phase"],
  stands: ["fica de pé / estandes", "is upright / booths"],
  standup: ["reunião rápida diária", "brief standing meeting"],
  standups: ["reuniões rápidas diárias", "plural of standup"],
  start: ["começar / início", "begin"],
  started: ["começou", "past of start"],
  starts: ["começa", "3rd sg. of start"],
  startup: ["startup (empresa iniciante)", "new tech company"],
  station: ["estação", "transit stop"],
  stay: ["ficar / permanecer", "remain"],
  stayed: ["ficou", "past of stay"],
  stays: ["fica", "3rd sg. of stay"],
  steady: ["constante / firme", "stable"],
  steak: ["bife", "beef cut"],
  stepped: ["pisou / deu um passo", "past of step"],
  stood: ["ficou de pé / destacou-se", "past of stand"],
  store: ["loja", "shop"],
  story: ["história", "narrative"],
  straight: ["reto / direto", "without turning"],
  street: ["rua", "city road"],
  strength: ["força / ponto forte", "power / strong quality"],
  stressed: ["estressado(a)", "under pressure"],
  stretch: ["alongar-se / esticar", "extend muscles"],
  stuck: ["preso(a) / travado(a)", "unable to move"],
  students: ["estudantes / alunos", "learners"],
  studies: ["estuda / estudos", "3rd sg. / plural of study"],
  studio: ["estúdio", "creative workspace"],
  study: ["estudar / estudo", "learn"],
  subway: ["metrô", "underground train"],
  sudden: ["repentino(a)", "unexpected"],
  suitcase: ["mala", "travel bag"],
  suitcases: ["malas", "plural of suitcase"],
  summarize: ["resumir", "sum up"],
  summary: ["resumo", "brief overview"],
  sun: ["sol", "daylight star"],
  sunday: ["domingo", "day of the week"],
  sunny: ["ensolarado", "bright with sun"],
  sunset: ["pôr do sol", "evening sun setting"],
  support: ["apoio / apoiar / suporte", "assistance"],
  supports: ["apoia / dá suporte", "3rd sg. of support"],
  sure: ["claro / com certeza", "certain"],
  surprised: ["surpreso(a)", "astonished"],
  survey: ["pesquisa / levantamento", "poll / questionnaire"],
  swamped: ["atolado(a) de trabalho", "overwhelmed with tasks"],
  swap: ["trocar", "exchange"],
  swim: ["nadar", "move through water"],
  switch: ["trocar / mudar", "change over"],
  swollen: ["inchado(a)", "puffed up"],
  system: ["sistema", "organized setup"],
  table: ["mesa", "furniture with flat top"],
  tablet: ["comprimido / tablet", "pill / touchscreen device"],
  tablets: ["comprimidos", "pills"],
  tacos: ["tacos", "Mexican dish"],
  take: ["pegar / levar / tomar", "grab / bring / consume"],
  talk: ["conversar / falar", "speak"],
  talked: ["conversou / falou", "past of talk"],
  taps: ["bate de leve / torneiras", "touches lightly"],
  tasks: ["tarefas", "assignments"],
  taxi: ["táxi", "cab"],
  tea: ["chá", "infused drink"],
  team: ["equipe / time", "group working together"],
  teammates: ["colegas de equipe", "team members"],
  teams: ["equipes", "plural of team"],
  technician: ["técnico(a)", "equipment specialist"],
  tell: ["contar / dizer", "inform"],
  ten: ["dez", "number 10"],
  tend: ["tender a / costumar", "be inclined to"],
  tends: ["tende a", "3rd sg. of tend"],
  terrible: ["terrível / péssimo", "very bad"],
  test: ["teste / testar", "check / trial"],
  testing: ["testes / testando", "trying out"],
  than: ["do que", "comparison word"],
  thank: ["agradecer", "express gratitude"],
  thanks: ["obrigado(a) / valeu", "gratitude"],
  theater: ["teatro / cinema", "performance venue"],
  thing: ["coisa", "object / matter"],
  third: ["terceiro(a)", "ordinal 3rd"],
  thirty: ["trinta", "number 30"],
  thomas: ["Thomas (nome)", "proper name"],
  "thought-provoking": ["instigante / reflexivo", "making you think"],
  thread: ["fio / conversa (e-mail/chat)", "message chain"],
  three: ["três", "number 3"],
  throat: ["garganta", "neck passage"],
  thursday: ["quinta-feira", "day of the week"],
  ticket: ["bilhete / passagem / ingresso", "pass"],
  tickets: ["bilhetes / ingressos", "plural of ticket"],
  tight: ["apertado(a)", "snug / narrow"],
  time: ["hora / tempo / vez", "clock / duration"],
  tip: ["gorjeta / dica", "gratuity / advice"],
  today: ["hoje", "this day"],
  "today's": ["de hoje", "belonging to today"],
  together: ["juntos", "with each other"],
  tom: ["Tom (nome)", "proper name"],
  tomorrow: ["amanhã", "next day"],
  "tomorrow's": ["de amanhã", "belonging to tomorrow"],
  tone: ["tom", "vocal mood"],
  tonight: ["hoje à noite", "this evening"],
  took: ["pegou / levou / tomou", "past of take"],
  total: ["total", "entire sum"],
  tough: ["difícil / rigoroso(a)", "hard / strict"],
  towels: ["toalhas", "drying cloths"],
  town: ["cidade", "municipality"],
  track: ["acompanhar / trilha", "follow progress"],
  traffic: ["trânsito / tráfego", "vehicles on road"],
  train: ["trem / treinar", "rail transport"],
  training: ["treinamento", "instruction"],
  travel: ["viajar / viagem", "journey"],
  traveling: ["viajando", "on a trip"],
  tried: ["tentou / experimentou", "past of try"],
  trip: ["viagem / tropeçar", "journey / stumble"],
  tripped: ["tropeçou", "past of trip"],
  try: ["tentar / experimentar", "attempt / test"],
  trying: ["tentando", "attempting"],
  tuesday: ["terça-feira", "day of the week"],
  turn: ["virar / vez", "change direction"],
  turned: ["virou / tornou-se", "past of turn"],
  twelve: ["doze", "number 12"],
  twenty: ["vinte", "number 20"],
  "twenty-four": ["vinte e quatro", "number 24"],
  twist: ["reviravolta", "unexpected turn"],
  two: ["dois / duas", "number 2"],
  "two-day": ["de dois dias", "lasting two days"],
  umbrella: ["guarda-chuva", "rain shield"],
  underperform: ["render abaixo do esperado", "perform poorly"],
  unforgettable: ["inesquecível", "memorable"],
  unmute: ["ativar o som / desmutar", "turn mic back on"],
  update: ["atualizar / atualização", "make current"],
  updated: ["atualizado(a) / atualizou", "made current"],
  urban: ["urbano(a)", "of a city"],
  used: ["usou / usado(a) / costumava", "past of use"],
  valid: ["válido(a)", "sound / acceptable"],
  video: ["vídeo", "moving visual"],
  view: ["vista / opinião / ver", "sight / opinion"],
  viral: ["viral", "spreading rapidly"],
  visit: ["visitar / visita", "go see"],
  visited: ["visitou", "past of visit"],
  wait: ["esperar", "stay until"],
  wake: ["acordar", "stop sleeping"],
  walk: ["caminhar / andar", "move on foot"],
  walked: ["caminhou / andou", "past of walk"],
  walks: ["caminha / anda", "3rd sg. of walk"],
  wallet: ["carteira", "money holder"],
  want: ["querer", "desire"],
  warm: ["quente / caloroso(a) / morno(a)", "mildly hot / friendly"],
  warned: ["avisou / alertou", "past of warn"],
  warns: ["avisa / alerta", "3rd sg. of warn"],
  watch: ["assistir / observar / relógio", "look at / timepiece"],
  water: ["água", "clear liquid"],
  way: ["caminho / jeito / maneira", "route / method"],
  weather: ["clima / tempo", "atmospheric state"],
  week: ["semana", "7 days"],
  weekend: ["fim de semana", "Saturday & Sunday"],
  weekly: ["semanal / semanalmente", "every week"],
  welcome: ["bem-vindo(a) / de nada", "greeting / hospitality"],
  well: ["bem / poço", "in a good way"],
  went: ["foi / foram", "past of go"],
  white: ["branco(a)", "snow color"],
  whoa: ["uau / opa", "surprise exclamation"],
  whole: ["inteiro(a) / todo(a)", "complete"],
  window: ["janela", "glass opening"],
  windows: ["janelas", "plural of window"],
  windy: ["com vento / ventando", "breezy"],
  winner: ["vencedor(a)", "champion"],
  wonder: ["imaginar / perguntar-se", "be curious"],
  wonderful: ["maravilhoso(a)", "amazing"],
  work: ["trabalho / trabalhar / funcionar", "labor / function"],
  worked: ["trabalhou / funcionou", "past of work"],
  working: ["trabalhando / funcionando", "operating"],
  works: ["trabalha / funciona", "3rd sg. of work"],
  workspace: ["espaço de trabalho", "work area"],
  workshops: ["oficinas / workshops", "training sessions"],
  worlds: ["mundos", "plural of world"],
  worry: ["preocupar-se", "feel anxious"],
  worse: ["pior", "comparative of bad"],
  worth: ["vale a pena / valor", "meriting / value"],
  wrap: ["encerrar / embrulhar", "finish up / cover"],
  wrong: ["errado(a)", "incorrect"],
  years: ["anos", "plural of year"],
  yesterday: ["ontem", "the day before today"],
};

const ES_WORDS: Record<string, CompactWordTuple> = {
  // Function words, pronouns, articles, prepositions, conjunctions, auxiliaries
  a: ["a / para", "to / at"],
  al: ["ao", "to the (a + el)"],
  el: ["o", "the (masculine)"],
  él: ["ele", "he"],
  la: ["a / o (pron.)", "the (fem.) / her / it"],
  las: ["as", "the (fem. pl.)"],
  lo: ["o / isso", "it / him / neuter article"],
  los: ["os", "the (masc. pl.) / them"],
  un: ["um", "a / an (masc.)"],
  una: ["uma", "a / an (fem.)"],
  unas: ["umas", "some (fem. pl.)"],
  unos: ["uns", "some (masc. pl.)"],
  de: ["de", "of / from"],
  del: ["do", "of the (de + el)"],
  en: ["em / no(a)", "in / on / at"],
  con: ["com", "with"],
  sin: ["sem", "without"],
  por: ["por / pelo(a)", "for / by / through"],
  para: ["para", "for / in order to"],
  y: ["e", "and"],
  o: ["ou", "or"],
  u: ["ou (antes de o/ho)", "or"],
  pero: ["mas / porém", "but"],
  aunque: ["embora / ainda que", "although"],
  porque: ["porque", "because"],
  que: ["que", "that / which / than"],
  qué: ["o quê / que / qual", "what / how"],
  quién: ["quem", "who"],
  como: ["como", "like / as / how"],
  cómo: ["como", "how"],
  cuando: ["quando", "when"],
  cuándo: ["quando", "when (question)"],
  donde: ["onde", "where"],
  dónde: ["onde", "where (question)"],
  adónde: ["para onde", "where to"],
  cuál: ["qual", "which"],
  cuánto: ["quanto", "how much"],
  si: ["se", "if"],
  sí: ["sim", "yes"],
  no: ["não", "no / not"],
  ya: ["já", "already / now"],
  todavía: ["ainda", "still / yet"],
  siempre: ["sempre", "always"],
  nunca: ["nunca", "never"],
  también: ["também", "also / too"],
  tampoco: ["tampoco / também não", "neither"],
  muy: ["muito (antes de adj./adv.)", "very"],
  más: ["mais", "more"],
  menos: ["menos", "less"],
  tan: ["tão", "so"],
  entre: ["entre", "between / among"],
  sobre: ["sobre / em cima de", "on / about"],
  hacia: ["em direção a / para", "toward"],
  hasta: ["até", "until / up to"],
  desde: ["desde", "from / since"],
  durante: ["durante", "during"],
  antes: ["antes", "before"],
  después: ["depois", "after"],
  yo: ["eu", "I"],
  tú: ["tu / você", "you (informal)"],
  tu: ["seu / sua", "your (informal)"],
  tus: ["seus / suas", "your (pl.)"],
  ella: ["ela", "she"],
  nosotros: ["nós", "we"],
  nosotras: ["nós (fem.)", "we (fem.)"],
  usted: ["o senhor / a senhora / você", "you (formal)"],
  ustedes: ["vocês / os senhores", "you (pl.)"],
  ellos: ["eles", "they"],
  ellas: ["elas", "they (fem.)"],
  me: ["me / mim", "me / myself"],
  te: ["te / você", "you / yourself"],
  se: ["se", "himself / herself / themselves"],
  nos: ["nos", "us / ourselves"],
  le: ["lhe / para ele(a)", "to him / to her / to you"],
  les: ["lhes", "to them"],
  mi: ["meu / minha", "my"],
  mis: ["meus / minhas", "my (pl.)"],
  su: ["seu / sua / dele / dela", "his / her / their / your"],
  sus: ["seus / suas / deles / delas", "their / your (pl.)"],
  nuestro: ["nosso", "our (masc.)"],
  nuestra: ["nossa", "our (fem.)"],
  este: ["este", "this (masc.)"],
  esta: ["esta", "this (fem.)"],
  estas: ["estas", "these (fem.)"],
  estos: ["estes", "these (masc.)"],
  eso: ["isso", "that (neuter)"],
  esa: ["essa", "that (fem.)"],
  esas: ["essas", "those (fem.)"],
  ese: ["esse", "that (masc.)"],
  algo: ["algo / alguma coisa", "something"],
  nada: ["nada", "nothing"],
  algún: ["algum", "some / any"],
  alguna: ["alguma", "some / any (fem.)"],
  ningún: ["nenhum", "no / none"],
  cualquier: ["qualquer", "any"],
  cada: ["cada", "each / every"],
  todo: ["tudo / todo", "all / everything"],
  todos: ["todos", "everyone / all"],
  otro: ["outro", "other / another (masc.)"],
  otra: ["outra", "other / another (fem.)"],
  otras: ["outras", "other (fem. pl.)"],

  // Course words & conjugated forms
  abuelos: ["avós", "grandparents"],
  aceite: ["azeite / óleo", "oil"],
  aceptaría: ["aceitaria", "would accept"],
  actuación: ["atuação / apresentação", "performance"],
  actualizado: ["atualizado(a)", "updated"],
  acuerdo: ["acordo", "agreement"],
  acuesto: ["deito-me", "I go to bed"],
  además: ["além disso", "besides / furthermore"],
  adjuntar: ["anexar", "attach"],
  adjunto: ["anexo / anexo (verbo)", "attached / I attach"],
  aeropuerto: ["aeroporto", "airport"],
  agua: ["água", "water"],
  ahora: ["agora", "now"],
  alegría: ["alegria", "joy"],
  alergia: ["alergia", "allergy"],
  alérgico: ["alérgico(a)", "allergic"],
  alivio: ["alívio", "relief"],
  almorzamos: ["almoçamos", "we have lunch"],
  almorzar: ["almoçar", "have lunch"],
  almuerzan: ["almoçam", "they have lunch"],
  alojamos: ["hospedamo-nos", "we stay (lodging)"],
  amigo: ["amigo", "friend"],
  ampliar: ["ampliar / expandir", "expand / zoom in"],
  ana: ["Ana (nome)", "proper name"],
  andén: ["plataforma (de trem)", "train platform"],
  anoche: ["ontem à noite", "last night"],
  anteayer: ["anteontem", "day before yesterday"],
  antiguo: ["antigo", "old / ancient"],
  apagar: ["desligar / apagar", "turn off"],
  apellido: ["sobrenome", "last name"],
  aplazar: ["adiar", "postpone"],
  aprender: ["aprender", "learn"],
  aquí: ["aqui", "here"],
  arroz: ["arroz", "rice"],
  asado: ["assado / churrasco", "roasted / barbecue"],
  ascensor: ["elevador", "elevator"],
  así: ["assim", "like this / so"],
  asientos: ["assentos", "seats"],
  atención: ["atenção", "attention"],
  atocha: ["Atocha (estação em Madri)", "Madrid train station"],
  ay: ["ai", "oh / ouch"],
  ayer: ["ontem", "yesterday"],
  ayudarles: ["ajudá-los / ajudar vocês", "help them / you"],
  ayude: ["ajude (subjuntivo)", "help (subjunctive)"],
  ayudo: ["ajudo", "I help"],
  azul: ["azul", "blue"],
  año: ["ano", "year"],
  años: ["anos", "years"],
  banda: ["banda / faixa", "band"],
  baño: ["banheiro / banho", "bathroom / bath"],
  barcelona: ["Barcelona (cidade)", "Spanish city"],
  barrio: ["bairro", "neighborhood"],
  barrios: ["bairros", "neighborhoods"],
  beber: ["beber", "drink"],
  bien: ["bem", "well / fine"],
  bienvenida: ["bem-vinda", "welcome (fem.)"],
  bienvenido: ["bem-vindo", "welcome (masc.)"],
  bienvenidos: ["bem-vindos", "welcome (pl.)"],
  billete: ["bilhete / passagem", "ticket"],
  billetes: ["bilhetes / passagens", "tickets"],
  bocadillo: ["sanduíche (na baguete)", "baguette sandwich"],
  bolero: ["bolero (ritmo musical)", "Latin music genre"],
  bolsa: ["sacola / bolsa", "bag"],
  bonita: ["bonita", "pretty (fem.)"],
  brasil: ["Brasil", "Brazil"],
  brasileña: ["brasileira", "Brazilian (fem.)"],
  brasileño: ["brasileiro", "Brazilian (masc.)"],
  brava: ["brava (ex. patatas bravas)", "spicy / fierce"],
  brillante: ["brilhante", "brilliant"],
  buen: ["bom (antes de subst. masc.)", "good"],
  buena: ["boa", "good (fem.)"],
  buenas: ["boas (ex. buenas tardes)", "good (fem. pl.)"],
  buenos: ["bons (ex. buenos días)", "good (masc. pl.)"],
  buscamos: ["procuramos", "we look for"],
  buscar: ["procurar / buscar", "look for"],
  buscas: ["procuras / você procura", "you look for"],
  cabeza: ["cabeça", "head"],
  café: ["café", "coffee"],
  cafetería: ["cafeteria", "coffee shop"],
  caliente: ["quente", "hot"],
  callejera: ["de rua", "street (fem.)"],
  cambios: ["mudanças / alterações", "changes"],
  cambio: ["troco / mudança / câmbio", "change / exchange"],
  caminaba: ["caminhava", "was walking"],
  caminar: ["caminhar", "walk"],
  caminé: ["caminhei", "I walked"],
  camino: ["caminho / percurso", "road / path"],
  camisa: ["camisa", "shirt"],
  carlos: ["Carlos (nome)", "proper name"],
  carta: ["cardápio / carta", "menu / letter"],
  casa: ["casa", "house / home"],
  casera: ["caseira", "homemade (fem.)"],
  celebra: ["celebra / comemora", "celebrates"],
  celebrar: ["celebrar / comemorar", "celebrate"],
  celebremos: ["celebremos / vamos comemorar", "let's celebrate"],
  cena: ["jantar", "dinner"],
  cenamos: ["jantamos", "we have dinner"],
  cenan: ["jantam", "they have dinner"],
  cenar: ["jantar (verbo)", "have dinner"],
  cenas: ["jantas / jantares", "you dine / dinners"],
  ceno: ["janto", "I have dinner"],
  central: ["central", "central"],
  centro: ["centro", "center / downtown"],
  cepillo: ["escova", "brush"],
  cerca: ["perto", "near"],
  cercano: ["próximo / perto", "nearby"],
  chaqueta: ["jaqueta", "jacket"],
  chévere: ["legal / bacana (América Latina)", "cool / great"],
  chocolate: ["chocolate", "chocolate"],
  cielo: ["céu", "sky"],
  ciento: ["cento (cem)", "hundred"],
  cierto: ["certo / verdade", "certain / true"],
  cine: ["cinema", "movie theater"],
  ciudad: ["cidade", "city"],
  claire: ["Claire (nome)", "proper name"],
  claro: ["claro", "clear / of course"],
  cliente: ["cliente", "customer"],
  cocina: ["cozinha", "kitchen"],
  cociné: ["cozinhei", "I cooked"],
  colegio: ["colégio / escola", "school"],
  colombiana: ["colombiana", "Colombian (fem.)"],
  comedor: ["sala de jantar / refeitório", "dining room"],
  comentando: ["comentando", "commenting"],
  comí: ["comi", "I ate"],
  comida: ["comida", "food"],
  comparte: ["compartilha / compartilhe", "shares / share"],
  compartimos: ["compartilhamos", "we share"],
  compartir: ["compartilhar", "share"],
  compré: ["comprei", "I bought"],
  común: ["comum", "common"],
  confirmé: ["confirmei", "I confirmed"],
  congeló: ["travou / congelou", "froze"],
  conocer: ["conhecer", "know / meet"],
  consigamos: ["consigamos", "we get (subjunctive)"],
  contento: ["contente / feliz", "happy"],
  convierte: ["transforma / converte", "turns into"],
  convirtió: ["transformou-se / virou", "turned into"],
  copa: ["taça", "wine glass"],
  copia: ["cópia", "copy"],
  corre: ["corre", "runs"],
  correo: ["e-mail / correio", "email / mail"],
  corrimos: ["corremos", "we ran"],
  crees: ["acha / acredita", "you think"],
  creo: ["acho / acredito", "I think"],
  cuarto: ["quarto", "room / fourth"],
  cuatro: ["quatro", "four"],
  cuenta: ["conta", "check / bill"],
  cuesta: ["custa", "costs"],
  cuestan: ["custam", "they cost"],
  cultural: ["cultural", "cultural"],
  culturas: ["culturas", "cultures"],
  cumplimos: ["cumprimos", "we fulfilled / met"],
  currículum: ["currículo", "resume / CV"],
  curso: ["curso", "course"],
  debate: ["debate", "debate"],
  debatir: ["debater", "debate (verb)"],
  deberías: ["deveria / deverias", "you should"],
  decenas: ["dezenas", "dozens"],
  dejamos: ["deixamos", "we left"],
  dejar: ["deixar", "leave"],
  deliciosa: ["deliciosa", "delicious (fem.)"],
  delicioso: ["delicioso", "delicious (masc.)"],
  derecha: ["direita", "right"],
  desayunar: ["tomar café da manhã", "have breakfast"],
  desayuno: ["café da manhã / tomo café", "breakfast / I eat breakfast"],
  descansar: ["descansar", "rest"],
  descansé: ["descansei", "I rested"],
  descanso: ["descanso", "rest / break"],
  desconectado: ["desconectado / offline", "disconnected"],
  descubrir: ["descobrir", "discover"],
  descuento: ["desconto", "discount"],
  desea: ["deseja", "wants / wishes"],
  desean: ["desejam", "they want / wish"],
  desgracia: ["azar / desgraça", "misfortune"],
  despejado: ["limpo / sem nuvens (céu)", "clear (sky)"],
  despierto: ["acordo / acordado", "I wake up / awake"],
  día: ["dia", "day"],
  días: ["dias", "days"],
  dice: ["diz", "says"],
  dientes: ["dentes", "teeth"],
  diez: ["dez", "ten"],
  dije: ["disse", "I said"],
  director: ["diretor", "director"],
  dirigir: ["dirigir", "direct / lead"],
  disculpa: ["desculpa", "sorry / excuse me"],
  disculpe: ["desculpe (formal)", "excuse me (formal)"],
  doble: ["duplo / de casal", "double"],
  doce: ["doze", "twelve"],
  documental: ["documentário", "documentary"],
  dolor: ["dor", "pain"],
  domingo: ["domingo", "Sunday"],
  domingos: ["domingos", "Sundays"],
  dormía: ["dormia", "was sleeping"],
  dormir: ["dormir", "sleep"],
  dormitorio: ["quarto (dormitório)", "bedroom"],
  dos: ["dois / duas", "two"],
  drama: ["drama", "drama"],
  ducho: ["tomo banho", "I shower"],
  dudo: ["duvido", "I doubt"],
  duele: ["dói", "hurts"],
  duelen: ["doem", "hurt (pl.)"],
  duermo: ["durmo", "I sleep"],
  embarque: ["embarque", "boarding"],
  embargo: ["entanto (sin embargo)", "however"],
  empezamos: ["começamos", "we started"],
  empezó: ["começou", "started"],
  empieza: ["começa", "starts"],
  empresa: ["empresa", "company"],
  encanta: ["encanta / adora", "loves"],
  encantada: ["muito prazer (fem.)", "pleased to meet you (fem.)"],
  encantaría: ["adoraria", "would love"],
  encantó: ["adorou / adorei", "loved"],
  encontré: ["encontrei", "I found"],
  encuentro: ["encontro / acho", "I find / meeting"],
  enfrente: ["em frente", "across from / opposite"],
  ensalada: ["salada", "salad"],
  entiendo: ["entendo", "I understand"],
  entonces: ["então", "then / so"],
  entra: ["entra", "enters"],
  entran: ["entram", "they enter"],
  entras: ["entras", "you enter"],
  entré: ["entrei", "I entered"],
  entrevista: ["entrevista", "interview"],
  envía: ["envia", "sends"],
  equilibrio: ["equilíbrio", "balance"],
  equipaje: ["bagagem", "luggage"],
  equipo: ["equipe / time", "team"],
  era: ["era", "was"],
  eran: ["eram", "were"],
  eras: ["eras", "you were"],
  eres: ["és / você é", "you are"],
  error: ["erro", "error"],
  es: ["é", "is"],
  escapar: ["escapar / fugir", "escape"],
  escaparate: ["vitrine", "shop window"],
  escena: ["cena", "scene"],
  escuches: ["escutes (subjuntivo)", "you listen (subjunctive)"],
  escúchame: ["escute-me", "listen to me"],
  espalda: ["costas", "back (body)"],
  español: ["espanhol", "Spanish"],
  espero: ["espero", "I hope / I wait"],
  esquina: ["esquina", "street corner"],
  está: ["está", "is"],
  estaba: ["estava", "was"],
  estación: ["estação", "station"],
  están: ["estão", "are"],
  estás: ["estás / você está", "you are"],
  estimada: ["prezada / estimada", "dear / esteemed"],
  estoy: ["estou", "I am"],
  estrecha: ["estreita", "narrow"],
  estrenas: ["estreias (você)", "you premiere"],
  estreno: ["estreia", "premiere"],
  estrés: ["estresse", "stress"],
  estuve: ["estive", "I was"],
  estuvo: ["esteve", "was"],
  euros: ["euros", "euros"],
  excelente: ["excelente", "excellent"],
  excelentes: ["excelentes", "excellent (pl.)"],
  exigente: ["exigente", "demanding"],
  experiencia: ["experiência", "experience"],
  exquisita: ["deliciosa / refinada", "delicious / exquisite (fem.)"],
  exquisitas: ["deliciosas", "delicious (fem. pl.)"],
  exquisito: ["delicioso / refinado", "delicious / exquisite"],
  extranjero: ["exterior / estrangeiro", "abroad / foreign"],
  extraordinaria: ["extraordinária", "extraordinary (fem.)"],
  fallo: ["falha / erro", "fault / error"],
  falta: ["falta", "lack / missing"],
  familia: ["família", "family"],
  fantástico: ["fantástico", "fantastic"],
  farmacia: ["farmácia", "pharmacy"],
  favor: ["favor", "favor"],
  festival: ["festival", "festival"],
  fiebre: ["febre", "fever"],
  fiesta: ["festa", "party"],
  fin: ["fim", "end"],
  final: ["final", "final / ending"],
  fluidez: ["fluência", "fluency"],
  fotos: ["fotos", "photos"],
  frente: ["frente", "front"],
  fresas: ["morangos", "strawberries"],
  frescas: ["frescas", "fresh (fem. pl.)"],
  fruta: ["fruta", "fruit"],
  fue: ["foi", "was / went"],
  fuera: ["fora", "outside"],
  fui: ["fui", "I went / I was"],
  fuiste: ["foste / você foi", "you went / you were"],
  fútbol: ["futebol", "soccer / football"],
  gabriel: ["Gabriel (nome)", "proper name"],
  garganta: ["garganta", "throat"],
  genial: ["genial / ótimo", "great"],
  girar: ["virar", "turn"],
  gire: ["vire (formal)", "turn (imperative)"],
  gracias: ["obrigado(a)", "thank you"],
  gráficos: ["gráficos", "charts / graphics"],
  gran: ["grande", "great / big"],
  grande: ["grande", "big / large"],
  grandes: ["grandes", "big (pl.)"],
  guardaste: ["guardaste / você guardou", "you saved"],
  guardo: ["guardo", "I keep / save"],
  guay: ["legal / maneiro (Espanha)", "cool (Spain)"],
  gusta: ["gosta", "likes / pleases"],
  gustan: ["gostam / agradam", "please (pl.)"],
  gustaría: ["gostaria", "would like"],
  gusto: ["prazer / gosto", "pleasure / taste"],
  gustó: ["gostou", "liked"],
  güell: ["Güell (Parque em Barcelona)", "Park Güell"],
  había: ["havia / tinha", "there was / had"],
  habitación: ["quarto", "room"],
  hábito: ["hábito", "habit"],
  hablamos: ["falamos", "we speak"],
  hablan: ["falam", "they speak"],
  hablar: ["falar", "speak"],
  hablas: ["falas / você fala", "you speak"],
  hablo: ["falo", "I speak"],
  habló: ["falou", "spoke"],
  hacer: ["fazer", "do / make"],
  haces: ["fazes / você faz", "you do"],
  hacía: ["fazia", "was doing / made (weather)"],
  hay: ["há / tem / existe", "there is / there are"],
  hermana: ["irmã", "sister"],
  hermanos: ["irmãos", "brothers / siblings"],
  hice: ["fiz", "I did / made"],
  hiciste: ["fizeste / você fez", "you did"],
  hielo: ["gelo", "ice"],
  historias: ["histórias", "stories"],
  hizo: ["fez", "did / made"],
  hola: ["olá", "hello"],
  hombros: ["ombros", "shoulders"],
  hora: ["hora", "hour / time"],
  horario: ["horário", "schedule"],
  horas: ["horas", "hours"],
  hostal: ["albergue / pousada", "hostel"],
  hotel: ["hotel", "hotel"],
  hoy: ["hoje", "today"],
  iberoamericano: ["ibero-americano", "Ibero-American"],
  ida: ["ida", "outbound / one-way"],
  idea: ["ideia", "idea"],
  idiomas: ["idiomas", "languages"],
  igual: ["igual", "same / equal"],
  imagen: ["imagem", "image"],
  importante: ["importante", "important"],
  incluida: ["incluída", "included (fem.)"],
  incluido: ["incluído", "included (masc.)"],
  increíble: ["incrível", "incredible"],
  inesperado: ["inesperado", "unexpected"],
  información: ["informação", "information"],
  informe: ["relatório", "report"],
  inspirados: ["inspirados", "inspired"],
  interesa: ["interessa", "interests"],
  ir: ["ir", "go"],
  izquierda: ["esquerda", "left"],
  ja: ["há (riso)", "ha (laughter)"],
  jamón: ["presunto", "ham"],
  jardín: ["jardim", "garden"],
  jardines: ["jardins", "gardens"],
  jazz: ["jazz", "jazz"],
  jefa: ["chefe (fem.)", "boss (fem.)"],
  joven: ["jovem", "young"],
  jugaba: ["brincava / jogava", "used to play"],
  juntos: ["juntos", "together"],
  justo: ["justo / exatamente", "just / fair"],
  kilo: ["quilo", "kilogram"],
  lado: ["lado", "side"],
  largo: ["comprido / longo", "long"],
  latinoamérica: ["América Latina", "Latin America"],
  lean: ["leiam", "read (imperative/subj.)"],
  leche: ["leite", "milk"],
  lejos: ["longe", "far"],
  lento: ["devagar / lento", "slow"],
  leo: ["Leo (nome) / leio", "Leo / I read"],
  levantan: ["levantam", "they get up"],
  levantas: ["levantas / você se levanta", "you get up"],
  levanto: ["levanto-me", "I get up"],
  librería: ["livraria", "bookstore"],
  lista: ["pronta / lista", "ready (fem.) / list"],
  listo: ["pronto / esperto", "ready (masc.) / clever"],
  listos: ["prontos", "ready (pl.)"],
  llamas: ["chamas-te / você se chama", "you call yourself"],
  llamo: ["chamo-me", "I call myself"],
  llave: ["chave", "key"],
  llega: ["chega", "arrives"],
  llegamos: ["chegamos", "we arrived / arrive"],
  llego: ["chego", "I arrive"],
  llena: ["cheia", "full (fem.)"],
  llevan: ["levam", "they carry / wear"],
  llevar: ["levar", "take / carry"],
  llevo: ["levo", "I carry / take"],
  llover: ["chover", "rain"],
  llueve: ["chove", "it rains"],
  lluvia: ["chuva", "rain"],
  local: ["local", "local"],
  locales: ["locais", "local (pl.)"],
  lograr: ["conseguir / alcançar", "achieve"],
  logremos: ["consigamos / alcancemos", "we achieve (subj.)"],
  luego: ["depois / logo", "later / then"],
  lugar: ["lugar", "place"],
  lunes: ["segunda-feira", "Monday"],
  madrid: ["Madri", "Madrid"],
  maduros: ["maduros", "ripe"],
  mal: ["mal / ruim", "badly / unwell"],
  maleta: ["mala", "suitcase"],
  maletas: ["malas", "suitcases"],
  mangos: ["mangas (fruta)", "mangoes"],
  mantener: ["manter", "maintain / keep"],
  mantequilla: ["manteiga", "butter"],
  maní: ["amendoim", "peanut"],
  manzanas: ["maçãs", "apples"],
  mapa: ["mapa", "map"],
  maravilla: ["maravilha", "wonder"],
  marta: ["Marta (nome)", "proper name"],
  mañana: ["manhã / amanhã", "morning / tomorrow"],
  maya: ["Maya (nome)", "proper name"],
  media: ["meia (30 min) / média", "half / medium"],
  mediana: ["média (tamanho)", "medium (fem.)"],
  medio: ["meio", "half / middle"],
  mediodía: ["meio-dia", "noon"],
  mejor: ["melhor", "better / best"],
  menú: ["cardápio / menu", "menu"],
  mes: ["mês", "month"],
  mesa: ["mesa", "table"],
  metas: ["metas", "goals"],
  metro: ["metrô", "subway"],
  méxico: ["México", "Mexico"],
  mezcla: ["mistura", "mix"],
  micrófono: ["microfone", "microphone"],
  mientras: ["enquanto", "while"],
  minutos: ["minutos", "minutes"],
  mira: ["olha", "look"],
  mirando: ["olhando", "looking"],
  mochila: ["mochila", "backpack"],
  morales: ["Morales (sobrenome)", "proper surname"],
  móvil: ["celular", "mobile phone"],
  mucha: ["muita", "much / a lot of (fem.)"],
  muchas: ["muitas", "many (fem.)"],
  mucho: ["muito", "much / a lot"],
  muestres: ["mostres (subjuntivo)", "you show (subjunctive)"],
  museo: ["museu", "museum"],
  música: ["música", "music"],
  naranja: ["laranja", "orange"],
  necesitamos: ["precisamos", "we need"],
  necesito: ["preciso", "I need"],
  negros: ["pretos", "black (pl.)"],
  niño: ["menino / criança", "child / boy"],
  noche: ["noite", "night"],
  normalmente: ["normalmente", "normally"],
  nube: ["nuvem", "cloud"],
  nueces: ["nozes", "walnuts / nuts"],
  nueva: ["nova", "new (fem.)"],
  nueve: ["nove", "nine"],
  nuevos: ["novos", "new (masc. pl.)"],
  ocho: ["oito", "eight"],
  ojalá: ["tomara que / oxalá", "hopefully"],
  ojos: ["olhos", "eyes"],
  oliva: ["oliva / azeitona", "olive"],
  once: ["onze", "eleven"],
  opinen: ["opinem", "give opinion (subj.)"],
  ordenador: ["computador (Espanha)", "computer"],
  paciencia: ["paciência", "patience"],
  padre: ["pai", "father"],
  padres: ["pais", "parents"],
  paella: ["paella", "Spanish rice dish"],
  pagar: ["pagar", "pay"],
  pago: ["pago / pagamento", "I pay / payment"],
  pan: ["pão", "bread"],
  panel: ["painel", "panel"],
  pantalones: ["calças", "pants"],
  pantalla: ["tela", "screen"],
  pantallas: ["telas", "screens"],
  parada: ["ponto (de ônibus) / parada", "bus stop"],
  parecía: ["parecia", "seemed"],
  parque: ["parque", "park"],
  parte: ["parte", "part"],
  partido: ["jogo / partida", "match / game"],
  pasa: ["acontece / passa", "happens / passes"],
  pasabas: ["passavas", "you were spending"],
  pasamos: ["passamos", "we spent / passed"],
  pasaporte: ["passaporte", "passport"],
  paseábamos: ["passeávamos", "we were strolling"],
  pasta: ["massa / pasta", "pasta / paste"],
  pastilla: ["comprimido", "pill / tablet"],
  patatas: ["batatas", "potatoes"],
  pedimos: ["pedimos", "we ordered / asked for"],
  pedir: ["pedir", "order / ask for"],
  película: ["filme", "movie"],
  pena: ["pena", "pity / worth"],
  pequeña: ["pequena", "small (fem.)"],
  pequeño: ["pequeno", "small (masc.)"],
  perdimos: ["perdemos", "we lost / missed"],
  perdón: ["desculpa / perdão", "pardon / sorry"],
  perdona: ["desculpa", "forgive / excuse me"],
  perfecto: ["perfeito", "perfect"],
  permiso: ["licença", "permission"],
  picante: ["apimentado / picante", "spicy"],
  pide: ["pede", "orders / asks for"],
  pidió: ["pediu", "ordered / asked for"],
  pido: ["peço", "I order / ask for"],
  pierdas: ["percas (subjuntivo)", "you lose / miss (subj.)"],
  pies: ["pés", "feet"],
  plan: ["plano", "plan"],
  planes: ["planos", "plans"],
  plato: ["prato", "dish / plate"],
  playa: ["praia", "beach"],
  plaza: ["praça", "square / plaza"],
  plazo: ["prazo", "deadline"],
  poco: ["pouco", "a little"],
  podamos: ["possamos", "we can (subj.)"],
  podemos: ["podemos", "we can"],
  pollo: ["frango", "chicken"],
  postre: ["sobremesa", "dessert"],
  prefiero: ["prefiro", "I prefer"],
  preguntemos: ["perguntemos", "let's ask"],
  preocupes: ["preocupes (te preocupes)", "you worry (subj.)"],
  preparar: ["preparar", "prepare"],
  presentación: ["apresentação", "presentation"],
  presupuesto: ["orçamento", "budget"],
  primera: ["primeira", "first (fem.)"],
  primero: ["primeiro", "first (masc.)"],
  principal: ["principal", "main"],
  principio: ["começo / princípio", "beginning"],
  probador: ["provador", "fitting room"],
  probarme: ["experimentar", "try on"],
  profundamente: ["profundamente", "deeply"],
  pronto: ["logo / em breve", "soon"],
  propina: ["gorjeta", "tip (gratuity)"],
  prueba: ["prova / experimenta", "try / test"],
  pude: ["pude / consegui", "I could / managed"],
  puede: ["pode", "can / may"],
  puedes: ["podes / você pode", "you can"],
  puedo: ["posso", "I can"],
  puerta: ["porta / portão", "door / gate"],
  queda: ["fica (restar / servir)", "remains / fits"],
  quedan: ["ficam", "remain / fit (pl.)"],
  quedar: ["ficar / marcar encontro", "stay / meet up"],
  quedó: ["ficou", "stayed / fit"],
  queso: ["queijo", "cheese"],
  quiero: ["quero", "I want"],
  quince: ["quinze", "fifteen"],
  quisiera: ["eu gostaria", "I would like"],
  raro: ["estranho / raro", "weird / rare"],
  rato: ["momento / tempinho", "a while"],
  razón: ["razão", "reason / right"],
  reales: ["reais (moeda)", "reais (currency) / real"],
  recepción: ["recepção", "front desk"],
  receta: ["receita", "prescription / recipe"],
  recibo: ["recibo", "receipt"],
  recomiendo: ["recomendo", "I recommend"],
  recordarme: ["lembrar-me", "remind me"],
  recto: ["reto / em frente", "straight"],
  recuerdo: ["lembrança / lembro", "memory / I remember"],
  reduce: ["reduz", "reduces"],
  refugio: ["refúgio", "shelter"],
  reglas: ["regras", "rules"],
  regresan: ["voltam", "they return"],
  repente: ["repente (de repente)", "sudden"],
  repetir: ["repetir", "repeat"],
  reserva: ["reserva", "reservation"],
  respeto: ["respeito", "respect"],
  restaurante: ["restaurante", "restaurant"],
  retraso: ["atraso", "delay"],
  reunión: ["reunião", "meeting"],
  revisa: ["revisa / confere", "checks / reviews"],
  ritmo: ["ritmo", "rhythm"],
  rutina: ["rotina", "routine"],
  sábado: ["sábado", "Saturday"],
  sabor: ["sabor", "flavor"],
  sala: ["sala", "room / living room"],
  sale: ["sai", "leaves / goes out"],
  salen: ["saem", "they leave"],
  salido: ["saído", "left / gone out"],
  salsa: ["molho / salsa", "sauce / salsa"],
  salud: ["saúde", "health / cheers"],
  saqué: ["tirei", "I took out"],
  sea: ["seja", "be (subjunctive)"],
  sed: ["sede", "thirst"],
  segura: ["segura / certa", "sure / safe (fem.)"],
  seis: ["seis", "six"],
  semana: ["semana", "week"],
  señal: ["sinal", "signal / sign"],
  sepa: ["saiba", "know (subjunctive)"],
  ser: ["ser", "to be"],
  serie: ["série", "series"],
  serio: ["sério", "serious"],
  servilleta: ["guardanapo", "napkin"],
  sevilla: ["Sevilha", "Seville"],
  sientan: ["sentem / sentam", "they feel / sit"],
  siente: ["sente / sente-se", "feels / sit"],
  sientes: ["sentes", "you feel"],
  siete: ["sete", "seven"],
  siga: ["siga", "follow / go straight (formal)"],
  significa: ["significa", "means"],
  silencio: ["silêncio / mudo", "silence / mute"],
  sofía: ["Sofia (nome)", "proper name"],
  sol: ["sol", "sun"],
  soleada: ["ensolarada", "sunny (fem.)"],
  solo: ["só / apenas", "only / alone"],
  son: ["são", "are"],
  sonar: ["tocar / soar", "ring / sound"],
  sonó: ["tocou / soou", "rang / sounded"],
  sonora: ["sonora", "sound (fem.)"],
  soy: ["sou", "I am"],
  subamos: ["subamos", "let's go up / get on"],
  subir: ["subir / entrar", "go up / board"],
  subtítulos: ["legendas", "subtitles"],
  sudamérica: ["América do Sul", "South America"],
  sueldo: ["salário", "salary"],
  suerte: ["sorte", "luck"],
  sugieres: ["sugeres / você sugere", "you suggest"],
  supuesto: ["claro (por supuesto)", "of course"],
  tablas: ["tábuas / tábuas de frios", "boards / platters"],
  tal: ["tal", "such"],
  talla: ["tamanho (roupa)", "clothing size"],
  tapas: ["tapas (petiscos espanhóis)", "Spanish appetizers"],
  tarde: ["tarde", "afternoon / late"],
  tardes: ["tardes", "afternoons / evenings"],
  tarjeta: ["cartão", "card"],
  taza: ["xícara", "cup / mug"],
  té: ["chá", "tea"],
  teatro: ["teatro", "theater"],
  teléfono: ["telefone", "telephone"],
  temprano: ["cedo", "early"],
  tendrás: ["terás / você terá", "you will have"],
  tendría: ["teria", "would have"],
  tenga: ["tenha", "have (subjunctive)"],
  tengamos: ["tenhamos", "we have (subjunctive)"],
  tengas: ["tenhas", "you have (subjunctive)"],
  tengo: ["tenho", "I have"],
  terrible: ["terrível", "terrible"],
  tiempo: ["tempo", "time / weather"],
  tienda: ["loja", "shop / store"],
  tiene: ["tem", "has"],
  tienen: ["têm", "they have"],
  tienes: ["tens / você tem", "you have"],
  típico: ["típico", "typical"],
  tom: ["Tom (nome)", "proper name"],
  tomamos: ["tomamos", "we take / have"],
  toman: ["tomam", "they take / have"],
  tomar: ["tomar / pegar", "take / drink"],
  tomate: ["tomate", "tomato"],
  tome: ["tome", "take (formal/subj.)"],
  tomo: ["tomo", "I take / drink"],
  tostada: ["torrada", "toast"],
  trabajar: ["trabalhar", "work"],
  trabajé: ["trabalhei", "I worked"],
  trabajo: ["trabalho", "work / job"],
  trae: ["traz", "brings"],
  tranquila: ["tranquila", "calm (fem.)"],
  tranquilo: ["tranquilo", "calm (masc.)"],
  transporte: ["transporte", "transport"],
  treinta: ["trinta", "thirty"],
  tren: ["trem", "train"],
  tres: ["três", "three"],
  tuve: ["tive", "I had"],
  tuviste: ["tiveste / você teve", "you had"],
  uf: ["ufa", "phew"],
  último: ["último", "last"],
  últimos: ["últimos", "last (pl.)"],
  útil: ["útil", "useful"],
  va: ["vai", "goes"],
  vacaciones: ["férias", "vacation"],
  vale: ["certo / combinado / vale", "okay / worth"],
  vaso: ["copo", "glass (cup)"],
  veas: ["vejas", "you see (subjunctive)"],
  veinte: ["vinte", "twenty"],
  veinticinco: ["vinte e cinco", "twenty-five"],
  vemos: ["vemos", "we see"],
  ven: ["vem / veem", "come / they see"],
  vengas: ["venhas", "you come (subjunctive)"],
  ver: ["ver", "see"],
  verde: ["verde", "green"],
  verduras: ["verduras / legumes", "vegetables"],
  vi: ["vi", "I saw"],
  viajar: ["viajar", "travel"],
  viaje: ["viagem", "trip"],
  viejo: ["velho", "old"],
  viene: ["vem", "comes"],
  vienen: ["vêm", "they come"],
  viernes: ["sexta-feira", "Friday"],
  vino: ["vinho / veio", "wine / came"],
  visitaron: ["visitaram", "they visited"],
  vivir: ["viver / morar", "to live"],
  vivo: ["moro / vivo", "I live / alive"],
  volver: ["voltar", "return"],
  voy: ["vou", "I go"],
  vuelo: ["voo", "flight"],
  vuelta: ["volta", "return"],
  zapatos: ["sapatos", "shoes"],
  zumo: ["suco (Espanha)", "juice (Spain)"],
};

const FR_WORDS: Record<string, CompactWordTuple> = {
  // Articles, prepositions, pronouns, elisions, conjunctions
  a: ["tem", "has"],
  à: ["a / em / para", "to / at / in"],
  au: ["ao / no", "to the / at the (à + le)"],
  aux: ["aos / nos", "to the / at the (pl.)"],
  le: ["o", "the (masc.) / him / it"],
  la: ["a", "the (fem.) / her / it"],
  les: ["os / as", "the (pl.) / them"],
  un: ["um", "a / an (masc.)"],
  une: ["uma", "a / an (fem.)"],
  des: ["uns / umas / dos", "some / of the (pl.)"],
  du: ["do / um pouco de", "of the / some (de + le)"],
  de: ["de", "of / from"],
  dans: ["em / dentro de", "in / inside"],
  en: ["em / de", "in / by / some"],
  pour: ["para / por", "for / in order to"],
  par: ["por / com", "by / per"],
  avec: ["com", "with"],
  sans: ["sem", "without"],
  sur: ["sobre / em", "on / about"],
  sous: ["sob / embaixo de", "under"],
  devant: ["em frente a / diante de", "in front of"],
  depuis: ["desde / há", "since / for"],
  pendant: ["durante", "during"],
  avant: ["antes", "before"],
  après: ["depois", "after"],
  chez: ["na casa de / em", "at someone's place"],
  et: ["e", "and"],
  ou: ["ou", "or"],
  où: ["onde", "where"],
  mais: ["mas", "but"],
  cependant: ["no entanto / porém", "however"],
  si: ["se / tão", "if / so"],
  quand: ["quando", "when"],
  que: ["que", "that / what / than"],
  qui: ["quem / que", "who / which"],
  dont: ["cujo / do qual", "whose / of which"],
  je: ["eu", "I"],
  tu: ["tu / você", "you (informal)"],
  il: ["ele", "he / it"],
  elle: ["ela", "she"],
  on: ["a gente / nós", "one / we (informal)"],
  nous: ["nós", "we / us"],
  vous: ["você / vocês / o senhor", "you (formal/pl.)"],
  ils: ["eles", "they"],
  elles: ["elas", "they (fem.)"],
  me: ["me", "me / myself"],
  te: ["te", "you / yourself"],
  se: ["se", "oneself / themselves"],
  moi: ["eu / mim", "me"],
  toi: ["você / ti", "you"],
  mon: ["meu / minha", "my (masc.)"],
  ma: ["minha", "my (fem.)"],
  mes: ["meus / minhas", "my (pl.)"],
  ton: ["teu / tua", "your"],
  tes: ["teus / tuas", "your (pl.)"],
  son: ["seu / sua / dele / dela", "his / her"],
  ses: ["seus / suas", "his / her (pl.)"],
  notre: ["nosso / nossa", "our"],
  votre: ["seu / sua (formal)", "your (formal)"],
  leur: ["deles / delas / lhes", "their / to them"],
  leurs: ["seus / suas (deles)", "their (pl.)"],
  ce: ["este / esse / isso", "this / that"],
  cet: ["este (antes de vogal/h)", "this (before vowel)"],
  cette: ["esta / essa", "this / that (fem.)"],
  ces: ["estes / estas", "these / those"],
  ça: ["isso", "that / it"],
  quel: ["qual / que", "what / which (masc.)"],
  quelle: ["qual / que", "what / which (fem.)"],
  ne: ["não (1ª parte)", "negation particle"],
  pas: ["não (2ª parte) / passo", "not / step"],
  non: ["não", "no"],
  oui: ["sim", "yes"],
  y: ["lá / ali / nisso", "there"],
  tout: ["tudo / todo", "all / everything"],
  tous: ["todos", "all (masc. pl.)"],
  très: ["muito", "very"],
  trop: ["demais", "too much"],
  peu: ["pouco", "little"],
  beaucoup: ["muito", "a lot"],
  aussi: ["também", "also"],
  encore: ["ainda / mais", "still / again"],
  déjà: ["já", "already"],
  maintenant: ["agora", "now"],
  alors: ["então", "then / so"],
  ensuite: ["em seguida / depois", "next / then"],
  puis: ["depois / então", "then"],
  soudain: ["de repente", "suddenly"],
  vraiment: ["realmente / mesmo", "really"],
  parfaitement: ["perfeitamente", "perfectly"],
  heureusement: ["felizmente", "fortunately"],
  justement: ["justamente", "precisely"],
  sûrement: ["com certeza", "surely"],
  seulement: ["apenas / somente", "only"],

  // Elisions & hyphenated contractions
  "c'est": ["é / isso é", "it is"],
  "c'était": ["era / estava", "it was"],
  "n'est": ["não é", "is not"],
  "s'il": ["se (ele)", "if it / if he"],
  "s'est": ["se (auxiliar)", "oneself (past aux)"],
  "s'habille": ["veste-se", "gets dressed"],
  "m'appelle": ["chamo-me", "my name is"],
  "j'ai": ["eu tenho / eu (aux.)", "I have"],
  "j'allais": ["eu ia", "I was going"],
  "j'avais": ["eu tinha", "I had"],
  "j'habite": ["eu moro", "I live"],
  "j'hésite": ["estou em dúvida", "I hesitate"],
  "l'addition": ["a conta", "the check / bill"],
  "l'année": ["o ano", "the year"],
  "l'eau": ["a água", "the water"],
  "l'école": ["a escola", "the school"],
  "l'essayer": ["experimentá-lo(a)", "try it on"],
  "l'heure": ["a hora", "the time / hour"],
  "l'histoire": ["a história", "the story / history"],
  "l'hôtel": ["o hotel", "the hotel"],
  "d'accord": ["de acordo / combinado", "agreed / okay"],
  "d'aller": ["de ir", "to go"],
  "d'eau": ["de água", "of water"],
  "d'envoyer": ["de enviar", "to send"],
  "d'ici": ["daqui", "from here"],
  "d'orange": ["de laranja", "of orange"],
  "d'un": ["de um", "of a"],
  "qu'est-ce": ["o que é que", "what is"],
  "qu'on": ["que a gente", "that we"],
  "aujourd'hui": ["hoje", "today"],
  "aller-retour": ["ida e volta", "round trip"],
  "allez-vous": ["vai você / vão vocês", "do you go / are you"],
  "après-midi": ["tarde (período)", "afternoon"],
  "au-dessus": ["acima / por cima", "above"],
  "désirez-vous": ["o que deseja?", "would you like"],
  "est-il": ["ele é / está?", "is he / is it"],
  "excusez-moi": ["com licença / desculpe-me", "excuse me"],
  "fait-il": ["faz (clima)?", "does it make (weather)"],
  "faites-vous": ["você faz / fazem?", "do you do"],
  "partageons-le": ["vamos dividi-lo", "let's share it"],
  "pourriez-vous": ["poderia (você)?", "could you"],
  "puis-je": ["posso eu?", "may I"],
  "rendez-vous": ["encontro / compromisso", "appointment"],
  "reposez-vous": ["descanse", "rest (imperative)"],
  "parlez-vous": ["você fala?", "do you speak"],
  "voulez-vous": ["você quer?", "do you want"],
  "week-end": ["fim de semana", "weekend"],
  "vingt-cinq": ["vinte e cinco", "twenty-five"],
  "vieux-lyon": ["Vieux-Lyon (centro histórico)", "Old Lyon district"],
  "sacré-cœur": ["Basílica de Sacré-Cœur", "Sacré-Cœur Basilica"],

  // Course words & conjugated forms
  acheté: ["comprou / comprei", "bought"],
  achète: ["compra / compro", "buys / buy"],
  adapté: ["adaptado", "adapted"],
  adore: ["adoro / adora", "adore / love"],
  ah: ["ah", "ah"],
  aide: ["ajuda", "help"],
  aider: ["ajudar", "to help"],
  aime: ["amo / ama / gosto", "love / like"],
  aimer: ["amar / gostar", "to love / like"],
  aller: ["ir", "to go"],
  allé: ["ido / foi", "gone"],
  allés: ["foram", "gone (pl.)"],
  allez: ["vão / vai (você)", "you go"],
  allons: ["vamos", "let's go / we go"],
  amandes: ["amêndoas", "almonds"],
  ami: ["amigo", "friend (masc.)"],
  amie: ["amiga", "friend (fem.)"],
  amis: ["amigos", "friends"],
  amour: ["amor", "love"],
  appétit: ["apetite", "appetite"],
  arrêt: ["ponto / parada", "stop"],
  arrivée: ["chegada", "arrival"],
  arrivés: ["chegaram", "arrived (pl.)"],
  as: ["tens / você tem", "you have"],
  attend: ["espera", "waits"],
  attendaient: ["esperavam", "were waiting"],
  attends: ["espero / espera", "wait"],
  autre: ["outro(a)", "other"],
  autrefois: ["antigamente", "formerly"],
  avez: ["têm / você tem", "you have"],
  avis: ["opinião", "opinion"],
  avoir: ["ter", "to have"],
  avons: ["temos", "we have"],
  baguette: ["baguete", "French bread"],
  basilique: ["basílica", "basilica"],
  beau: ["bonito / bom (clima)", "handsome / nice"],
  belle: ["bonita / bela", "beautiful (fem.)"],
  beurre: ["manteiga", "butter"],
  bien: ["bem", "well / good"],
  bientôt: ["em breve / até logo", "soon"],
  billet: ["bilhete / passagem", "ticket"],
  billets: ["bilhetes / passagens", "tickets"],
  bistrot: ["bistrô", "small café/restaurant"],
  bleue: ["azul (fem.)", "blue (fem.)"],
  boire: ["beber", "to drink"],
  bois: ["bebo", "I drink"],
  bon: ["bom", "good"],
  bonjour: ["bom dia / olá", "hello / good day"],
  bonne: ["boa", "good (fem.)"],
  bonsoir: ["boa noite (ao chegar)", "good evening"],
  bord: ["beira / margem", "edge / shore"],
  boulangerie: ["padaria", "bakery"],
  boulangère: ["padeira", "baker (fem.)"],
  brésilien: ["brasileiro", "Brazilian (masc.)"],
  brésilienne: ["brasileira", "Brazilian (fem.)"],
  brioche: ["brioche", "sweet French bread"],
  bu: ["bebeu / bebido", "drunk (participle)"],
  bureau: ["escritório", "office / desk"],
  café: ["café", "coffee / café"],
  cafés: ["cafés", "coffees"],
  calme: ["calmo(a) / tranquilo(a)", "calm"],
  carte: ["cardápio / cartão", "menu / card"],
  central: ["central", "central"],
  chambre: ["quarto", "room"],
  chaud: ["quente / calor", "hot / warm"],
  chauds: ["quentes", "hot (pl.)"],
  chaussures: ["sapatos", "shoes"],
  cher: ["caro / querido", "expensive / dear"],
  cherche: ["procura / procuro", "looks for"],
  chien: ["cachorro", "dog"],
  chocolat: ["chocolate", "chocolate"],
  chose: ["coisa", "thing"],
  chouette: ["legal / bacana", "cool / nice"],
  cinéma: ["cinema", "cinema"],
  cinq: ["cinco", "five"],
  claire: ["Claire (nome) / clara", "Claire / clear"],
  clé: ["chave", "key"],
  cœur: ["coração", "heart"],
  combien: ["quanto", "how much / how many"],
  commence: ["começa", "starts"],
  comment: ["como", "how"],
  comprends: ["entendo / entende", "understand"],
  compte: ["conta / relatório", "account / report"],
  concert: ["concerto / show", "concert"],
  confiture: ["geleia", "jam"],
  confortable: ["confortável", "comfortable"],
  continuez: ["continue", "continue"],
  couche: ["deito-me (se coucher)", "goes to bed"],
  coup: ["golpe / pancada / lance", "blow / hit"],
  courage: ["coragem / força", "courage"],
  cours: ["aula / curso", "class / course"],
  coûte: ["custa", "costs"],
  croissant: ["croissant", "croissant"],
  croissants: ["croissants", "croissants"],
  culture: ["cultura", "culture"],
  culturelle: ["cultural (fem.)", "cultural (fem.)"],
  décidé: ["decidido / decidiu", "decided"],
  déjeuner: ["almoço / almoçar", "lunch"],
  délai: ["prazo", "deadline"],
  délicieux: ["delicioso", "delicious"],
  demain: ["amanhã", "tomorrow"],
  demande: ["pede / peço", "asks"],
  demander: ["pedir / perguntar", "to ask"],
  demandons: ["pedimos / perguntemos", "we ask / let's ask"],
  dernier: ["último", "last"],
  descendus: ["desceram", "got off / went down"],
  désirez: ["deseja", "you wish / want"],
  deux: ["dois / duas", "two"],
  dimanche: ["domingo", "Sunday"],
  dit: ["diz / disse", "says / said"],
  dix: ["dez", "ten"],
  docteur: ["médico(a)", "doctor"],
  dossier: ["arquivo / pasta", "folder / file"],
  douces: ["suaves / doces (fem. pl.)", "mild / sweet"],
  douche: ["banho / chuveiro", "shower"],
  droit: ["reto / direito", "straight / right"],
  droite: ["direita", "right side"],
  écharpe: ["cachecol / echarpe", "scarf"],
  émouvante: ["emocionante (fem.)", "moving / touching"],
  enchanté: ["muito prazer (masc.)", "nice to meet you"],
  enchantée: ["muito prazer (fem.)", "nice to meet you (fem.)"],
  ensemble: ["juntos", "together"],
  entrent: ["entram", "they enter"],
  envoie: ["envia / envio", "sends"],
  envoyer: ["enviar", "to send"],
  équipe: ["equipe", "team"],
  es: ["és / você é", "you are"],
  escapade: ["escapada / passeio curto", "short getaway"],
  est: ["é / está", "is"],
  était: ["era / estava", "was"],
  été: ["verão / sido", "summer / been"],
  êtes: ["são / estão / você é", "you are"],
  étions: ["éramos / estávamos", "we were"],
  eu: ["tido / teve", "had (participle)"],
  euros: ["euros", "euros"],
  faisait: ["fazia", "was doing / weather"],
  fait: ["faz / feito", "does / made"],
  fatigués: ["cansados", "tired (pl.)"],
  faut: ["é preciso (il faut)", "must / is needed"],
  fenêtre: ["janela", "window"],
  fièvre: ["febre", "fever"],
  film: ["filme", "movie"],
  fin: ["fim", "end"],
  fini: ["terminado / terminou", "finished"],
  finir: ["terminar", "to finish"],
  fois: ["vez", "time (occurrence)"],
  fraîche: ["fresca", "fresh (fem.)"],
  français: ["francês", "French"],
  française: ["francesa", "French (fem.)"],
  froid: ["frio", "cold"],
  fromage: ["queijo", "cheese"],
  gare: ["estação (de trem)", "train station"],
  gâteau: ["bolo", "cake"],
  gauche: ["esquerda", "left"],
  génial: ["genial / ótimo", "great"],
  gorge: ["garganta", "throat"],
  grand: ["grande", "big / tall"],
  habite: ["mora / moro", "lives / live"],
  hâte: ["pressa / ansiedade (avoir hâte)", "eager / haste"],
  heure: ["hora", "hour / time"],
  heures: ["horas", "hours"],
  hier: ["ontem", "yesterday"],
  huit: ["oito", "eight"],
  hum: ["hum", "hmm"],
  idée: ["ideia", "idea"],
  inclus: ["incluído", "included"],
  inoubliable: ["inesquecível", "unforgettable"],
  jeudi: ["quinta-feira", "Thursday"],
  jeune: ["jovem", "young"],
  jeunes: ["jovens", "young (pl.)"],
  jouions: ["jogávamos / brincávamos", "we used to play"],
  journée: ["dia (duração)", "daytime / day"],
  journées: ["dias", "days"],
  jours: ["dias", "days"],
  jus: ["suco", "juice"],
  juste: ["apenas / justo", "just"],
  lait: ["leite", "milk"],
  latin: ["latino", "Latin"],
  lendemain: ["dia seguinte", "next day"],
  leo: ["Leo (nome)", "proper name"],
  lève: ["levanto / levanta", "gets up"],
  levé: ["levantado / levantou", "got up"],
  librairie: ["livraria", "bookstore"],
  libre: ["livre", "free"],
  ligne: ["linha", "line"],
  lire: ["ler", "to read"],
  littéraire: ["literário(a)", "literary"],
  livre: ["livro", "book"],
  loin: ["longe", "far"],
  longues: ["longas", "long (fem. pl.)"],
  louvre: ["Louvre (museu em Paris)", "Louvre Museum"],
  lu: ["lido / leu", "read (participle)"],
  lucas: ["Lucas (nome)", "proper name"],
  lyon: ["Lyon (cidade francesa)", "French city"],
  madame: ["senhora", "madam / Mrs."],
  magnifique: ["magnífico(a) / lindo(a)", "magnificent"],
  maison: ["casa", "house / home"],
  mal: ["dor / mal", "pain / badly"],
  mange: ["come / como", "eats / eat"],
  mangé: ["comido / comeu", "ate"],
  mangeons: ["comemos", "we eat"],
  manteau: ["casaco", "coat"],
  marché: ["mercado / feira", "market"],
  marseille: ["Marselha", "Marseille"],
  matin: ["manhã", "morning"],
  matins: ["manhãs", "mornings"],
  maya: ["Maya (nome)", "proper name"],
  médicament: ["remédio / medicamento", "medicine"],
  merci: ["obrigado(a)", "thank you"],
  message: ["mensagem", "message"],
  métro: ["metrô", "subway"],
  midi: ["meio-dia", "noon"],
  mieux: ["melhor", "better"],
  minutes: ["minutos", "minutes"],
  mois: ["mês / meses", "month / months"],
  monde: ["mundo / gente", "world / people"],
  monsieur: ["senhor", "sir / Mr."],
  monter: ["subir / entrar", "go up / get on"],
  montmartre: ["Montmartre (bairro de Paris)", "Paris district"],
  moyenne: ["média", "average / medium"],
  musée: ["museu", "museum"],
  neuf: ["nove / novo", "nine / new"],
  nouveau: ["novo(a)", "new"],
  nuits: ["noites", "nights"],
  numéro: ["número", "number"],
  oh: ["oh", "oh"],
  ont: ["têm", "they have"],
  ordonnance: ["receita médica", "prescription"],
  ouf: ["ufa", "phew"],
  ouvre: ["abre", "opens"],
  paie: ["paga / pago", "pays / pay"],
  pain: ["pão", "bread"],
  panneau: ["placa / painel", "sign"],
  parc: ["parque", "park"],
  pardon: ["perdão / desculpe", "pardon / sorry"],
  parfait: ["perfeito", "perfect"],
  paris: ["Paris", "Paris"],
  parle: ["fala / falo", "speaks / speak"],
  parler: ["falar", "to speak"],
  partager: ["compartilhar", "to share"],
  parti: ["partiu / foi embora", "left (masc.)"],
  partie: ["parte / partiu (fem.)", "part / left (fem.)"],
  passé: ["passado / passou", "past / spent"],
  passée: ["passada / passou (fem.)", "spent (fem.)"],
  passées: ["passadas", "spent (fem. pl.)"],
  passer: ["passar", "pass / spend"],
  passeport: ["passaporte", "passport"],
  payer: ["pagar", "to pay"],
  pense: ["pensa / penso", "thinks / think"],
  penses: ["pensas / você pensa", "you think"],
  perdu: ["perdido", "lost"],
  personnes: ["pessoas", "people"],
  petit: ["pequeno", "small (masc.)"],
  petite: ["pequena", "small (fem.)"],
  petites: ["pequenas", "small (fem. pl.)"],
  peut: ["pode", "can / may"],
  peux: ["posso / pode", "can (1st/2nd sg.)"],
  pharmacie: ["farmácia", "pharmacy"],
  pied: ["pé", "foot"],
  place: ["lugar / praça", "seat / square"],
  places: ["lugares / assentos", "seats / places"],
  plaisir: ["prazer", "pleasure"],
  plaît: ["agrada (s'il vous plaît)", "pleases"],
  plan: ["mapa / plano", "map / plan"],
  pleut: ["chove", "it rains"],
  pleuvait: ["chovia", "it was raining"],
  pointure: ["número (de calçado)", "shoe size"],
  pommes: ["maçãs", "apples"],
  porte: ["porta / usa (roupa)", "door / wears"],
  portugais: ["português", "Portuguese"],
  prendre: ["pegar / tomar", "to take"],
  prends: ["pego / tomo", "take"],
  prenez: ["pegue / tome", "you take"],
  prépare: ["prepara / preparo", "prepares"],
  préparé: ["preparado / preparou", "prepared"],
  préparez: ["preparem / prepare", "you prepare"],
  préparons: ["preparamos / vamos preparar", "we prepare"],
  près: ["perto", "near"],
  préféré: ["preferido", "favorite"],
  prêt: ["pronto", "ready"],
  printemps: ["primavera", "spring"],
  pris: ["pegou / tomou", "took / taken"],
  prix: ["preço", "price"],
  prochain: ["próximo", "next (masc.)"],
  prochaine: ["próxima", "next (fem.)"],
  programme: ["programa", "program / schedule"],
  projet: ["projeto", "project"],
  pull: ["suéter / blusa", "sweater"],
  quai: ["plataforma (de trem)", "train platform"],
  quarante: ["quarenta", "forty"],
  quartier: ["bairro", "district / neighborhood"],
  quatorze: ["catorze", "fourteen"],
  quatre: ["quatro", "four"],
  quinze: ["quinze", "fifteen"],
  rapide: ["rápido", "fast"],
  ravis: ["encantados / muito felizes", "delighted (pl.)"],
  réalisateur: ["diretor (de cinema)", "film director"],
  regarde: ["olha / olhe", "look / watch"],
  regardez: ["olhe / olhem", "look (pl./formal)"],
  remercie: ["agradeço / agradece", "thank"],
  rendu: ["relatório (compte rendu) / devolvido", "report / returned"],
  rentrée: ["voltou (fem.)", "returned (fem.)"],
  rentrés: ["voltaram", "returned (pl.)"],
  repas: ["refeição", "meal"],
  repose: ["descansa", "rests"],
  reposée: ["descansada / descansou (fem.)", "rested (fem.)"],
  reposons: ["descansamos", "we rest"],
  réservation: ["reserva", "reservation"],
  réservent: ["reservam", "they reserve"],
  respecter: ["respeitar", "to respect"],
  restaurant: ["restaurante", "restaurant"],
  reste: ["fica / fico", "stays / stay"],
  retrouve: ["encontra / reencontra", "meets again"],
  retrouvent: ["encontram-se", "they meet"],
  réunion: ["reunião", "meeting"],
  réunions: ["reuniões", "meetings"],
  réveille: ["acorda / acordo", "wakes up"],
  réveillé: ["acordado / acordou", "woke up"],
  revoir: ["rever / até logo", "see again"],
  rien: ["nada", "nothing"],
  roman: ["romance (livro)", "novel"],
  rue: ["rua", "street"],
  sac: ["bolsa / sacola", "bag"],
  salut: ["oi / tchau (informal)", "hi / bye"],
  samedi: ["sábado", "Saturday"],
  scène: ["cena / palco", "scene / stage"],
  seine: ["Sena (rio de Paris)", "Seine River"],
  séjour: ["estadia", "stay"],
  semaine: ["semana", "week"],
  sept: ["sete", "seven"],
  six: ["seis", "six"],
  soir: ["noite", "evening"],
  soirée: ["noite / evento noturno", "evening"],
  soleil: ["sol", "sun"],
  sommes: ["somos / estamos", "we are"],
  sont: ["são / estão", "they are"],
  sort: ["sai", "goes out"],
  sortent: ["saem", "they go out"],
  sourire: ["sorriso / sorrir", "smile"],
  sourit: ["sorri", "smiles"],
  souviens: ["lembro (me souviens)", "remember"],
  stand: ["estande / barraca", "booth / stall"],
  station: ["estação (de metrô)", "metro station"],
  sucre: ["açúcar", "sugar"],
  suis: ["sou / estou", "I am"],
  super: ["ótimo / super", "super / great"],
  table: ["mesa", "table"],
  taille: ["tamanho (roupa)", "size"],
  tard: ["tarde", "late"],
  temps: ["tempo / clima", "time / weather"],
  tête: ["cabeça", "head"],
  thé: ["chá", "tea"],
  tisane: ["chá de ervas / infusão", "herbal tea"],
  tom: ["Tom (nome)", "proper name"],
  tôt: ["cedo", "early"],
  touriste: ["turista", "tourist"],
  tournez: ["vire / virem", "turn"],
  tourné: ["virou / filmado", "turned / filmed"],
  train: ["trem", "train"],
  trajet: ["trajeto / percurso", "journey / commute"],
  travailler: ["trabalhar", "to work"],
  trente: ["trinta", "thirty"],
  trinquent: ["brindam", "they clink glasses"],
  trois: ["três", "three"],
  trouve: ["encontra / acha", "finds"],
  trouver: ["encontrar", "to find"],
  trouves: ["achas / você encontra", "you find"],
  utile: ["útil", "useful"],
  va: ["vai", "goes"],
  vacances: ["férias", "vacation"],
  vais: ["vou", "I go"],
  valise: ["mala", "suitcase"],
  valises: ["malas", "suitcases"],
  vendeur: ["vendedor", "salesperson"],
  vendredi: ["sexta-feira", "Friday"],
  ventre: ["barriga", "belly / stomach"],
  verre: ["copo", "glass"],
  vert: ["verde", "green"],
  veste: ["jaqueta / casaco", "jacket"],
  vêtements: ["roupas", "clothes"],
  veux: ["quero / quer", "want"],
  ville: ["cidade", "city"],
  vingt: ["vinte", "twenty"],
  visité: ["visitou / visitei", "visited"],
  visiter: ["visitar", "to visit"],
  visitons: ["visitamos", "we visit"],
  vite: ["rápido / depressa", "quickly"],
  vitrine: ["vitrine", "shop window"],
  voici: ["aqui está", "here is"],
  voilà: ["ali está / pronto", "there is"],
  voir: ["ver", "to see"],
  voit: ["vê", "sees"],
  voudrais: ["gostaria", "would like"],
  voyage: ["viagem", "trip"],
  voyageurs: ["viajantes", "travelers"],
  vrai: ["verdade / verdadeiro", "true"],
  vu: ["visto / viu", "seen / saw"],
  vue: ["vista", "view"],
};

const JA_WORDS: Record<string, CompactJaTuple> = {
  // Particles & grammatical markers
  は: ["partícula de tópico", "topic marker", "wa"],
  が: ["partícula de sujeito", "subject marker", "ga"],
  を: ["partícula de objeto direto", "direct object marker", "o"],
  に: ["em / para / às (ou número 2)", "in / at / to (or two)", "ni"],
  で: ["em (local de ação) / de (meio)", "at / by means of", "de"],
  へ: ["para / em direção a", "toward / to", "e"],
  と: ["e / com / citação", "and / with / quote", "to"],
  の: ["de / posse / conexão", "of / possessive", "no"],
  も: ["também", "also / too", "mo"],
  か: ["partícula de pergunta", "question marker", "ka"],
  ね: ["né? / não é?", "right? / isn't it?", "ne"],
  よ: ["ênfase (sabe / viu)", "emphasis (you know)", "yo"],
  な: ["ligação de adjetivo -na", "na-adjective linker", "na"],
  から: ["de / desde / porque", "from / because", "kara"],
  まで: ["até", "until / up to", "made"],
  より: ["do que (comparação)", "than", "yori"],
  とも: ["ambos (futari tomo)", "both / together", "tomo"],
  んです: ["explicação / ênfase", "explanatory ending", "n desu"],
  んですよ: ["é que... (ênfase)", "explanatory (you know)", "n desu yo"],
  ですが: ["é... mas / porém", "is... but", "desu ga"],
  でも: ["mas / porém", "but / however", "demo"],
  それから: ["depois disso / e então", "after that / and then", "sorekara"],
  さあ: ["bem / vamos lá", "well / come on", "sā"],
  わあ: ["uau!", "wow!", "wā"],
  あ: ["ah!", "ah!", "a"],
  ええ: ["sim (suave)", "yes", "ē"],
  はい: ["sim / pois não", "yes / here", "hai"],
  いいえ: ["não", "no", "iie"],
  ぜひ: ["com certeza / claro!", "by all means / definitely", "zehi"],
  どうぞ: ["aqui está / por favor", "here you go / please", "dōzo"],
  こちら: ["este lado / aqui (polido)", "this way / here", "kochira"],
  ここ: ["aqui", "here", "koko"],
  そこ: ["aí", "there", "soko"],
  あそこ: ["ali / lá", "over there", "asoko"],
  どこ: ["onde", "where", "doko"],
  これ: ["isto", "this", "kore"],
  この: ["este / esta", "this (+ noun)", "kono"],
  その: ["esse / essa", "that (+ noun)", "sono"],
  あの: ["aquele / aquela", "that over there", "ano"],
  どちら: ["qual (entre dois)", "which one", "dochira"],
  何: ["o quê / qual", "what", "nani"],
  何か: ["algo / alguma coisa", "something", "nanika"],

  // Polite greetings & set phrases
  おはようございます: ["bom dia (educado)", "good morning (polite)", "ohayō gozaimasu"],
  おはよう: ["bom dia (casual)", "good morning", "ohayō"],
  こんにちは: ["olá / boa tarde", "hello / good afternoon", "konnichiwa"],
  こんばんは: ["boa noite (ao chegar)", "good evening", "konbanwa"],
  さようなら: ["adeus / até logo", "goodbye", "sayōnara"],
  おやすみなさい: ["boa noite (ao dormir)", "good night", "oyasuminasai"],
  はじめまして: ["muito prazer (1ª vez)", "nice to meet you", "hajimemashite"],
  よろしくおねがいします: ["muito prazer / conto com você", "pleased to meet you", "yoroshiku onegaishimasu"],
  よろしくお願いします: ["conto com você / prazer formal", "pleased to meet you", "yoroshiku onegaishimasu"],
  よろしく: ["prazer / conto com você", "best regards", "yoroshiku"],
  おねがいします: ["por favor (pedido cortês)", "please (request)", "onegaishimasu"],
  お願いします: ["por favor (pedido cortês)", "please (request)", "onegaishimasu"],
  すみません: ["com licença / desculpe", "excuse me / sorry", "sumimasen"],
  ごめんなさい: ["me desculpe (pessoal)", "I'm sorry", "gomen nasai"],
  ありがとうございます: ["muito obrigado(a)", "thank you very much", "arigatō gozaimasu"],
  ありがとう: ["obrigado(a)", "thank you", "arigatō"],
  どういたしまして: ["de nada", "you're welcome", "dōitashimashite"],
  いただきます: ["obrigado pela refeição (antes de comer)", "let's eat / bon appétit", "itadakimasu"],
  ごちそうさまでした: ["obrigado pela refeição (ao terminar)", "thank you for the meal", "gochisōsama deshita"],
  いらっしゃいませ: ["sejam bem-vindos! (em lojas)", "welcome! (in shop)", "irasshaimase"],
  ようこそ: ["bem-vindo(a)", "welcome", "yōkoso"],
  お先に: ["antes / com licença (ao sair)", "excuse me (leaving first)", "osaki ni"],
  失礼します: ["com licença (formal)", "excuse me (polite)", "shitsurei shimasu"],
  お疲れ様: ["bom trabalho / obrigado pelo esforço", "good work", "otsukaresama"],
  おつかれさま: ["bom trabalho", "good work", "otsukaresama"],
  また: ["de novo / até mais", "again", "mata"],
  またね: ["até mais!", "see you!", "mata ne"],

  // Pronouns, people, names, places
  わたし: ["eu", "I / me", "watashi"],
  私: ["eu", "I / me", "watashi"],
  ぼく: ["eu (masculino casual)", "I (male casual)", "boku"],
  さん: ["Sr. / Sra. (sufixo educado) / três (3)", "Mr. / Ms. (or three)", "-san / san"],
  クレア: ["Claire (nome)", "Claire", "Kurea"],
  トム: ["Tom (nome)", "Tom", "Tomu"],
  マヤ: ["Maya (nome)", "Maya", "Maya"],
  レオ: ["Leo (nome)", "Leo", "Reo"],
  たなか: ["Tanaka (sobrenome)", "Tanaka", "Tanaka"],
  ブラジルじん: ["brasileiro(a)", "Brazilian", "Burajiru-jin"],
  ブラジル: ["Brasil", "Brazil", "Burajiru"],
  にほんじん: ["japonês / japonesa", "Japanese person", "Nihon-jin"],
  にほんご: ["língua japonesa", "Japanese language", "nihongo"],
  日本語: ["língua japonesa", "Japanese language", "nihongo"],
  にほん: ["Japão", "Japan", "Nihon"],
  日本: ["Japão", "Japan", "Nihon"],
  東京: ["Tóquio", "Tokyo", "Tōkyō"],
  渋谷: ["Shibuya (bairro de Tóquio)", "Shibuya", "Shibuya"],
  京都: ["Quioto", "Kyoto", "Kyōto"],
  浅草: ["Asakusa (bairro histórico)", "Asakusa", "Asakusa"],
  箱根: ["Hakone (região termal)", "Hakone", "Hakone"],
  がくせい: ["estudante", "student", "gakusei"],
  二人: ["duas pessoas / os dois", "two people", "futari"],
  三人: ["três pessoas / os três", "three people", "sannin"],
  みんな: ["todos / todo mundo", "everyone", "minna"],

  // Copula & existence verbs
  です: ["é / sou / está (polido)", "is / am / are", "desu"],
  でした: ["era / estava / foi (polido)", "was / were", "deshita"],
  あります: ["há / tem / existe (coisas)", "there is / have", "arimasu"],
  ある: ["haver / existir / ter (coisas)", "exist / have (inanimate)", "aru"],
  います: ["está / há (pessoas/animais)", "is / exists (animate)", "imasu"],

  // Numbers, counters, time
  いち: ["um (1)", "one", "ichi"],
  ひゃく: ["cem (100)", "hundred", "hyaku"],
  ごじゅう: ["cinquenta (50)", "fifty", "gojū"],
  にひゃく: ["duzentos (200)", "two hundred", "nihyaku"],
  えん: ["iene (moeda)", "yen", "en"],
  ひとつ: ["uma unidade (geral)", "one (general)", "hitotsu"],
  ふたつ: ["duas unidades (geral)", "two (general)", "futatsu"],
  みっつ: ["três unidades (geral)", "three (general)", "mittsu"],
  いちまい: ["um (item plano: bilhete)", "one (flat object)", "ichimai"],
  一枚: ["um (item plano: bilhete)", "one (flat object)", "ichimai"],
  にまい: ["dois (itens planos)", "two (flat objects)", "nimai"],
  二枚: ["dois (itens planos)", "two (flat objects)", "nimai"],
  十六番: ["número 16 (plataforma)", "number 16", "jūrokuban"],
  五番: ["número 5", "number 5", "goban"],
  一番: ["número um / o mais", "number one / most", "ichiban"],
  いま: ["agora", "now", "ima"],
  なんじ: ["que horas", "what time", "nanji"],
  いちじ: ["uma hora (1:00)", "one o'clock", "ichiji"],
  さんじ: ["três horas (3:00)", "three o'clock", "sanji"],
  三時: ["três horas (3:00)", "three o'clock", "sanji"],
  よじ: ["quatro horas (4:00)", "four o'clock", "yoji"],
  五時: ["cinco horas (5:00)", "five o'clock", "goji"],
  七時: ["sete horas (7:00)", "seven o'clock", "shichiji"],
  八時: ["oito horas (8:00)", "eight o'clock", "hachiji"],
  九時: ["nove horas (9:00)", "nine o'clock", "kuji"],
  十時: ["dez horas (10:00)", "ten o'clock", "jūji"],
  はん: ["e meia (:30)", "half past", "han"],
  ごご: ["tarde / noite (PM)", "afternoon / PM", "gogo"],
  ごぜん: ["manhã (AM)", "morning / AM", "gozen"],
  朝: ["manhã", "morning", "asa"],
  昼: ["meio-dia / tarde", "noon / daytime", "hiru"],
  夜: ["noite", "night", "yoru"],
  夜空: ["céu noturno", "night sky", "yozora"],
  昨日: ["ontem", "yesterday", "kinō"],
  きのう: ["ontem", "yesterday", "kinō"],
  今日: ["hoje", "today", "kyō"],
  先週: ["semana passada", "last week", "senshū"],
  来年: ["ano que vem", "next year", "rainen"],
  毎朝: ["todas as manhãs", "every morning", "maiasa"],
  まいあさ: ["todas as manhãs", "every morning", "maiasa"],
  毎日: ["todos os dias", "every day", "mainichi"],
  さっき: ["há pouco / agora mesmo", "a little while ago", "sakki"],
  一日: ["um dia (inteiro)", "one day", "ichinichi"],
  時間どおり: ["no horário / pontualmente", "on time", "jikan dōri"],

  // Food, drink, café, shopping
  みず: ["água", "water", "mizu"],
  おちゃ: ["chá verde", "green tea", "ocha"],
  お茶: ["chá verde", "green tea", "ocha"],
  すし: ["sushi", "sushi", "sushi"],
  ラーメン: ["ramen (macarrão japonês)", "ramen", "rāmen"],
  ごはん: ["arroz cozido / refeição", "cooked rice / meal", "gohan"],
  朝ごはん: ["café da manhã", "breakfast", "asagohan"],
  昼ごはん: ["almoço", "lunch", "hirugohan"],
  晩ごはん: ["jantar", "dinner", "bangohan"],
  ばんごはん: ["jantar", "dinner", "bangohan"],
  みそしる: ["sopa de missô", "miso soup", "misoshiru"],
  みそ: ["missô (pasta de soja)", "miso", "miso"],
  さかな: ["peixe", "fish", "sakana"],
  にく: ["carne", "meat", "niku"],
  コーヒー: ["café", "coffee", "kōhī"],
  カフェ: ["cafeteria / café", "café", "kafe"],
  りんご: ["maçã", "apple", "ringo"],
  メニュー: ["cardápio", "menu", "menyū"],
  ケーキ: ["bolo", "cake", "kēki"],
  ジュース: ["suco", "juice", "jūsu"],
  パン: ["pão", "bread", "pan"],
  ミルク: ["leite", "milk", "miruku"],
  ビール: ["cerveja", "beer", "bīru"],
  やきとり: ["yakitori (espetinho de frango)", "grilled chicken skewers", "yakitori"],
  ていしょく: ["prato completo (refeição)", "set meal", "teishoku"],
  たまご: ["ovo", "egg", "tamago"],
  おにぎり: ["onigiri (bolinho de arroz)", "rice ball", "onigiri"],
  たこ焼き: ["takoyaki (bolinho de polvo)", "octopus balls", "takoyaki"],
  かき氷: ["raspadinha japonesa (doce)", "shaved ice dessert", "kakigōri"],
  抹茶: ["matchá (chá verde em pó)", "matcha", "matcha"],
  パフェ: ["parfait (taça de sorvete/doce)", "parfait", "pafe"],
  レストラン: ["restaurante", "restaurant", "resutoran"],
  おすすめ: ["recomendação (da casa)", "recommendation", "osusume"],
  おかいけい: ["a conta", "the check / bill", "okaikei"],
  チップ: ["gorjeta", "tip (gratuity)", "chippu"],
  カード: ["cartão", "card", "kādo"],
  げんきん: ["dinheiro em espécie", "cash", "genkin"],
  レシート: ["recibo / nota fiscal", "receipt", "reshīto"],
  おつり: ["troco", "change (money)", "otsuri"],
  ふくろ: ["sacola", "bag", "fukuro"],
  ぜんぶで: ["no total", "in total", "zenbu de"],
  コンビニ: ["loja de conveniência", "convenience store", "konbini"],
  ポストカード: ["cartão-postal", "postcard", "posutokādo"],
  おみやげ: ["lembrancinha / souvenir", "souvenir", "omiyage"],
  お土産: ["lembrancinha / souvenir", "souvenir", "omiyage"],
  屋台: ["barraca (de comida)", "food stall", "yatai"],
  店: ["loja / estabelecimento", "shop", "mise"],
  お店: ["loja / estabelecimento", "shop (polite)", "omise"],
  屋: ["loja / casa de...", "shop suffix", "-ya"],
  売店: ["quiosque / banca", "stand / kiosk", "baiten"],

  // Places, travel, directions, hotel, culture
  旅館: ["ryokan (pousada tradicional)", "traditional inn", "ryokan"],
  ホテル: ["hotel", "hotel", "hoteru"],
  駅: ["estação", "station", "eki"],
  えき: ["estação", "station", "eki"],
  電車: ["trem", "train", "densha"],
  新幹線: ["trem-bala (Shinkansen)", "bullet train", "Shinkansen"],
  しんかんせん: ["trem-bala (Shinkansen)", "bullet train", "Shinkansen"],
  地下鉄: ["metrô", "subway", "chikatetsu"],
  バス: ["ônibus", "bus", "basu"],
  乗り場: ["plataforma de embarque", "boarding platform", "noriba"],
  切符売り場: ["bilheteria", "ticket counter", "kippu uriba"],
  切符: ["bilhete / passagem", "ticket", "kippu"],
  きっぷ: ["bilhete / passagem", "ticket", "kippu"],
  自由席: ["assento livre", "non-reserved seat", "jiyūseki"],
  指定席: ["assento reservado", "reserved seat", "shiteiseki"],
  片道: ["só ida", "one-way", "katamichi"],
  案内: ["informação / orientação", "guidance / info", "annai"],
  予約: ["reserva", "reservation", "yoyaku"],
  ご予約: ["reserva (polido)", "reservation (polite)", "goyoyaku"],
  よやく: ["reserva", "reservation", "yoyaku"],
  部屋: ["quarto", "room", "heya"],
  鍵: ["chave", "key", "kagi"],
  パスポート: ["passaporte", "passport", "pasupōto"],
  二階: ["segundo andar", "second floor", "nikai"],
  右: ["direita", "right", "migi"],
  左: ["esquerda", "left", "hidari"],
  ひだり: ["esquerda", "left", "hidari"],
  まっすぐ: ["reto / em frente", "straight ahead", "massugu"],
  近く: ["perto / proximidades", "nearby", "chikaku"],
  ちかく: ["perto / proximidades", "nearby", "chikaku"],
  出口: ["saída", "exit", "deguchi"],
  前: ["frente", "front", "mae"],
  通り: ["rua / avenida", "street", "tōri"],
  外: ["lado de fora", "outside", "soto"],
  雨: ["chuva", "rain", "ame"],
  地図: ["mapa", "map", "chizu"],
  お寺: ["templo budista", "Buddhist temple", "otera"],
  庭: ["jardim", "garden", "niwa"],
  神社: ["santuário xintoísta", "Shinto shrine", "jinja"],
  温泉: ["águas termais (onsen)", "hot spring", "onsen"],
  おんせん: ["águas termais (onsen)", "hot spring", "onsen"],
  桜: ["flor de cerejeira (sakura)", "cherry blossom", "sakura"],
  さくら: ["flor de cerejeira (sakura)", "cherry blossom", "sakura"],
  春: ["primavera", "spring", "haru"],
  夏: ["verão", "summer", "natsu"],
  秋: ["outono", "autumn", "aki"],
  あき: ["outono", "autumn", "aki"],
  冬: ["inverno", "winter", "fuyu"],
  季節: ["estação (do ano)", "season", "kisetsu"],
  夏祭り: ["festival de verão", "summer festival", "natsumatsuri"],
  花火: ["fogos de artifício", "fireworks", "hanabi"],
  浴衣: ["yukata (quimono de verão)", "summer kimono", "yukata"],
  お参り: ["visita / prece (no santuário)", "shrine visit", "omairi"],
  思い出: ["lembrança / memória", "memory", "omoide"],
  おもいで: ["lembrança / memória", "memory", "omoide"],
  旅: ["viagem / jornada", "journey", "tabi"],
  旅行: ["viagem", "travel / trip", "ryokō"],

  // Everyday nouns, adjectives, adverbs
  おなまえ: ["nome (polido)", "name (polite)", "onamae"],
  お名前: ["nome (polido)", "name (polite)", "onamae"],
  名前: ["nome", "name", "namae"],
  勉強: ["estudo", "study", "benkyō"],
  音楽: ["música", "music", "ongaku"],
  おんがく: ["música", "music", "ongaku"],
  料理: ["culinária / prato", "cuisine / dish", "ryōri"],
  写真: ["fotografia / foto", "photo", "shashin"],
  映画: ["filme", "movie", "eiga"],
  本: ["livro", "book", "hon"],
  ページ: ["página", "page", "pēji"],
  スポーツ: ["esportes", "sports", "supōtsu"],
  趣味: ["hobby / passatempo", "hobby", "shumi"],
  学校: ["escola", "school", "gakkō"],
  仕事: ["trabalho", "work / job", "shigoto"],
  お仕事: ["trabalho (polido)", "work (polite)", "oshigoto"],
  会社: ["empresa", "company", "kaisha"],
  会議: ["reunião", "meeting", "kaigi"],
  所: ["lugar", "place", "tokoro"],
  ほう: ["lado / alternativa / opção", "side / alternative", "hō"],
  そう: ["assim / desse jeito", "so / that way", "sō"],
  笑顔: ["rosto sorridente / sorriso", "smiling face", "egao"],
  気持ち: ["sentimento / sensação", "feeling", "kimochi"],
  下: ["embaixo / sob", "under / below", "shita"],
  おいしい: ["delicioso", "delicious", "oishii"],
  あつい: ["quente", "hot", "atsui"],
  つめたい: ["gelado / frio", "cold (drink/touch)", "tsumetai"],
  冷たい: ["gelado / frio", "cold (drink/touch)", "tsumetai"],
  からい: ["apimentado", "spicy", "karai"],
  あまい: ["doce", "sweet", "amai"],
  さむい: ["frio (clima)", "cold (weather)", "samui"],
  やすい: ["barato", "cheap", "yasui"],
  やすくて: ["barato e...", "cheap and...", "yasukute"],
  安くて: ["barato e...", "cheap and...", "yasukute"],
  たかい: ["caro / alto", "expensive / tall", "takai"],
  遠い: ["longe / distante", "far", "tōi"],
  小さな: ["pequeno(a)", "small / little", "chiisana"],
  大きな: ["grande", "big / large", "ōkina"],
  にぎやかな: ["animado / movimentado", "lively / bustling", "nigiyaka na"],
  静か: ["silencioso / calmo / tranquilo", "quiet / peaceful", "shizuka"],
  きれい: ["bonito / limpo", "pretty / clean", "kirei"],
  楽しい: ["divertido / agradável", "fun / enjoyable", "tanoshii"],
  たのしい: ["divertido / agradável", "fun / enjoyable", "tanoshii"],
  温かい: ["caloroso / acolhedor", "warm / heartwarming", "atatakai"],
  げんき: ["bem / saudável / animado", "healthy / fine", "genki"],
  だいじょうぶ: ["tudo bem / sem problemas", "all right / okay", "daijōbu"],
  安心: ["tranquilidade / alívio", "peace of mind / safe", "anshin"],
  好き: ["gostar / favorito", "like / fond of", "suki"],
  すき: ["gostar / favorito", "like / fond of", "suki"],
  大好き: ["adorar / gostar muito", "love / really like", "daisuki"],
  上手: ["bom em / habilidoso", "good at / skilled", "jōzu"],
  ほしい: ["querer (objeto)", "want (something)", "hoshii"],
  最高: ["o máximo / excelente", "the best / awesome", "saikō"],
  いい: ["bom", "good", "ii"],
  すこし: ["um pouco", "a little", "sukoshi"],
  ちょっと: ["um pouco / um instante", "a little / a moment", "chotto"],
  とても: ["muito", "very", "totemo"],
  ほんとう: ["verdade / mesmo", "true / really", "hontō"],
  本当に: ["realmente / de verdade", "really / truly", "hontō ni"],
  いっしょに: ["juntos", "together", "issho ni"],
  ゆっくり: ["devagar / com calma", "slowly / leisurely", "yukkuri"],
  すぐ: ["logo / imediatamente", "immediately / right away", "sugu"],
  早く: ["cedo / rápido", "early / quickly", "hayaku"],
  楽しく: ["alegremente / com diversão", "happily / cheerfully", "tanoshiku"],
  つぎ: ["próximo", "next", "tsugi"],
  次の: ["próximo(a)", "next", "tsugi no"],
  これからも: ["de agora em diante também", "from now on as well", "korekara mo"],
  つもり: ["intenção / pretender", "intention / plan", "tsumori"],

  // Verbs & inflected forms across stories & lessons
  ください: ["por favor (me dê / faça)", "please (give/do)", "kudasai"],
  いりません: ["não preciso / não quero", "don't need", "irimasen"],
  いります: ["precisa", "need", "irimasu"],
  わかります: ["entendo / compreendo", "understand", "wakarimasu"],
  降っています: ["está caindo (chuva)", "is falling (rain)", "futte imasu"],
  入りました: ["entrou / entraram", "entered", "hairimashita"],
  歩きました: ["caminharam / andei", "walked", "arukimashita"],
  来ました: ["veio / chegou", "came / arrived", "kimashita"],
  来ます: ["vem / vir", "come", "kimasu"],
  来ましょう: ["vamos vir", "let's come", "kimashō"],
  来たい: ["querer vir", "want to come", "kitai"],
  行きます: ["vai / vou", "go", "ikimasu"],
  いきます: ["vai / vou", "go", "ikimasu"],
  行きました: ["foi / fui", "went", "ikimashita"],
  いきました: ["foi / fui", "went", "ikimashita"],
  行きませんでした: ["não foi / não fui", "did not go", "ikimasen deshita"],
  行きません: ["não vai", "not go", "ikimasen"],
  行きましょう: ["vamos ir", "let's go", "ikimashō"],
  行きたい: ["querer ir", "want to go", "ikitai"],
  行く: ["ir (forma dicionário)", "to go", "iku"],
  いく: ["ir (forma dicionário)", "to go", "iku"],
  行って: ["indo / siga (forma -te)", "go (te-form)", "itte"],
  いって: ["indo / siga (forma -te)", "go (te-form)", "itte"],
  曲がります: ["vira / virar", "turn", "magarimasu"],
  曲がって: ["virando / vire (forma -te)", "turn (te-form)", "magatte"],
  まがって: ["virando / vire (forma -te)", "turn (te-form)", "magatte"],
  乗ります: ["embarca / pega (trem)", "board / ride", "norimasu"],
  乗りました: ["embarcou / pegou (trem)", "boarded / rode", "norimashita"],
  買います: ["compra / comprar", "buy", "kaimasu"],
  買いました: ["comprou / comprei", "bought", "kaimashita"],
  買いたい: ["querer comprar", "want to buy", "kaitai"],
  買いましょう: ["vamos comprar", "let's buy", "kaimashō"],
  買って: ["comprando / compre (forma -te)", "buy (te-form)", "katte"],
  買わなかった: ["não comprei / não comprou", "did not buy", "kawanakatta"],
  借りました: ["pegou emprestado / alugou", "borrowed / rented", "karimashita"],
  払います: ["paga / pago", "pay", "haraimasu"],
  向かいました: ["dirigiu-se / foram em direção a", "headed toward", "mukaimashita"],
  見て: ["olhando / vendo / olhe", "look / see (te-form)", "mite"],
  見ます: ["vê / assiste", "see / watch", "mimasu"],
  見ました: ["viu / assistiu", "saw / watched", "mimashita"],
  見ませんでした: ["não viu / não assistiu", "did not see", "mimasen deshita"],
  見: ["ver (raiz)", "see (stem)", "mi"],
  見せて: ["mostrando / mostre (forma -te)", "show (te-form)", "misete"],
  みせて: ["mostrando / mostre (forma -te)", "show (te-form)", "misete"],
  みましょう: ["vamos ver / tentar", "let's try / see", "mimashō"],
  待って: ["esperando / espere (forma -te)", "wait (te-form)", "matte"],
  まって: ["esperando / espere (forma -te)", "wait (te-form)", "matte"],
  読んで: ["lendo / leia (forma -te)", "read (te-form)", "yonde"],
  読みます: ["lê / ler", "read", "yomimasu"],
  書いて: ["escrevendo / escreva (forma -te)", "write (te-form)", "kaite"],
  かいて: ["escrevendo / escreva (forma -te)", "write (te-form)", "kaite"],
  書きます: ["escreve / escrever", "write", "kakimasu"],
  聞きます: ["ouve / pergunta", "listen / ask", "kikimasu"],
  話して: ["falando / fale (forma -te)", "speak (te-form)", "hanashite"],
  起きて: ["acordando (forma -te)", "wake up (te-form)", "okite"],
  起きます: ["acorda / acordar", "wake up", "okimasu"],
  おきます: ["acorda / acordar", "wake up", "okimasu"],
  寝ます: ["dorme / dormir", "sleep", "nemasu"],
  食べます: ["come / comer", "eat", "tabemasu"],
  食べました: ["comeu / comi", "ate", "tabemashita"],
  食べ: ["comer (raiz)", "eat (stem)", "tabe"],
  たべ: ["comer (raiz)", "eat (stem)", "tabe"],
  食べたい: ["querer comer", "want to eat", "tabetai"],
  食べて: ["comendo (forma -te)", "eat (te-form)", "tabete"],
  飲みます: ["bebe / toma", "drink", "nomimasu"],
  飲み: ["beber (raiz)", "drink (stem)", "nomi"],
  ませんか: ["vamos...? (convite educado)", "won't you / shall we?", "masen ka"],
  答えました: ["respondeu", "answered", "kotaemashita"],
  始まります: ["começa / inicia", "begins", "hajimarimasu"],
  急ぎましょう: ["vamos nos apressar", "let's hurry", "isogimashō"],
  持って: ["segurando / levando", "holding / carrying", "motte"],
  楽しみました: ["aproveitou / curtiu", "enjoyed", "tanoshimimashita"],
  上がりました: ["subiu / foi lançado (fogos)", "went up / rose", "agarimashita"],
  会いましょう: ["vamos nos encontrar", "let's meet", "aimashō"],
  なりました: ["tornou-se / virou", "became", "narimashita"],
  続きます: ["continua", "continues", "tsuzukimasu"],
  あって: ["tendo / havendo (forma -te)", "having (te-form)", "atte"],
  しています: ["está fazendo", "is doing", "shite imasu"],
  しました: ["fez / fiz", "did", "shimashita"],
  したい: ["querer fazer", "want to do", "shitai"],
  しませんか: ["vamos fazer...?", "shall we do?", "shimasen ka"],
  する: ["fazer (forma dicionário)", "to do", "suru"],
  出て: ["saindo / saia (forma -te)", "exit (te-form)", "dete"],
  降ります: ["desce (de transporte)", "get off", "orimasu"],
};

// ============================================================================
// Multi-Word Phrases for phraseNote
// ============================================================================

const EN_PHRASES: Record<string, CompactPhraseTuple> = {
  "good morning": ["Bom dia", "Good morning"],
  "good afternoon": ["Boa tarde", "Good afternoon"],
  "good evening": ["Boa noite (ao chegar)", "Good evening"],
  "good night": ["Boa noite (ao se despedir)", "Good night"],
  "excuse me": ["Com licença / Desculpe", "Excuse me"],
  "nice to meet you": ["Prazer em conhecer você", "Nice to meet you"],
  "how are you": ["Como vai você?", "How are you?"],
  "how much": ["Quanto / Quanto custa", "How much"],
  "thank you": ["Obrigado(a)", "Thank you"],
  "thank you very much": ["Muito obrigado(a)", "Thank you very much"],
  "of course": ["Com certeza / Claro", "Of course"],
  "you're welcome": ["De nada", "You're welcome"],
  "no problem": ["Sem problemas", "No problem"],
  "see you later": ["Até mais / Até logo", "See you later"],
  "see you tomorrow": ["Até amanhã", "See you tomorrow"],
  "sparkling water": ["Água com gás", "Sparkling water"],
  "boarding pass": ["Cartão de embarque", "Boarding pass"],
  "window seat": ["Assento na janela", "Window seat"],
  "aisle seat": ["Assento no corredor", "Aisle seat"],
  "check in": ["Fazer check-in", "Check in"],
  "across from": ["Em frente a (do outro lado)", "Opposite / across from"],
  "turn left": ["Vire à esquerda", "Turn left"],
  "turn right": ["Vire à direita", "Turn right"],
  "go straight": ["Siga em frente / reto", "Go straight"],
  "fitting room": ["Provador", "Fitting room"],
  "on sale": ["Em promoção", "On sale"],
  "medium rare": ["Ao ponto para mal", "Medium rare"],
  "keep the change": ["Pode ficar com o troco", "Keep the change"],
  "split the check": ["Dividir a conta", "Split the check"],
  "separate checks": ["Contas separadas", "Separate checks"],
  "by card": ["No cartão", "By card"],
  "wake up": ["Acordar", "Wake up"],
  "stand up": ["Levantar-se", "Stand up"],
  "drop me off": ["Me deixar (de carro/táxi)", "Drop me off"],
  "drop off": ["Deixar alguém/algo", "Drop off"],
  "try on": ["Experimentar (roupa)", "Try on"],
  "try this on": ["Experimentar isto", "Try this on"],
  "right away": ["Imediatamente / já", "Immediately"],
  "on mute": ["No mudo (microfone)", "Muted"],
  "had better": ["É melhor (conselho forte)", "Had better (urgent advice)"],
  "would better": ["É melhor", "Had better"],
  "you'd better": ["É melhor você", "You had better"],
  "cut corners": ["Pegar atalhos / pular etapas", "Take shortcuts carelessly"],
  "call it a day": ["Encerrar o expediente por hoje", "Stop working for the day"],
  "make up my mind": ["Decidir-me", "Decide"],
  "make sense": ["Fazer sentido", "Be logical"],
  "makes sense": ["Faz sentido", "Is logical"],
  "figure out": ["Descobrir / resolver", "Understand / solve"],
  "brought up": ["Mencionou / trouxe à tona", "Raised a topic"],
  "bring up": ["Mencionar / trazer à tona", "Raise a topic"],
  "put off": ["Adiar", "Postpone"],
  "put it off": ["Adiar isso", "Postpone it"],
  "follow up": ["Dar retorno / acompanhar", "Follow through"],
  "in hindsight": ["Olhando para trás", "Looking back"],
  "to make matters worse": ["Para piorar as coisas", "Making things even worse"],
  "grain of salt": ["Com ceticismo / sem acreditar cegamente", "With healthy skepticism"],
  "pays off": ["Compensa / vale a pena", "Yields good results"],
  "pay off": ["Compensar", "Yield good results"],
  "in the long run": ["No longo prazo", "Over time"],
  "as far as i'm concerned": ["No que me diz respeito", "In my view"],
  "on the one hand": ["Por um lado", "From one perspective"],
  "to some extent": ["Até certo ponto", "Partly"],
  "heavy rain": ["Chuva forte", "Intense rainfall"],
  "sore throat": ["Dor de garganta", "Throat pain"],
  "mild fever": ["Febre leve", "Slight fever"],
  "a lot of": ["Muito(s) / bastante", "Many / much"],
  "for decades": ["Por décadas", "For decades"],
  "hit the nail on the head": ["Acertou em cheio", "Got it exactly right"],
  "under pressure": ["Sob pressão", "Under stress"],
  "in the loop": ["Informado / atualizado", "Kept informed"],
  "wrap up": ["Encerrar / finalizar", "Finish"],
  "hang on": ["Espere um pouco", "Wait a moment"],
  "hold on": ["Espere um instante", "Wait a moment"],
};

const ES_PHRASES: Record<string, CompactPhraseTuple> = {
  "buenos días": ["Bom dia", "Good morning"],
  "buenas tardes": ["Boa tarde", "Good afternoon"],
  "buenas noches": ["Boa noite", "Good evening / night"],
  "muchas gracias": ["Muito obrigado(a)", "Thank you very much"],
  "por favor": ["Por favor", "Please"],
  "de nada": ["De nada", "You're welcome"],
  "mucho gusto": ["Muito prazer", "Nice to meet you"],
  "con mucho gusto": ["Com muito prazer / Pois não", "With pleasure"],
  "con permiso": ["Com licença (ao passar)", "Excuse me (passing through)"],
  "cómo estás": ["Como você está?", "How are you?"],
  "cómo está": ["Como o(a) senhor(a) está?", "How are you? (formal)"],
  "qué tal": ["E aí? / Tudo bem?", "How's it going?"],
  "hasta luego": ["Até logo", "See you later"],
  "hasta mañana": ["Até amanhã", "See you tomorrow"],
  "nos vemos": ["A gente se vê", "See you"],
  "por supuesto": ["Com certeza / claro", "Of course"],
  "sin embargo": ["No entanto / porém", "However"],
  "de repente": ["De repente", "Suddenly"],
  "fin de semana": ["Fim de semana", "Weekend"],
  "ida y vuelta": ["Ida e volta", "Round trip"],
  "en efectivo": ["Em dinheiro", "In cash"],
  "con tarjeta": ["Com cartão", "By card"],
  "todo recto": ["Sempre reto / em frente", "Straight ahead"],
  "a la derecha": ["À direita", "To the right"],
  "a la izquierda": ["À esquerda", "To the left"],
  "enfrente de": ["Em frente a", "Across from"],
  "cerca de": ["Perto de", "Near"],
  "lejos de": ["Longe de", "Far from"],
  "al lado de": ["Ao lado de", "Next to"],
  "dolor de cabeza": ["Dor de cabeça", "Headache"],
  "qué guay": ["Que legal! (Espanha)", "How cool! (Spain)"],
  "qué chévere": ["Que bacana! (América Latina)", "How cool! (LatAm)"],
  "trabajo en equipo": ["Trabalho em equipe", "Teamwork"],
  "banda sonora": ["Trilha sonora", "Soundtrack"],
  "punto de vista": ["Ponto de vista", "Point of view"],
  "puntos de vista": ["Pontos de vista", "Points of view"],
  "por cierto": ["A propósito", "By the way"],
  "lo siento": ["Sinto muito / desculpe", "I'm sorry"],
  "lo pasamos muy bien": ["Nós nos divertimos muito", "We had a great time"],
  "qué pena": ["Que pena", "What a pity"],
  "más despacio": ["Mais devagar", "More slowly"],
  "en silencio": ["No mudo / em silêncio", "On mute / silent"],
  "compartir pantalla": ["Compartilhar tela", "Share screen"],
};

const FR_PHRASES: Record<string, CompactPhraseTuple> = {
  "s'il vous plaît": ["Por favor (formal/pl.)", "Please (formal)"],
  "s'il te plaît": ["Por favor (informal)", "Please (informal)"],
  "au revoir": ["Adeus / Até logo", "Goodbye"],
  "comment allez-vous": ["Como vai o(a) senhor(a)?", "How are you? (formal)"],
  "comment ça va": ["Como vai?", "How are you?"],
  "ça va": ["Tudo bem / Vai bem", "I'm fine / it's going well"],
  "bon appétit": ["Bom apetite", "Enjoy your meal"],
  "bon courage": ["Boa sorte / Força!", "Good luck / keep going"],
  "merci beaucoup": ["Muito obrigado(a)", "Thank you very much"],
  "de rien": ["De nada", "You're welcome"],
  "bien sûr": ["Com certeza / claro", "Of course"],
  "tout à fait": ["Totalmente / exatamente", "Completely / totally"],
  "à demain": ["Até amanhã", "See you tomorrow"],
  "à bientôt": ["Até breve", "See you soon"],
  "coup de cœur": ["Favorito / paixão à primeira vista", "Personal favorite / crush"],
  "petit déjeuner": ["Café da manhã", "Breakfast"],
  "tout droit": ["Sempre reto / em frente", "Straight ahead"],
  "à droite": ["À direita", "To the right"],
  "à gauche": ["À esquerda", "To the left"],
  "près de": ["Perto de", "Near"],
  "à la tête": ["Na cabeça", "In the head"],
  "à la gorge": ["Na garganta", "In the throat"],
  "à mon avis": ["Na minha opinião", "In my opinion"],
  "il y a": ["Há / tem / existe", "There is / there are"],
  "il faut": ["É preciso / deve-se", "It is necessary"],
  "il faisait": ["Fazia (clima)", "It was (weather)"],
  "qu'est-ce que": ["O que é que", "What is"],
  "par carte": ["Com cartão", "By card"],
  "très bien": ["Muito bem", "Very well"],
  "bonne journée": ["Tenha um bom dia!", "Have a nice day!"],
  "compte rendu": ["Relatório / ata", "Report / summary"],
  "j'ai hâte": ["Mal posso esperar", "I can't wait"],
  "un peu": ["Um pouco", "A little"],
  "pas de": ["Sem / não há", "No / none"],
};

const JA_PHRASES: Record<string, CompactPhraseTuple> = {
  よろしくおねがいします: ["Muito prazer / Conto com você", "Pleased to meet you"],
  よろしくお願いします: ["Conto com você / Prazer formal", "Pleased to meet you"],
  お先に失礼します: ["Com licença (saindo antes)", "Excuse me for leaving first"],
  お疲れ様でした: ["Obrigado pelo esforço / Bom trabalho", "Thank you for your hard work"],
  おつかれさまでした: ["Obrigado pelo esforço / Bom trabalho", "Thank you for your hard work"],
  おちゃをください: ["Chá verde, por favor", "Green tea, please"],
  おかいけいをおねがいします: ["A conta, por favor", "The check, please"],
  いまなんじですか: ["Que horas são agora?", "What time is it now?"],
  いくらですか: ["Quanto custa?", "How much is it?"],
  だいじょうぶです: ["Está tudo bem / Sem problemas", "It's fine / no problem"],
  待ってください: ["Espere, por favor", "Please wait"],
  まってください: ["Espere, por favor", "Please wait"],
  書いてください: ["Escreva, por favor", "Please write"],
  かいてください: ["Escreva, por favor", "Please write"],
  読んでください: ["Leia, por favor", "Please read"],
  よんでください: ["Leia, por favor", "Please read"],
  見せてください: ["Mostre, por favor", "Please show"],
  みせてください: ["Mostre, por favor", "Please show"],
  見てください: ["Olhe, por favor", "Please look"],
  話してください: ["Fale, por favor", "Please speak"],
  まっすぐ行って: ["Siga reto", "Go straight"],
  いっしょに: ["Juntos", "Together"],
};

const BUILTIN_WORDS: Record<string, Record<string, CompactWordTuple>> = {
  en: EN_WORDS,
  es: ES_WORDS,
  fr: FR_WORDS,
};

const BUILTIN_PHRASES: Record<string, Record<string, CompactPhraseTuple>> = {
  en: EN_PHRASES,
  es: ES_PHRASES,
  fr: FR_PHRASES,
  ja: JA_PHRASES,
};

// ============================================================================
// Tier 1 Dynamic Course Extraction
// ============================================================================

function cleanGlossTranslation(value?: string | null): string {
  return (value ?? "").trim();
}

function addEntry(
  exactMap: Map<string, WordGlossEntry>,
  foldedMap: Map<string, WordGlossEntry>,
  rawKey: string,
  entry: WordGlossEntry
) {
  const k = normalizeTokenKey(rawKey);
  if (!k) return;
  if (!exactMap.has(k)) {
    exactMap.set(k, entry);
  }
  const fk = foldAccents(k);
  if (fk && !foldedMap.has(fk)) {
    foldedMap.set(fk, entry);
  }
}

function expandOptionalSuffix(text: string): string[] {
  const m = text.match(/^(.+?)\(([a-zA-ZÀ-ÿ]+)\)(.*)$/);
  if (!m) return [text];
  const base = `${m[1]}${m[3]}`.trim();
  const full = `${m[1]}${m[2]}${m[3]}`.trim();
  return base === full ? [base] : [base, full];
}

function stripOuterPunct(value: string): string {
  return value.replace(/^[¿¡"'«»(\s]+|[?!.,:;'"»)\s]+$/g, "").trim();
}

function isShortCleanExpression(value: string, maxWords = 4): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("___") || trimmed.includes("→")) return false;
  if (hasJapaneseScript(trimmed)) {
    return trimmed.length <= 16 && !/[。！？]/.test(trimmed.slice(0, -1));
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  return words.length >= 1 && words.length <= maxWords;
}

function looksJapaneseClause(value: string): boolean {
  if (/[、。！？「」\s]/.test(value)) return true;
  if (value.length > 9 && /(?:は|を|が|に|で|へ).*(?:です|ます|ください|か)/.test(value)) {
    return true;
  }
  if (/(?:をください|をおねがいします|がか|ですか|ていきます|てみます)$/.test(value)) {
    return true;
  }
  return false;
}

function registerDynamicTerm(
  glossary: CourseGlossary,
  targetLang: string,
  rawTarget: string,
  translationPt: string,
  translationEn?: string,
  phonetic?: string,
  allowSinglePhraseInJa = true
) {
  const cleanTarget = stripOuterPunct(rawTarget);
  if (!cleanTarget || (!translationPt && !translationEn)) return;

  if (targetLang === "ja") {
    // Handle "こんにちは (Konnichiwa)" or "駅 (eki)" or "切符 (きっぷ)"
    const parenMatch = cleanTarget.match(/^([^\s(（]+)\s*[（(]([^)）]+)[)）]$/);
    if (parenMatch) {
      const head = parenMatch[1].replace(/^[〜~]+/, "").trim();
      const inside = parenMatch[2].trim();
      if (hasJapaneseScript(inside)) {
        registerDynamicTerm(glossary, targetLang, head, translationPt, translationEn, phonetic, allowSinglePhraseInJa);
        registerDynamicTerm(glossary, targetLang, inside, translationPt, translationEn, phonetic, allowSinglePhraseInJa);
      } else {
        registerDynamicTerm(glossary, targetLang, head, translationPt, translationEn, phonetic || inside, allowSinglePhraseInJa);
      }
      return;
    }

    // Handle phonetic like "Eki (えき)"
    let resolvedPhonetic = (phonetic ?? "").trim();
    const phoParen = resolvedPhonetic.match(/^([^(（]+?)\s*[（(]([^)）]+)[)）]$/);
    if (phoParen) {
      const romajiPart = phoParen[1].trim().toLowerCase();
      const kanaPart = phoParen[2].trim();
      resolvedPhonetic = romajiPart;
      if (hasJapaneseScript(kanaPart) && kanaPart !== cleanTarget) {
        const kanaEntry: WordGlossEntry = {
          text: kanaPart,
          translationPt,
          translationEn,
          phonetic: romajiPart,
        };
        if (!looksJapaneseClause(kanaPart)) {
          glossary.jaSegWords.set(kanaPart, glossary.jaSegWords.get(kanaPart) ?? kanaEntry);
          glossary.jaMaxKeyLen = Math.max(glossary.jaMaxKeyLen, kanaPart.length);
        }
      }
    }

    const stripped = cleanTarget.replace(/^[〜~]+/, "").trim();
    if (!stripped) return;

    // Handle "いち・に・さん"
    if (stripped.includes("・")) {
      const parts = stripped.split("・").map((s) => s.trim()).filter(Boolean);
      const phoParts = resolvedPhonetic.split(/\s*\/\s*/).map((s) => s.trim());
      const trParts = translationPt.replace(/\s*\([^)]*\)$/, "").split(/\s*,\s*/);
      parts.forEach((p, idx) => {
        const pt = trParts[idx] ?? translationPt;
        const ph = phoParts[idx] ?? resolvedPhonetic;
        const entry: WordGlossEntry = { text: p, translationPt: pt, translationEn, phonetic: ph || undefined };
        glossary.jaSegWords.set(p, glossary.jaSegWords.get(p) ?? entry);
        glossary.jaMaxKeyLen = Math.max(glossary.jaMaxKeyLen, p.length);
      });
      return;
    }

    const entry: WordGlossEntry = {
      text: stripped,
      translationPt,
      translationEn,
      phonetic: resolvedPhonetic || undefined,
    };

    if (looksJapaneseClause(stripped) || /(?:てください|て下さい)$/.test(stripped)) {
      if (stripped.length <= 16) {
        addEntry(glossary.phrases, glossary.foldedPhrases, stripped, entry);
      }
      if (!allowSinglePhraseInJa) return;
      return;
    }

    glossary.jaSegWords.set(stripped, glossary.jaSegWords.get(stripped) ?? entry);
    glossary.jaMaxKeyLen = Math.max(glossary.jaMaxKeyLen, stripped.length);
    return;
  }

  // Latin languages: handle slash variants ("Brasileño / Brasileña", "Check / Bill")
  const slashParts = cleanTarget.split(/\s*\/\s*/).map(stripOuterPunct).filter(Boolean);
  const trSlashParts = translationPt.split(/\s*\/\s*/).map((s) => s.trim()).filter(Boolean);

  slashParts.forEach((part, idx) => {
    const ptVariant =
      slashParts.length > 1 && trSlashParts.length === slashParts.length
        ? trSlashParts[idx]
        : translationPt;
    for (const expanded of expandOptionalSuffix(part)) {
      const cleanExpanded = stripOuterPunct(expanded);
      if (!cleanExpanded) continue;
      const wordCount = cleanExpanded.split(/\s+/).filter(Boolean).length;
      const entry: WordGlossEntry = {
        text: cleanExpanded,
        translationPt: ptVariant,
        translationEn,
        phonetic: wordCount === 1 && slashParts.length === 1 ? phonetic || undefined : undefined,
      };
      if (wordCount === 1) {
        addEntry(glossary.words, glossary.foldedWords, cleanExpanded, entry);
      } else if (wordCount >= 2 && wordCount <= 4) {
        addEntry(glossary.phrases, glossary.foldedPhrases, cleanExpanded, entry);
      }
    }
  });
}

function isLikelyBaseAnswerInPt(courseFromLang: string, promptPt: string, promptEn: string): boolean {
  if (courseFromLang === "en") return false;
  return /(?:para\s+(?:o\s+)?portugu[eê]s|em\s+portugu[eê]s|(?:into|to)\s+portuguese)/i.test(
    `${promptPt} ${promptEn}`
  );
}

/**
 * Extracts dynamic Tier 1 glossary entries from a Course object so both built-in
 * and custom imported courses get automatic interactive word lookup.
 */
export function buildCourseGlossary(course: Course | null | undefined): CourseGlossary {
  const lang = normalizeLang(course?.target_lang);
  const fromLang = normalizeLang(course?.from_lang || "pt");
  const glossary: CourseGlossary = {
    lang,
    fromLang,
    words: new Map(),
    foldedWords: new Map(),
    phrases: new Map(),
    foldedPhrases: new Map(),
    jaSegWords: new Map(),
    jaMaxKeyLen: 0,
  };

  if (!course) return glossary;

  const isFromEn = fromLang === "en";

  for (const unit of course.units ?? []) {
    for (const kp of unit.guidebook?.key_phrases ?? []) {
      const target = (kp.target ?? "").trim();
      const pt = cleanGlossTranslation(kp.translation_pt);
      const en = cleanGlossTranslation(kp.translation_en);
      if (target && isShortCleanExpression(target, 4)) {
        registerDynamicTerm(
          glossary,
          lang,
          target,
          pt || en,
          en && en !== target ? en : undefined,
          kp.phonetic || undefined,
          false
        );
      }
    }

    for (const lesson of unit.lessons ?? []) {
      for (const vocab of lesson.vocab_items ?? []) {
        const pt = isFromEn ? "" : cleanGlossTranslation(vocab.translation);
        const en = isFromEn ? cleanGlossTranslation(vocab.translation) : undefined;
        registerDynamicTerm(
          glossary,
          lang,
          vocab.word,
          pt || en || "",
          en,
          vocab.phonetic || undefined,
          true
        );
      }

      for (const ex of lesson.exercises ?? []) {
        for (const pair of ex.pairs ?? []) {
          const left = (pair.left ?? "").trim();
          const right = (pair.right ?? "").trim();
          if (!left || !right) continue;
          if (lang === "ja") {
            const targetSide = hasJapaneseScript(left) ? left : hasJapaneseScript(right) ? right : left;
            const transSide = targetSide === left ? right : left;
            registerDynamicTerm(
              glossary,
              lang,
              targetSide,
              isFromEn ? "" : transSide,
              isFromEn ? transSide : undefined,
              undefined,
              true
            );
          } else {
            registerDynamicTerm(
              glossary,
              lang,
              left,
              isFromEn ? "" : right,
              isFromEn ? right : undefined,
              undefined,
              true
            );
          }
        }

        // Clean single-word / short-phrase accepted_answers pairs
        if (
          (ex.kind === "type_translate" ||
            ex.kind === "multiple_choice" ||
            ex.kind === "word_bank_translate") &&
          ex.source_text &&
          ex.accepted_answers?.length
        ) {
          const src = ex.source_text.trim();
          const ans = ex.accepted_answers[0]?.trim() ?? "";
          if (
            src &&
            ans &&
            !src.includes("___") &&
            isShortCleanExpression(src, 3) &&
            isShortCleanExpression(ans, 3)
          ) {
            const targetInSrc =
              lang === "ja"
                ? hasJapaneseScript(src) && !hasJapaneseScript(ans)
                : isLikelyBaseAnswerInPt(fromLang, ex.prompt_pt ?? "", ex.prompt_en ?? "");
            if (targetInSrc) {
              registerDynamicTerm(
                glossary,
                lang,
                src,
                isFromEn ? "" : ans,
                isFromEn ? ans : undefined,
                ex.phonetic || undefined,
                false
              );
            } else if (lang !== "ja" || hasJapaneseScript(ans)) {
              registerDynamicTerm(
                glossary,
                lang,
                ans,
                isFromEn ? "" : src,
                isFromEn ? src : undefined,
                ex.phonetic || undefined,
                false
              );
            }
          }
        }
      }
    }

    for (const line of unit.story?.lines ?? []) {
      for (const pair of line.pairs ?? []) {
        const left = (pair.left ?? "").trim();
        const right = (pair.right ?? "").trim();
        if (!left || !right) continue;
        registerDynamicTerm(
          glossary,
          lang,
          left,
          isFromEn ? "" : right,
          isFromEn ? right : undefined,
          undefined,
          true
        );
      }
    }
  }

  return glossary;
}

// ============================================================================
// Tier 2 + Tier 3 Resolution Helpers
// ============================================================================

let foldedBuiltinCache: Map<string, Map<string, readonly [string, CompactWordTuple]>> | null = null;
let jaMergedLexiconCache: Map<string, WordGlossEntry> | null = null;
let jaBuiltinMaxLen = 0;

function getFoldedBuiltin(lang: string): Map<string, readonly [string, CompactWordTuple]> {
  if (!foldedBuiltinCache) {
    foldedBuiltinCache = new Map();
  }
  let map = foldedBuiltinCache.get(lang);
  if (!map) {
    map = new Map();
    const dict = BUILTIN_WORDS[lang];
    if (dict) {
      for (const [k, v] of Object.entries(dict)) {
        const fk = foldAccents(k);
        if (!map.has(fk)) {
          map.set(fk, [k, v]);
        }
      }
    }
    foldedBuiltinCache.set(lang, map);
  }
  return map;
}

function getJaBuiltinMap(): { map: Map<string, WordGlossEntry>; maxLen: number } {
  if (!jaMergedLexiconCache) {
    jaMergedLexiconCache = new Map();
    for (const [k, [pt, en, romaji]] of Object.entries(JA_WORDS)) {
      jaMergedLexiconCache.set(k, {
        text: k,
        translationPt: pt,
        translationEn: en,
        phonetic: romaji,
      });
      if (k.length > jaBuiltinMaxLen) {
        jaBuiltinMaxLen = k.length;
      }
    }
  }
  return { map: jaMergedLexiconCache, maxLen: jaBuiltinMaxLen };
}

function mergeEntries(
  tier1: WordGlossEntry | undefined,
  tier2Tuple: CompactWordTuple | undefined,
  displayText: string
): WordGlossEntry | null {
  if (!tier1 && !tier2Tuple) return null;
  if (tier1 && !tier2Tuple) {
    return { ...tier1, text: displayText };
  }
  if (!tier1 && tier2Tuple) {
    return {
      text: displayText,
      translationPt: tier2Tuple[0],
      translationEn: tier2Tuple[1],
    };
  }
  return {
    text: displayText,
    translationPt: tier1!.translationPt || tier2Tuple![0],
    translationEn: tier1!.translationEn || tier2Tuple![1],
    phonetic: tier1!.phonetic,
  };
}

function lookupDirectWord(
  rawLower: string,
  lang: string,
  glossary: CourseGlossary | null,
  displayText: string
): WordGlossEntry | null {
  const norm = normalizeTokenKey(rawLower);
  const dict = BUILTIN_WORDS[lang];

  // 1. Exact accent-preserving check in Tier 1 + Tier 2
  const t1Exact = glossary?.words.get(norm);
  const t2Exact = dict?.[norm];
  if (t1Exact || t2Exact) {
    return mergeEntries(t1Exact, t2Exact, displayText);
  }

  // 2. Accent-folded check in Tier 1 + Tier 2
  const folded = foldAccents(norm);
  const t1Folded = glossary?.foldedWords.get(folded);
  const t2FoldedPair = getFoldedBuiltin(lang).get(folded);
  if (t1Folded || t2FoldedPair) {
    return mergeEntries(t1Folded, t2FoldedPair?.[1], displayText);
  }

  return null;
}

const FR_ELISION_PREFIXES: ReadonlyArray<readonly [RegExp, string, string]> = [
  [/^l['’](.+)$/i, "o/a ", "the "],
  [/^d['’](.+)$/i, "de ", "of/from "],
  [/^j['’](.+)$/i, "eu ", "I "],
  [/^n['’](.+)$/i, "não ", "not "],
  [/^s['’](.+)$/i, "se ", "oneself "],
  [/^c['’](.+)$/i, "isso ", "it/that "],
  [/^m['’](.+)$/i, "me ", "me "],
  [/^t['’](.+)$/i, "te ", "you "],
  [/^qu['’](.+)$/i, "que ", "that/what "],
];

function lookupWithMorphology(
  rawWord: string,
  lang: string,
  glossary: CourseGlossary | null
): WordGlossEntry | null {
  const lower = normalizeTokenKey(rawWord);
  if (!lower) return null;

  const direct = lookupDirectWord(lower, lang, glossary, rawWord);
  if (direct) return direct;

  // English morphological stems
  if (lang === "en") {
    // Possessive 's / s'
    if (lower.endsWith("'s") || lower.endsWith("’s")) {
      const base = lower.slice(0, -2);
      const hit = lookupDirectWord(base, lang, glossary, rawWord);
      if (hit) {
        return {
          ...hit,
          translationPt: `de ${hit.translationPt}`,
          translationEn: hit.translationEn ? `${hit.translationEn}'s` : undefined,
        };
      }
    }

    const candidates: string[] = [];
    if (lower.endsWith("ies") && lower.length > 4) {
      candidates.push(`${lower.slice(0, -3)}y`);
    }
    if (lower.endsWith("ied") && lower.length > 4) {
      candidates.push(`${lower.slice(0, -3)}y`);
    }
    if (lower.endsWith("ves") && lower.length > 4) {
      candidates.push(`${lower.slice(0, -3)}f`, `${lower.slice(0, -3)}fe`);
    }
    if (lower.endsWith("es") && lower.length > 3) {
      candidates.push(lower.slice(0, -2), lower.slice(0, -1));
    }
    if (lower.endsWith("s") && !lower.endsWith("ss") && lower.length > 2) {
      candidates.push(lower.slice(0, -1));
    }
    if (lower.endsWith("ed") && lower.length > 3) {
      const stem = lower.slice(0, -2);
      candidates.push(stem, `${stem}e`);
      if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
        candidates.push(stem.slice(0, -1));
      }
    }
    if (lower.endsWith("ing") && lower.length > 4) {
      const stem = lower.slice(0, -3);
      candidates.push(stem, `${stem}e`);
      if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
        candidates.push(stem.slice(0, -1));
      }
    }
    if (lower.endsWith("ly") && lower.length > 4) {
      const stem = lower.slice(0, -2);
      candidates.push(stem);
      if (stem.endsWith("i")) {
        candidates.push(`${stem.slice(0, -1)}y`);
      }
    }
    if (lower.endsWith("er") && lower.length > 4) {
      const stem = lower.slice(0, -2);
      candidates.push(stem, `${stem}e`);
      if (stem.endsWith("i")) candidates.push(`${stem.slice(0, -1)}y`);
    }
    if (lower.endsWith("est") && lower.length > 5) {
      const stem = lower.slice(0, -3);
      candidates.push(stem, `${stem}e`);
      if (stem.endsWith("i")) candidates.push(`${stem.slice(0, -1)}y`);
    }

    for (const cand of candidates) {
      const hit = lookupDirectWord(cand, lang, glossary, rawWord);
      if (hit) return hit;
    }
  }

  // French elision prefix stripping & inflection fallback
  if (lang === "fr") {
    for (const [regex, ptPrefix, enPrefix] of FR_ELISION_PREFIXES) {
      const m = lower.match(regex);
      if (m && m[1]) {
        const inner = lookupWithMorphology(m[1], lang, glossary);
        if (inner) {
          return {
            text: rawWord,
            translationPt: `${ptPrefix}${inner.translationPt}`,
            translationEn: inner.translationEn ? `${enPrefix}${inner.translationEn}` : undefined,
            phonetic: inner.phonetic,
          };
        }
      }
    }

    const frCandidates: string[] = [];
    if (lower.endsWith("ées") && lower.length > 4) {
      frCandidates.push(`${lower.slice(0, -2)}`, `${lower.slice(0, -3)}er`);
    }
    if (lower.endsWith("és") && lower.length > 3) {
      frCandidates.push(lower.slice(0, -1), `${lower.slice(0, -2)}er`);
    }
    if (lower.endsWith("es") && lower.length > 3) {
      frCandidates.push(lower.slice(0, -1), lower.slice(0, -2));
    }
    if ((lower.endsWith("s") || lower.endsWith("x")) && lower.length > 3) {
      frCandidates.push(lower.slice(0, -1));
    }
    if (lower.endsWith("e") && lower.length > 3) {
      frCandidates.push(lower.slice(0, -1));
    }
    if (lower.endsWith("ons") || lower.endsWith("ent")) {
      const stem = lower.slice(0, -3);
      if (stem.length >= 2) frCandidates.push(`${stem}er`, `${stem}e`);
    }
    if (lower.endsWith("ez") && lower.length > 4) {
      const stem = lower.slice(0, -2);
      frCandidates.push(`${stem}er`, `${stem}e`);
    }
    for (const cand of frCandidates) {
      const hit = lookupDirectWord(cand, lang, glossary, rawWord);
      if (hit) return hit;
    }
  }

  // Spanish plural / gender / enclitic / verb suffix fallback
  if (lang === "es") {
    const esCandidates: string[] = [];
    for (const enclitic of ["me", "te", "se", "nos", "le", "les", "lo", "la"]) {
      if (lower.endsWith(enclitic) && lower.length > enclitic.length + 3) {
        esCandidates.push(lower.slice(0, -enclitic.length));
      }
    }
    if (lower.endsWith("es") && lower.length > 4) {
      esCandidates.push(lower.slice(0, -2), lower.slice(0, -1));
    }
    if (lower.endsWith("s") && lower.length > 3) {
      esCandidates.push(lower.slice(0, -1));
    }
    if (lower.endsWith("a") && lower.length > 3) {
      esCandidates.push(`${lower.slice(0, -1)}o`);
    }
    if (lower.endsWith("as") && lower.length > 4) {
      esCandidates.push(`${lower.slice(0, -2)}o`, `${lower.slice(0, -2)}a`);
    }
    if (lower.endsWith("os") && lower.length > 4) {
      esCandidates.push(`${lower.slice(0, -2)}o`);
    }
    if (lower.endsWith("aron") && lower.length > 5) {
      esCandidates.push(`${lower.slice(0, -4)}ar`);
    }
    if (lower.endsWith("ieron") && lower.length > 6) {
      const base = lower.slice(0, -5);
      esCandidates.push(`${base}er`, `${base}ir`);
    }
    if (lower.endsWith("ando") && lower.length > 5) {
      esCandidates.push(`${lower.slice(0, -4)}ar`);
    }
    if (lower.endsWith("iendo") && lower.length > 6) {
      const base = lower.slice(0, -5);
      esCandidates.push(`${base}er`, `${base}ir`);
    }
    for (const cand of esCandidates) {
      const hit = lookupDirectWord(cand, lang, glossary, rawWord);
      if (hit) return hit;
    }
  }

  // Hyphenated compound fallback ("forty-two", "check-out", etc.)
  if (lower.includes("-")) {
    const parts = lower.split("-").filter(Boolean);
    if (parts.length >= 2 && parts.length <= 3) {
      const resolvedParts = parts.map((p) => lookupWithMorphology(p, lang, glossary));
      if (resolvedParts.every(Boolean)) {
        const ptJoined = resolvedParts.map((r) => r!.translationPt.split(" / ")[0]).join(" ");
        const enParts = resolvedParts.map((r) => r!.translationEn).filter(Boolean) as string[];
        return {
          text: rawWord,
          translationPt: ptJoined,
          translationEn: enParts.length === resolvedParts.length ? enParts.join(" ") : undefined,
        };
      }
    }
  }

  return null;
}

const foldedPhraseDictionaries = new WeakMap<object, Map<string, CompactPhraseTuple>>();

function lookupPhrase(
  rawPhrase: string,
  lang: string,
  glossary: CourseGlossary | null
): { phrase: string; translationPt: string; translationEn?: string } | null {
  const norm = normalizeTokenKey(rawPhrase).replace(/\s+/g, " ");
  const dict = BUILTIN_PHRASES[lang];
  const t2 = dict?.[norm];
  const t1 = glossary?.phrases.get(norm);

  if (t2) {
    return {
      phrase: t2[2] ?? rawPhrase,
      translationPt: t1?.translationPt || t2[0],
      translationEn: t1?.translationEn || t2[1],
    };
  }
  if (t1) {
    return {
      phrase: t1.text || rawPhrase,
      translationPt: t1.translationPt,
      translationEn: t1.translationEn,
    };
  }

  const folded = foldAccents(norm);
  const t1Folded = glossary?.foldedPhrases.get(folded);
  if (t1Folded) {
    return {
      phrase: t1Folded.text || rawPhrase,
      translationPt: t1Folded.translationPt,
      translationEn: t1Folded.translationEn,
    };
  }
  if (dict) {
    let index = foldedPhraseDictionaries.get(dict);
    if (!index) {
      index = new Map();
      for (const [key, value] of Object.entries(dict)) {
        const foldedKey = foldAccents(key);
        if (!index.has(foldedKey)) index.set(foldedKey, value);
      }
      foldedPhraseDictionaries.set(dict, index);
    }
    const match = index.get(folded);
    if (match) {
      return { phrase: match[2] ?? rawPhrase, translationPt: match[0], translationEn: match[1] };
    }
  }
  return null;
}

// ============================================================================
// Japanese Segmentation
// ============================================================================

function jaScriptClass(ch: string): "hira" | "kata" | "kanji" | "latin" | "punct" {
  if (/[\u3040-\u309fー]/u.test(ch)) return "hira";
  if (/[\u30a0-\u30ff]/u.test(ch)) return "kata";
  if (/[\u4e00-\u9faf々〆ヵヶ]/u.test(ch)) return "kanji";
  if (/[A-Za-z0-9]/u.test(ch)) return "latin";
  return "punct";
}

function isJaSeparator(ch: string): boolean {
  return /[\s。、！？「」『』・（）()→〜~,.!?:;"'—–\-_/]/u.test(ch);
}

const JA_BOUNDARY_WORDS = new Set(["はい", "あ", "ええ", "さあ", "わあ"]);

function tokenizeJapanese(
  text: string,
  glossary: CourseGlossary | null
): WordToken[] {
  const { map: builtinMap, maxLen: builtinMax } = getJaBuiltinMap();
  const maxLen = Math.max(builtinMax, glossary?.jaMaxKeyLen ?? 0);
  const tokens: WordToken[] = [];

  let i = 0;
  let idx = 0;

  while (i < text.length) {
    // Keep ___ blanks non-clickable
    if (text[i] === "_") {
      const m = text.slice(i).match(/^_+/);
      const span = m ? m[0] : "_";
      tokens.push({
        id: `tok-${idx++}-${i}`,
        raw: span,
        display: span,
        clickable: false,
        gloss: null,
        speakableText: "",
      });
      i += span.length;
      continue;
    }

    // Keep punctuation & whitespace non-clickable
    if (isJaSeparator(text[i])) {
      let j = i + 1;
      while (j < text.length && text[j] !== "_" && isJaSeparator(text[j])) {
        j++;
      }
      const span = text.slice(i, j);
      tokens.push({
        id: `tok-${idx++}-${i}`,
        raw: span,
        display: span,
        clickable: false,
        gloss: null,
        speakableText: "",
      });
      i = j;
      continue;
    }

    // Greedy longest-match against Tier 1 + Tier 2 JA lexicon
    let matchedWord: string | null = null;
    let matchedEntry: WordGlossEntry | null = null;
    const limit = Math.min(maxLen, text.length - i);

    for (let len = limit; len >= 1; len--) {
      const candidate = text.slice(i, i + len);
      if (/[_\s。、！？「」『』・（）()→〜~,.!?:;"'—–\-/]/.test(candidate)) {
        continue;
      }
      if (
        JA_BOUNDARY_WORDS.has(candidate) &&
        i > 0 &&
        !isJaSeparator(text[i - 1]) &&
        text[i - 1] !== "_"
      ) {
        continue;
      }
      const t1 = glossary?.jaSegWords.get(candidate);
      const t2 = builtinMap.get(candidate);
      if (t1 || t2) {
        matchedWord = candidate;
        if (t1 && t2) {
          matchedEntry = {
            text: candidate,
            translationPt: t1.translationPt || t2.translationPt,
            translationEn: t1.translationEn || t2.translationEn,
            phonetic: t1.phonetic || t2.phonetic,
          };
        } else {
          matchedEntry = { ...(t1 ?? t2)! };
        }
        break;
      }
    }

    if (matchedWord && matchedEntry) {
      tokens.push({
        id: `tok-${idx++}-${i}`,
        raw: matchedWord,
        display: matchedWord,
        clickable: true,
        gloss: matchedEntry,
        speakableText: matchedWord,
      });
      i += matchedWord.length;
      continue;
    }

    // Script-boundary fallback for unknown spans
    const startCls = jaScriptClass(text[i]);
    let j = i + 1;
    while (j < text.length && !isJaSeparator(text[j]) && text[j] !== "_") {
      if (jaScriptClass(text[j]) !== startCls) break;
      // Stop if a known word starts at j
      let startsKnown = false;
      const remLimit = Math.min(maxLen, text.length - j);
      for (let len = remLimit; len >= 1; len--) {
        const cand = text.slice(j, j + len);
        if (glossary?.jaSegWords.has(cand) || builtinMap.has(cand)) {
          startsKnown = true;
          break;
        }
      }
      if (startsKnown) break;
      j++;
    }
    const span = text.slice(i, j);
    tokens.push({
      id: `tok-${idx++}-${i}`,
      raw: span,
      display: span,
      clickable: false,
      gloss: null,
      speakableText: span,
    });
    i = j;
  }

  // Attach JA phraseNotes over contiguous clickable tokens (len 2..4)
  for (let start = 0; start < tokens.length; start++) {
    if (!tokens[start].clickable || !tokens[start].gloss) continue;
    for (let len = 4; len >= 2; len--) {
      if (start + len > tokens.length) continue;
      const slice = tokens.slice(start, start + len);
      if (!slice.every((t) => t.clickable && t.gloss)) continue;
      const joined = slice.map((t) => t.raw).join("");
      const note = lookupPhrase(joined, "ja", glossary);
      if (note) {
        for (const t of slice) {
          if (t.gloss && !t.gloss.phraseNote) {
            t.gloss = { ...t.gloss, phraseNote: note };
          }
        }
        break;
      }
    }
  }

  return tokens;
}

// ============================================================================
// Latin Tokenization
// ============================================================================

const LATIN_TOKEN_REGEX =
  /_+|\b(?:a\.m\.|p\.m\.|e\.g\.|i\.e\.|vs\.)|[\p{L}\p{M}]+&[\p{L}\p{M}]+|\b\p{L}\d+\b|[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/giu;

function tokenizeLatin(
  text: string,
  lang: string,
  glossary: CourseGlossary | null
): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = new RegExp(LATIN_TOKEN_REGEX.source, "giu");
  let lastIndex = 0;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const gap = text.slice(lastIndex, match.index);
      tokens.push({
        id: `tok-${idx++}-${lastIndex}`,
        raw: gap,
        display: gap,
        clickable: false,
        gloss: null,
        speakableText: "",
      });
    }

    const raw = match[0];
    if (raw.startsWith("_")) {
      tokens.push({
        id: `tok-${idx++}-${match.index}`,
        raw,
        display: raw,
        clickable: false,
        gloss: null,
        speakableText: "",
      });
    } else {
      const gloss = lookupWithMorphology(raw, lang, glossary);
      tokens.push({
        id: `tok-${idx++}-${match.index}`,
        raw,
        display: raw,
        clickable: Boolean(gloss),
        gloss,
        speakableText: raw,
      });
    }

    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex);
    tokens.push({
      id: `tok-${idx}-${lastIndex}`,
      raw: tail,
      display: tail,
      clickable: false,
      gloss: null,
      speakableText: "",
    });
  }

  // Attach multi-word phraseNote (window 5..2 words separated only by whitespace)
  const wordIndices: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.raw && !tok.raw.startsWith("_") && isLatinWordChar(tok.raw[0])) {
      wordIndices.push(i);
    }
  }

  for (let w = 0; w < wordIndices.length; w++) {
    for (let spanWords = 5; spanWords >= 2; spanWords--) {
      if (w + spanWords > wordIndices.length) continue;

      let contiguous = true;
      for (let k = 0; k < spanWords - 1; k++) {
        const leftIdx = wordIndices[w + k];
        const rightIdx = wordIndices[w + k + 1];
        if (rightIdx - leftIdx !== 2) {
          contiguous = false;
          break;
        }
        const between = tokens[leftIdx + 1]?.raw ?? "";
        if (!/^\s+$/.test(between)) {
          contiguous = false;
          break;
        }
      }
      if (!contiguous) continue;

      const selectedTokens = Array.from(
        { length: spanWords },
        (_, k) => tokens[wordIndices[w + k]]
      );
      const phraseStr = selectedTokens.map((t) => t.raw).join(" ");
      const note = lookupPhrase(phraseStr, lang, glossary);
      if (note) {
        for (const t of selectedTokens) {
          if (t.gloss && !t.gloss.phraseNote) {
            t.gloss = { ...t.gloss, phraseNote: note };
          }
        }
        break;
      }
    }
  }

  return tokens;
}

// ============================================================================
// Anti-Spoiler Guard & Public API
// ============================================================================

function buildBlockedSet(blockedAnswers?: string[]): Set<string> {
  const set = new Set<string>();
  for (const ans of blockedAnswers ?? []) {
    for (const variant of [ans, ...ans.split(/\s*\/\s*/)]) {
      for (const candidate of [variant, variant.replace(/\([^)]*\)/g, "")]) {
        const norm = normalizeCompare(candidate);
        if (norm) set.add(norm);
        const tight = normalizeTight(candidate);
        if (tight) set.add(tight);
      }
    }
  }
  return set;
}

function matchesBlockedTranslation(value: string | undefined, blocked: Set<string>): boolean {
  if (!value || blocked.size === 0) return false;
  const variants = [value, ...value.split(/\s*\/\s*/)];
  for (const v of variants) {
    const strippedParens = v.replace(/\([^)]*\)/g, "").trim();
    for (const cand of [v, strippedParens]) {
      const norm = normalizeCompare(cand);
      const tight = normalizeTight(cand);
      if ((norm && blocked.has(norm)) || (tight && blocked.has(tight))) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Tokenizes a target-language sentence into clickable word tokens and plain
 * punctuation/whitespace tokens, resolving Tier 1 course entries, Tier 2 offline
 * lexicons, and Tier 3 morphological stems while enforcing anti-spoiler guards.
 */
export function tokenizeForHints(
  text: string,
  lang: string,
  glossary: CourseGlossary,
  options?: { blockedAnswers?: string[] }
): WordToken[] {
  if (!text) return [];

  const targetLang = normalizeLang(lang || glossary?.lang);
  const effectiveGlossary =
    glossary && (!glossary.lang || glossary.lang === targetLang) ? glossary : null;

  const blocked = buildBlockedSet(options?.blockedAnswers);

  const tokens =
    targetLang === "ja"
      ? tokenizeJapanese(text, effectiveGlossary)
      : tokenizeLatin(text, targetLang, effectiveGlossary);

  if (blocked.size === 0) {
    return tokens;
  }

  // Anti-Spoiler 1: If entire normalized text equals any blockedAnswers entry,
  // make all tokens non-clickable.
  const fullNorm = normalizeCompare(text);
  const fullTight = normalizeTight(text);
  if ((fullNorm && blocked.has(fullNorm)) || (fullTight && blocked.has(fullTight))) {
    return tokens.map((tok) => ({
      ...tok,
      clickable: false,
      gloss: null,
    }));
  }

  return tokens.map((tok) => {
    if (!tok.clickable || !tok.gloss) return tok;
    let nextGloss: WordGlossEntry | null = tok.gloss;

    if (
      (matchesBlockedTranslation(tok.gloss.translationPt, blocked) ||
        matchesBlockedTranslation(tok.gloss.translationEn, blocked))
    ) {
      return {
        ...tok,
        clickable: false,
        gloss: null,
      };
    }

    if (
      nextGloss.phraseNote &&
      (matchesBlockedTranslation(nextGloss.phraseNote.translationPt, blocked) ||
        matchesBlockedTranslation(nextGloss.phraseNote.translationEn, blocked))
    ) {
      const { phraseNote: _omitted, ...rest } = nextGloss;
      nextGloss = rest;
    }

    return nextGloss === tok.gloss ? tok : { ...tok, gloss: nextGloss };
  });
}
