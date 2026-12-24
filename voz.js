// Entende um pedido falado ou escrito, em português, e devolve o que criar.
// Roda inteiro no aparelho, só com regras: o texto não vai para nenhum serviço.
// entender('tomar banho toda manhã às 6. Comprar desodorante e barbeador', hoje, agora)
//   → [{ tipo: 'rotina' | 'tarefa' | 'lembrete' | 'meta', nome, data, hora, periodo, repete, soTrab, claro, feito }]
// `feito` = { data, hora, ini }: a pessoa contou que fez algo que ainda não existia, então cria e já marca.
const Voz = (() => {
  // Uma letra vira uma letra: as posições no texto simples valem no texto original.
  const plano = (s) => Array.from(s, (c) => { const x = c.normalize('NFD')[0].toLowerCase(); return x.length === c.length ? x : c; }).join('');
  const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30 };
  const N = `(\\d{1,2}|${Object.keys(NUMEROS).sort((a, b) => b.length - a.length).join('|')})`, num = (t) => NUMEROS[t] ?? +t;
  const SEMANA = ['doming', 'segund', 'terc', 'quart', 'quint', 'sext', 'sabad'], MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const DIA = '(?:domingo|segunda|terca|quarta|quinta|sexta|sabado)', FEIRA = '(?:[ -]feiras?)?', qualDia = (t) => SEMANA.findIndex((x) => t.startsWith(x));
  const PERIODO = { manha: 0, tarde: 1, noite: 2, madrugada: 0 }, dois = (n) => String(n).padStart(2, '0');

  // ---------- horários com começo e fim: "das 11 às 11:15", "por 20 minutos", "faz meia hora" ----------
  const PALAVRAS = Object.keys(NUMEROS).sort((a, b) => b.length - a.length).join('|');
  const HORA = `(\\d{1,2}|meio[ -]dia|meia[ -]noite|${PALAVRAS})(?:\\s?(?:horas?|hs|h)(?![a-z])\\s?(?:e )?(\\d{2}|meia)?|:(\\d{2})(?:\\s?h\\b)?)?(?:\\s+e (meia|quinze|trinta|\\d{2})\\b)?(?:\\s+(?:d[ao]|a) (manha|tarde|noite|madrugada))?`;
  const FAIXA = new RegExp(`\\b(?:(das|de|da|do|entre(?: as| a| o)?|desde as|as|a|ao) )?${HORA}\\s+(as|a|ao|ate(?: as| a| o| ao)?|e(?: (?:terminei|acabei|parei|sai)(?: as| a)?)?) ${HORA}(?![\\d/:]|\\s*(?:pag|copo|minut|dias?\\b|semana|vez|reais|km|rep))`);
  const DURA = `(?:(\\d{1,3}|${PALAVRAS}) (minutos?|min|horas?)(?: e (meia|\\d{1,2}|quinze|trinta)(?: minutos?)?)?|(meia hora))`;
  const emMinutos = (m, k) => (m[k + 3] ? 30 : num(m[k]) * (m[k + 1][0] === 'h' ? 60 : 1) + (m[k + 2] ? (m[k + 2] === 'meia' ? 30 : num(m[k + 2])) : 0));
  const emTexto = (n) => `${dois(Math.floor(n / 60))}:${dois(n % 60)}`, paraMin = (h) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  /** Tira do texto "das X às Y". Devolve { s, ini, fim, per } em minutos, sem decidir manhã ou tarde; null = não há. */
  function faixa(s) {
    const p = plano(s), m = p.match(FAIXA);
    if (!m || /(?:\bdia|\/)\s*$/.test(p.slice(0, m.index)) || (m[7][0] === 'e' && m[7].length === 1 && !/^entre/.test(m[1] || ''))) return null;
    const ler1 = (k) => { const a = m[k].startsWith('meio') ? 12 : m[k].startsWith('meia') ? 0 : num(m[k]), x = m[k + 1] || m[k + 2] || m[k + 3]; return { n: a * 60 + (!x ? 0 : x === 'meia' ? 30 : num(x)), min: !!x, per: PERIODO[m[k + 4]], certa: /^mei[oa][ -]/.test(m[k]) }; };
    const a = ler1(2), b = ler1(8);
    if (a.n >= 1440 || b.n >= 1440 || (!m[1] && !a.min && !b.min && !/h/.test(m[0])) || (!m[1] && a.n > b.n)) return null;
    const per = a.per ?? b.per; let ini = a.n, fim = b.n;
    if (per > 0) { if (ini < 720 && !a.certa) ini += 720; if (fim < 720 && !b.certa) fim += 720; }
    if (fim < ini && fim < 720) fim += 720; // "das 11 às 1"
    if (fim < ini || fim >= 1440) return null;
    return { s: s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length), ini, fim, certa: per !== undefined || ini >= 720 || a.certa || b.certa };
  }

  // ---------- separar os pedidos ----------
  const CHAMADA = '(?:(?:por favor|tambem|eu|me|pode|preciso(?: de)?|quero|queria|vou|bora|tenho que|tem que|nao (?:me )?deixa(?:r)? (?:eu )?esquecer(?: de)?|(?:me )?lembr[ae](?:r|-me)?(?: de)?|adicion[ae]r?|coloc[ae]|coloque|cri[ae]r?|anot[ae]|inclu[ia]r?|bot[ae]|poe)\\s+)';
  const PEDE = new RegExp(`^(?:me lembr|lembrar|lembrete|adicion|cria|crie|coloca|coloque|anota|anote|inclu|bota |poe |nao (?:me )?deixa|(?:uma |um )?(?:rotina|tarefa|meta|lembrete)\\b)`);
  const naoVerbo = /^(?:bar|par|mar|ar|lar|celular|colar|acucar|lugar|colher|mulher|talher|por|cor|flor|super|hamburguer|particular|\w*(?:d|t|s|l|n|i|h|m)or)$/;
  const verbo = (t) => { const p = t.replace(new RegExp('^' + CHAMADA + '*'), '').match(/^[a-z]+/); return !!p && /(?:ar|er|ir|or)$/.test(p[0]) && !naoVerbo.test(p[0]); };
  const compra = (t) => /\bcomprar\b/.test(t);
  /** Cada pedido é um pedaço que começa com um verbo ou com "me lembra", "cria" e parecidos. O resto continua o anterior. */
  function pedacos(frase) {
    const l = []; let fim = 0;
    const p = plano(frase), corta = /\s*[,;]\s*(?:e\s+)?|\s+e\s+(?=\S)|\s+(?=(?:me lembr[ae]|comprar)\b)/g, cortes = [];
    for (let m; (m = corta.exec(p));) { cortes.push([m.index, m.index + m[0].length]); if (!m[0].length) corta.lastIndex++; }
    for (const [a, b] of [...cortes, [p.length, p.length]]) {
      const t = p.slice(fim, a), junto = l.length && !(PEDE.test(t) || verbo(t)), antes = l.at(-1);
      // "preciso comprar", "me lembra de comprar": o verbo ainda é do mesmo pedido.
      const aberto = antes && new RegExp(`^(?:${CHAMADA})*(?:de|que|para|pra|uma?|o|ir|lembrete|tarefa|rotina|\\s)*$|\\b(?:de|que|para|pra|ir|vou|preciso|quero) $`).test(plano(frase.slice(antes[0], antes[1])) + ' ');
      if (junto || aberto) antes[1] = a; else if (t.trim()) l.push([fim, a]);
      fim = b;
    }
    return l.map(([a, b]) => frase.slice(a, b).trim()).filter(Boolean);
  }

  // ---------- ler dia, hora e repetição, tirando do texto o que foi lido ----------
  function ler(texto, hoje, agora) {
    const x = { s: ' ' + texto + ' ' };
    const tirar = (re) => { const m = plano(x.s).match(re); if (m) x.s = x.s.slice(0, m.index) + ' ' + x.s.slice(m.index + m[0].length); return m; };
    const rep = (tipo, cada = 1, dias = [], dia = 1) => { x.repete = { tipo, cada, dias, dia }; };
    const tipo = tirar(/\b(?:(?:adicion|coloc|cri|bot|inclu|anot)\w*\s+)?(?:n[ao]s?|como|uma?|de|a)?\s*(?:minhas?\s+|nova\s+|novo\s+)?(rotina|tarefa|lembrete|meta)s?(?:\s+(?:de|do|da|para|pra) hoje)?\s*(?::|\b(?:de|do|da|para|pra|que)\b(?! (?:manha|tarde|noite)\b))?/);
    if (tipo) { x.tipo = tipo[1]; if (/hoje/.test(tipo[0])) x.data = hoje; }
    if (tirar(/\b(?:nao (?:me )?deixa(?:r)? (?:eu )?esquecer|(?:me )?lembr[ae](?:r|-me)?)(?: (?:de|que))?\b/) && !x.tipo) x.tipo = 'lembrete';
    let m;
    // repetição
    if (tirar(/\b(?:n?os |todos os |todo )?dias? (?:de trabalho|que eu trabalh\w+)\b|\bquando (?:eu )?(?:for|vou) (?:trabalhar|para o trabalho|pro trabalho)\b/)) { rep('diaria'); x.soTrab = true; }
    else if (tirar(/\b(?:(?:n?os|todos os) )?dias (?:de semana|uteis)\b/)) rep('semanal', 1, [1, 2, 3, 4, 5]);
    else if ((m = tirar(new RegExp(`\\b(?:todos os |todo )?dia (?:sim,? )(?:e )?(?:dia |outro )?nao\\b`)))) rep('diaria', 2);
    else if ((m = tirar(new RegExp(`\\b(?:a )?cada ${N} (dias?|semanas?)\\b|\\bde ${N} em \\w+ (dias?|semanas?)\\b`)))) { const n = num(m[1] || m[3]); if ((m[2] || m[4])[0] === 'd') rep('diaria', Math.min(30, n)); else rep('semanal', Math.min(4, n), [Regras.diaSemana(hoje)]); }
    else if (tirar(/\bquinzenal(?:mente)?\b/)) rep('diaria', 15);
    else if ((m = tirar(new RegExp(`\\bde (${DIA})${FEIRA} a (${DIA})${FEIRA}`)))) { const l = []; for (let a = qualDia(m[1]), k = 0; k < 7; k++, a = (a + 1) % 7) { l.push(a); if (a === qualDia(m[2])) break; } rep('semanal', 1, l.sort()); }
    else if ((m = tirar(new RegExp(`\\b(?:tod[oa]s?(?: [oa]s?)?|aos|nas|as) (?=${DIA})(?:(?:,? e |, ?| )?(?:tod[oa]s?(?: [oa]s?)? |aos |nas |as |n[oa] )?${DIA}s?${FEIRA})+`))) || (m = tirar(new RegExp(`\\b${DIA}s${FEIRA}(?:(?:,? e |, ?)${DIA}s?${FEIRA})*`))) || (m = tirar(new RegExp(`\\b(?:n?[oa]s? )?${DIA}${FEIRA}(?:(?:,? e |, ?)(?:n?[oa]s? )?${DIA}${FEIRA})+\\b`)))) rep('semanal', 1, [...new Set((m[0].match(new RegExp(DIA, 'g')) || []).map(qualDia))].sort());
    else if (tirar(/\b(?:tod[oa]s? (?:[oa]s? )?|n?os |aos )(?:fim|fins) de semana\b/)) rep('semanal', 1, [0, 6]);
    else if ((m = tirar(/\btodo dia (\d{1,2})\b(?!\s*(?:h|:))/)) && +m[1] >= 1 && +m[1] <= 31) rep('mensal', 1, [], +m[1]);
    else if (tirar(/\b(?:todo santo dia|todos os dias|todo dia|diariamente)\b/)) rep('diaria');
    else if ((m = tirar(/\btod[oa]s? (?:[oa]s )?(manha|tarde|noite)s?\b/))) { rep('diaria'); x.periodo = PERIODO[m[1]]; }
    else if (tirar(/\b(?:toda semana|(?:uma vez )?por semana|semanalmente)\b/)) rep('semanal', 1, [Regras.diaSemana(hoje)]);
    else if (tirar(/\b(?:todo mes|(?:uma vez )?por mes|mensalmente)\b/)) rep('mensal', 1, [], +hoje.slice(8));
    // hora: "às 7", "às 7 e meia da noite", "7h30", "19:30", "meio-dia"
    const DEPOIS = `(?:\\s+(?:d[ao]|de|a) (manha|tarde|noite|madrugada))?`, MIN = `(\\d{2}|meia|quinze|trinta)`;
    const minuto = (t) => (!t ? 0 : t === 'meia' ? 30 : num(t));
    let h = null;
    const entre = faixa(x.s);
    if (entre) { x.s = entre.s; x.fim = entre.fim; h = [Math.floor(entre.ini / 60), entre.ini % 60, entre.certa ? 'certa' : undefined]; }
    else if ((m = tirar(new RegExp(`\\b(?:daqui (?:a )?|em )${N} (minutos?|horas?)\\b`)))) {
      const t = +agora.slice(0, 2) * 60 + +agora.slice(3, 5) + num(m[1]) * (m[2][0] === 'h' ? 60 : 1);
      x.hora = `${dois(Math.floor((t % 1440) / 60))}:${dois(t % 60)}`; x.data = Regras.somar(hoje, Math.floor(t / 1440));
    } else if ((m = tirar(new RegExp(`\\b(?:ao |a |as )?(meio[ -]dia|meia[ -]noite)(?: e (meia))?\\b`)))) h = [m[1].startsWith('meio') ? 12 : 0, m[2] ? 30 : 0, 'certa'];
    else if ((m = tirar(new RegExp(`\\b(?:(?:as|a partir das|pelas|la pelas|ate as|para as|das) )?(\\d{1,2})(?::|\\s?h\\s?)(\\d{2})(?:\\s?h)?\\b${DEPOIS}`)))) h = [+m[1], +m[2], m[3]];
    else if ((m = tirar(new RegExp(`\\b(?:as|a partir das|la pelas|pelas|ate as|para as|a(?= (?:uma|1)\\b)) ${N}(?:\\s?(?:h|hs|horas?)\\b)?(?:\\s+e ${MIN}\\b)?(?: em ponto)?${DEPOIS}(?=\\s*(?:$|[,.;!?])|\\s+(?:e|todo|toda|todos|todas|de|do|da|em|no|na|nos|nas|para|pra|por|antes|depois|hoje|amanha|so|somente|agora|ate|dia|${DIA}|[a-z]+(?:ar|er|ir))\\b)`)))) h = [num(m[1]), minuto(m[2]), m[3]];
    // dia
    const dia = (d) => { x.data = x.data || d; }, proximo = (w) => Regras.somar(hoje, ((w - Regras.diaSemana(hoje) + 6) % 7) + 1);
    if (tirar(/\bdepois de amanha\b/)) dia(Regras.somar(hoje, 2));
    else if (tirar(/\bamanha\b/)) dia(Regras.somar(hoje, 1));
    else if (tirar(/\bhoje\b/)) dia(hoje);
    else if ((m = tirar(new RegExp(`\\bdaqui (?:a )?${N} (dias?|semanas?)\\b`)))) dia(Regras.somar(hoje, num(m[1]) * (m[2][0] === 'd' ? 1 : 7)));
    else if ((m = tirar(new RegExp(`\\b(?:(?:n?o|para o|pro|ate o) )?dia (\\d{1,2})(?:(?: de |/)(${MESES.join('|')}|\\d{1,2}))?\\b`))) || (m = tirar(/\b(?:em |no |ate )?(\d{1,2})\/(\d{1,2})\b/))) {
      const d = +m[1], mes = m[2] && (MESES.includes(m[2]) ? MESES.indexOf(m[2]) + 1 : +m[2]); let [a, b] = [+hoje.slice(0, 4), mes || +hoje.slice(5, 7)];
      const em = () => { const base = `${a}-${dois(b)}-01`; return `${a}-${dois(b)}-${dois(Math.min(d, Regras.ultimoDia(base)))}`; };
      if (d >= 1 && d <= 31 && b >= 1 && b <= 12) { if (em() < hoje) { if (mes) a++; else if (++b > 12) { b = 1; a++; } } dia(em()); }
    } else if (!x.repete && (m = tirar(new RegExp(`\\b(?:(?:n?[oa]|nest[ae]|ness[ae]|est[ae]|ess[ae]|ate [oa]|proxim[oa]|para [oa]|pr[oa]) )*(${DIA})${FEIRA}(?: que vem| agora)?\\b(?! (?:via|mao|vez|parte|opcao))`)))) dia(proximo(qualDia(m[1])));
    else if (tirar(/\b(?:n?[oa] |nesse |neste )?(?:proximo )?(?:fim de semana)\b/)) dia(Regras.diaSemana(hoje) === 6 ? hoje : proximo(6));
    else if (tirar(/\b(?:n?a )?(?:semana que vem|proxima semana)\b/)) dia(proximo(1));
    // período: "de manhã", "à noite". "Café da manhã" e "lanche da tarde" são nomes, e ficam.
    const per = [...plano(x.s).matchAll(/(^|\S*)\s+(?:de|da|pela|a|na|no periodo da) (manha|tarde|noite|madrugada)\b/g)].find((y) => !/^(?:cafe|lanche)$/.test(y[1]));
    if (per) { x.periodo = PERIODO[per[2]]; const a = per.index + per[1].length; x.s = x.s.slice(0, a) + ' ' + x.s.slice(per.index + per[0].length); }
    // "De novo" e "agora" dizem que é coisa de hoje, não o nome do que fazer.
    if (tirar(/\b(?:de novo|outra vez|mais uma vez|novamente)\b/)) x.denovo = true;
    if (tirar(/\b(?:agora(?: mesmo)?|mais tarde|daqui a pouco|logo mais|ainda hoje)\b/)) { x.logo = true; dia(hoje); }
    if (h && h[0] < 24 && h[1] < 60) {
      let [a, b, d] = h; const p = d && d !== 'certa' ? PERIODO[d] : d ? null : x.periodo;
      if (d !== 'certa' && a < 12) {
        if (p === 1 || p === 2) a += 12; // "8 da noite"
        else if (p === undefined && a < 5) a += 12; // "às 3", sem dizer de quê, é da tarde
        else if (p === undefined && x.data === hoje && `${dois(a)}:${dois(b)}` <= agora) a += 12; // hoje às 6, dito à tarde
      } else if (a === 12 && p === 2) a = 0;
      x.hora = `${dois(a)}:${dois(b)}`;
    }
    return x;
  }

  const INICIO = new RegExp('^(?:' + CHAMADA.slice(0, -4) + ')\\b|(?:e|ai|entao|oi|de|do|da|o|a|os|as|um|uma|uns|umas|que|para|pra|no|na|nova|novo|minha|meu|ir(?! (?:a|ao|aos|as|na|no|nas|nos|para|pra|pro|em)\\b))\\b|[-,:;.!?])\\s*');
  const FIM = /(?:\s+(?:de|da|do|em|no|na|nos|nas|as|a|o|e|para|pra|por|que|com|ate|pelas)|[\s,:;.!?-])+$/;
  function nomear(s) {
    s = s.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
    for (let m; (m = plano(s).match(INICIO)) && m[0].length < s.length;) s = s.slice(m[0].length);
    const f = plano(s).match(FIM); if (f) s = s.slice(0, f.index);
    return s ? (s[0].toUpperCase() + s.slice(1)).slice(0, 120) : '';
  }

  /** "Presto barba, desodorante e sabonete" → três nomes. */
  const dividir = (s) => s.split(/\s*[,;\n]\s*(?:e\s+)?|\s+e\s+/i).map(nomear).filter(Boolean);
  /** Lista de compras: cada coisa vira um item, com "Comprar" na frente. */
  function separarCompras(s) {
    const k = plano(s).match(/\bcomprar\b/);
    return k ? dividir(s.slice(k.index + k[0].length)).map((n) => 'Comprar ' + n[0].toLowerCase() + n.slice(1)) : [];
  }

  function entender(texto, hoje, agora) {
    const saida = [];
    for (const frase of texto.normalize('NFC').split(/[.!?;]+(?:\s+|$)|\n+/).filter((t) => t.trim())) {
      const l = pedacos(frase).map((p) => ({ ...ler(p, hoje, agora), compra: compra(plano(p)), quer: /\b(?:quero|queria|vou|preciso|tenho que|pretendo|bora)\b/.test(plano(p)), pedido: PEDE.test(plano(p)) || (verbo(plano(p)) && !/^nao /.test(plano(p))) }));
      // "Tomar banho e escovar os dentes toda noite": o que está dito uma vez vale para os dois.
      l.forEach((x, k) => {
        const perto = (f) => l.slice(k + 1).find(f) || l.slice(0, k).reverse().find(f);
        x.final = { tipo: x.tipo, repete: x.repete, periodo: x.periodo, data: x.data, soTrab: x.soTrab };
        if (x.compra) return;
        const r = !x.repete && !x.data && perto((y) => y.repete && !y.compra); if (r) Object.assign(x.final, { repete: r.repete, soTrab: r.soTrab });
        const d = !x.repete && !x.data && !r && perto((y) => y.data && !y.compra); if (d) x.final.data = d.data;
        const p = x.periodo === undefined && !x.hora && l.slice(k + 1).find((y) => y.periodo !== undefined); if (p) x.final.periodo = p.periodo;
        const t = !x.tipo && l.slice(0, k).reverse().find((y) => y.tipo && !y.compra); if (t) x.final.tipo = t.tipo;
      });
      for (const x of l) {
        const { repete, data = '', soTrab } = x.final, hora = x.hora || '', dito = x.final.tipo;
        // "Agora de noite quero treinar de novo": coisa de um dia só, na lista do dia, sem virar rotina.
        const umDia = !repete && !dito && !x.compra && (x.denovo || x.logo || ((hora || x.final.periodo !== undefined) && x.quer));
        for (const nome of x.compra ? separarCompras(x.s) : [nomear(x.s)].filter(Boolean).map((n) => (umDia && x.denovo ? n + ' de novo' : n))) {
          const periodo = hora ? Regras.periodoDaHora(hora) : x.final.periodo ?? (umDia && x.logo ? Regras.periodoDaHora(agora) : undefined) ?? Regras.periodoPeloNome(nome) ?? (umDia ? Regras.periodoDaHora(agora) : undefined);
          const raro = repete && (repete.tipo === 'mensal' || (repete.tipo === 'diaria' && repete.cada >= 7));
          const tipo = umDia ? 'hoje' : repete ? (dito === 'rotina' || (dito !== 'tarefa' && !raro && !x.compra) ? 'rotina' : 'tarefa')
            : dito ? dito : x.compra ? 'lembrete' : data ? 'tarefa' : hora || x.final.periodo !== undefined ? 'rotina' : 'lembrete';
          // `claro`: dá para criar sem perguntar. Uma frase solta, sem verbo nem dia, passa pela conferência.
          const claro = x.pedido || x.compra || !!(dito || repete || ((data || hora) && !/^nao\b/.test(plano(nome))));
          saida.push({ tipo, nome, claro, data: tipo === 'hoje' ? data || hoje : tipo === 'rotina' || tipo === 'meta' ? '' : data, hora, ...((tipo === 'rotina' || tipo === 'hoje') && periodo !== undefined ? { periodo } : {}), ...(soTrab && tipo === 'rotina' ? { soTrab: true } : {}),
            repete: repete || { tipo: tipo === 'rotina' ? 'diaria' : 'nunca', cada: 1, dias: [], dia: 1 } });
        }
      }
    }
    return saida.slice(0, 20);
  }
  // ---------- comandos: marcar, anotar, mudar, pausar, apagar e perguntar ----------
  const IRREGULAR = { li: 'ler', ler: 'ler', lendo: 'ler', leitura: 'ler', leituras: 'ler', ducha: 'banh', chuveiro: 'banh', malhei: 'trein', malhar: 'trein', exercitei: 'trein', exercicio: 'trein', exercicios: 'trein', calistenia: 'trein', fiz: 'faz', fazer: 'faz', feito: 'faz', fui: 'ir', ir: 'ir' };
  const VAZIAS = new Set('o a os as um uma uns umas de do da dos das no na nos nas em e ao com por para pra pro que eu me meu minha meus minhas ja hoje ontem agora aqui hora horas minuto minutos min pagina paginas copo copos mais so la de'.split(' '));
  const LEVES = new Set(['tom', 'faz', 'ir', 'compr', 'pass']);
  /** "Tomei", "tomar" e "tomando" viram a mesma raiz; "treino" e "treinei" também. */
  function raiz(p) {
    if (IRREGULAR[p]) return IRREGULAR[p];
    const r = p.replace(/(?:amento|imento)$/, '').replace(/(?:ando|endo|indo|ar|er|ir|ei|ou|ado|ido|ada|ida|[aeiou]s?|s)$/, '');
    return (r.length >= 3 ? r : p).replace(/qu$/, 'c').replace(/gu$/, 'g');
  }
  const raizes = (t) => [...new Set(plano(t).split(/[^a-z0-9]+/).filter((p) => p && !VAZIAS.has(p)).map(raiz))], peso = (r) => (/^\d/.test(r) ? 0.1 : LEVES.has(r) ? 0.3 : 1);
  const soma = (l) => l.reduce((s, r) => s + peso(r), 0);
  /** De 0 a 1: quanto do que foi dito está no nome, e quanto do nome foi dito. */
  function parecido(dito, nome) {
    const q = raizes(dito), n = raizes(nome), junto = q.filter((r) => n.includes(r)), tudo = soma(q);
    if (!junto.some((r) => peso(r) === 1) && !(junto.length && junto.length === q.length && q.length > 1)) return 0;
    const cobre = soma(junto) / tudo; return cobre < 0.6 ? 0 : cobre * 0.7 + (soma(junto) / soma(n)) * 0.3;
  }

  const ENCHE = /^(?:(?:(?:(?:so )?(?:quero|queria|gostaria de|preciso|vim) )?(?:te )?(?:informar|avisar|dizer|contar|registrar) que|comecei(?: a)?|oi|entao|ai|e|eu|hoje|ontem|anteontem|agora|tambem|por favor|pode|voce pode|ja)\s+)+/;
  const PASSADO = /^(?:me )?(?!(?:sei|lei|rei|gostei|pensei|errei|esperei|fiquei|tentei)\b)(?:[a-z]{2,}ei|li|bebi|comi|fiz|fui|dormi|corri|escrevi|assisti|abri|varri|medi|pedi|reli|sai)\b/;
  const PERGUNTA = /^(?:(?:o )?que (?:(?:eu|mais|ainda) )*(?:falta|tenho|preciso|tem|ficou|sobrou|devo|vou)\b|quais? |falta (?:o que|alguma)|quant[oa]s? |que horas|me (?:diz|fala|mostra)\b|mostra\b|lista de compras|meus lembretes|como (?:esta|ta|foi|vai) )/;
  const IMPERATIVO = /^(?:passa|passe|muda|mude|troca|troque|adia|adie|remarca|remarque|move|mova|joga|jogue|empurra)\b/, TALVEZ = /^(?:passar|mudar|trocar|adiar|remarcar|mover|bota|coloca|poe|deixa)\b/;
  /** Que comando é este pedaço? '' = nenhum: é para criar. */
  function qualComando(t) {
    if (/^(?:eu )?comecei\b.*\b(?:terminei|acabei|parei)\b/.test(t.trim())) return 'feito';
    const s = t.trim().replace(ENCHE, '');
    if (PERGUNTA.test(s)) return 'pergunta';
    if (/^cheguei(?: (?:em|na minha|agora em) casa)?$/.test(s.replace(/ (?:agora|as .*)$/, ''))) return 'chegar';
    if (/^(?:desmarca|desmarque|desmarcar)\b/.test(s) || (/^nao /.test(s) && PASSADO.test(s.slice(4)))) return 'desfazer';
    if (/^(?:acabei(?: de)?|terminei(?: de)?|conclui|finalizei|completei)\b/.test(s) || PASSADO.test(s)) return 'feito';
    if (/^(?:marca|marque|marcar|coloca|risca|da)\b.*\b(?:feit[oa]s?|concluid[oa]s?|pront[oa]s?|ok|check)\b/.test(s) || /\b(?:feit[oa]s?|concluid[oa]s?)$/.test(s)) return 'feito';
    if (/^(?:apag(?:a|ue|ar)|exclu(?:i|a|ir)|remov(?:e|a|er)|delet(?:a|e|ar)|tir[ae]|cancel(?:a|e|ar))\b/.test(s)) return 'apagar';
    if (/^(?:paus(?:a|e|ar)|suspend(?:e|a|er))\b/.test(s)) return 'pausar';
    if (/^(?:retom(?:a|e|ar)|despausa\w*|volta(?:r)? (?:com|a|para)|tira da pausa)\b/.test(s)) return 'retomar';
    if (IMPERATIVO.test(s) || TALVEZ.test(s)) return 'mudar';
    return '';
  }
  /** Separa a frase em trechos, cada um com o seu comando. O que não é comando segue para `entender`. */
  function trechos(frase) {
    const p = plano(frase), corta = /\s*[,;]\s*(?:e\s+)?|\s+e\s+(?!(?:meia|quinze|trinta|\d{1,2}(?::\d\d|h\d*)?)\b(?! (?:pag|copo|garraf))|(?:terminei|acabei|parei|sai) (?:as? )?\d)|\s+(?=(?:ja [a-z]+(?:ei|i)|bebi|li|comi|fiz|[a-z]{3,}ei)\b)/g, l = []; let de = 0;
    const cortes = [...p.matchAll(corta)].filter((m) => m[0].trim() || !/^\s+(?:terminei|acabei|parei) (?:as? )?\d/.test(p.slice(m.index)) && !/(?:^|\s)(?:ja|eu|me|nao|que|quando|hoje|ontem|anteontem|tambem|depois|o|a)$/.test(p.slice(0, m.index)));
    for (const [a, b] of [...cortes.map((m) => [m.index, m.index + m[0].length]), [p.length, p.length]]) {
      const t = p.slice(de, a).trim(), ant = l.at(-1);
      if (t) {
        const c = qualComando(t), cria = PEDE.test(t) || verbo(t);
        if (c || !ant || (ant.c && cria)) l.push({ c, partes: [[de, a]] });
        else if (ant.c) ant.partes.push([de, a]); else ant.partes[0][1] = a;
      }
      de = b;
    }
    return l.map((x) => ({ c: x.c, partes: x.partes.map(([a, b]) => frase.slice(a, b).trim()), inteiro: frase.slice(x.partes[0][0], x.partes.at(-1)[1]).trim() }));
  }

  /** `alvos` = [{ id, nome, tipo, fez, hora, periodo, copos, paginas, pausada, cita }]. Devolve os mais parecidos, do melhor para o pior. */
  function achar(dito, alvos, acao, { periodo, tipo, agora }) {
    const serve = { feito: () => true, desfazer: () => true, apagar: (a) => a.item || a.tipo === 'meta', mudar: (a) => a.item, pausar: (a) => a.tipo === 'rotina', retomar: (a) => a.pausada }[acao];
    const perto = agora < '14:00' ? 0 : 2;
    return alvos.filter(serve).map((a) => {
      let n = parecido(dito, a.nome); if (!n) return null;
      const p = a.hora ? Regras.periodoDaHora(a.hora) : a.periodo ?? Regras.periodoPeloNome(a.nome);
      if (periodo !== undefined && p !== null && p !== undefined) n += p === periodo ? 0.15 : -0.15;
      else if (!a.item && a.periodo !== undefined) n += a.periodo === perto ? 0.06 : -0.06;
      if (tipo && a.item) n += a.tipo === tipo ? 0.1 : -0.1;
      if (acao === 'feito' && a.fez) n -= 0.1;
      if (acao === 'desfazer' && a.fez) n += 0.3;
      return { a, n };
    }).filter(Boolean).sort((x, y) => y.n - x.n);
  }
  function escolher(dito, alvos, acao, o) {
    const l = achar(dito, alvos, acao, o), [um, dois] = l;
    if (!um) return { alvo: '', opcoes: [] };
    const passo = l.find((x) => um.n - x.n <= 0.1 && x.a.cita?.includes(um.a.id)); // o passo da lista marca a rotina junto
    const ganhou = passo || um, igual = (x) => raizes(x.a.nome).join() === raizes(dito).join(), duvida = dois && um.n - dois.n < 0.05 && !passo && !(igual(um) && !igual(dois)) && !dois.a.cita?.includes(um.a.id) && !um.a.cita?.includes(dois.a.id);
    return { alvo: duvida ? '' : ganhou.a.id, opcoes: l.slice(0, 8).map((x) => x.a.id) };
  }

  // ---------- o que foi feito e ainda não existe no app ----------
  const INFINITIVO = { fiz: 'fazer', fui: 'ir', li: 'ler', bebi: 'beber', comi: 'comer', dormi: 'dormir', corri: 'correr', escrevi: 'escrever', assisti: 'assistir', abri: 'abrir', varri: 'varrer', medi: 'medir', pedi: 'pedir', reli: 'reler', sai: 'sair' };
  /** "Fiz", "paguei", "dancei" → "fazer", "pagar", "dançar". O que não é passado volta igual. */
  function infinitivo(p) {
    const s = plano(p); if (INFINITIVO[s]) return INFINITIVO[s];
    if (!PASSADO.test(s)) return p;
    return p.slice(0, -2).replace(/qu$/i, 'c').replace(/gu$/i, 'g').replace(/c$/i, (c) => (/quei$/.test(s) ? c : 'ç')) + 'ar';
  }
  /** O que criar a partir de "fiz o exercício": { tipo, nome, periodo, repete, certo }, ou null se não deu para saber o quê. */
  function novoDe(x, data, agora) {
    const l = nomear(x.s.replace(/(^|\s)(?:agora(?: (?:h[áa] )?pouco| mesmo)?|hoje|j[áa]|tamb[ée]m|aqui)(?=\s|$)/gi, ' ')).split(' '), me = /^me$/i.test(l[0]) ? 1 : 0, era = plano(l[me] || ''), fez = PASSADO.test(era);
    l[me] = infinitivo(l[me] || '');
    const nome = nomear(l.join(' ').replace(/^(fazer) (?:(?:o|a|os|as) )?(?:meus?|minhas?) /i, '$1 ').replace(/^fazer o (?=exerc[íi]cio|treino)/i, 'fazer ').replace(/^(?:me )?exercitar\b/i, 'fazer exercício')), p = plano(nome);
    if (nome.length < 3 || /^(?:(?:fazer|ir|terminar|comer|beber|ler) ?)?(?:tudo|nada|isso|isto|aquilo|el[ea]s?|ess[ea]s?|est[ea]s?|coisas?|la)?$/.test(p)) return null;
    // Vira rotina o que costuma se repetir. Conta paga, compra e conserto são coisas de uma vez.
    const umaVez = /^(?:pagar|comprar|marcar|agendar|vender|enviar|mandar|ligar|buscar|levar|entregar|terminar|cortar|consertar|trocar|sair)\b/.test(p), t = Regras.tema({ nome });
    const tipo = x.repete ? 'rotina' : x.tipo === 'lembrete' ? 'tarefa' : x.tipo || (!umaVez && (['dentes', 'agua', 'estudo', 'desenho', 'movimento', 'comida', 'sono'].includes(t) || /\b(?:banho|ducha|skin ?care)\b|^(?:banhar|meditar)\b/.test(p)) ? 'rotina' : 'tarefa');
    // Exercício segue o treino da manhã nos dias de trabalho, então não fica preso ao período em que foi contado.
    const periodo = Regras.ehExercicio(nome) ? undefined : x.periodo ?? Regras.periodoPeloNome(nome) ?? (agora ? Regras.periodoDaHora(agora) : undefined);
    return { tipo, nome, data: tipo === 'tarefa' ? data : '', hora: '', ...(tipo === 'rotina' && periodo !== undefined ? { periodo } : {}), repete: tipo === 'rotina' ? x.repete || { tipo: 'diaria', cada: 1, dias: [], dia: 1 } : { tipo: 'nunca', cada: 1, dias: [], dia: 1 },
      certo: !fez || !/^(?:che|ach|com[ec]|par|atras|falh|esper|consegu|precis|acord|cans|acab|cheg|desist|dev|us|troqu|mud|ficou)[a-z]*ei$/.test(era) };
  }

  function comando({ c, partes, inteiro }, hoje, agora, alvos) {
    /** Quando foi: começo e fim ditos, ou a duração até agora. Na dúvida entre manhã e tarde, vale o período do item. */
    const quandoFoi = (t, data) => {
      const f = faixa(t); if (f) return { t: f.s, ini: f.ini, fim: f.fim, certa: f.certa };
      let m = plano(t).match(new RegExp(`\\s*\\b(?:(?:ha|faz|tem) ${DURA}(?: atras)?|${DURA} atras)\\b`));
      if (m && data === hoje) { const n = paraMin(agora) - emMinutos(m, m[1] || m[4] ? 1 : 5); if (n >= 0) return { t: t.slice(0, m.index) + t.slice(m.index + m[0].length), fim: n, certa: true }; }
      m = plano(t).match(new RegExp(`\\s*\\b(?<!\\b(?:as|a|das|pelas|umas|ate|ate as|la pelas) )(?:(?:por|durante|uns|umas) )*${DURA}\\b`));
      if (!m) return { t };
      const resto = t.slice(0, m.index) + t.slice(m.index + m[0].length), x = ler(resto, hoje, agora), dura = emMinutos(m, 1);
      if (x.hora) return { t: resto, dura };
      return data === hoje && paraMin(agora) >= dura ? { t: resto, ini: paraMin(agora) - dura, fim: paraMin(agora), certa: true } : { t: resto };
    };
    const limpa = (t) => { const p = plano(t), m = p.match(ENCHE); return m ? t.slice(m[0].length) : t; };
    let data = hoje; const passado = plano(inteiro).match(/\b(?:ante)?ontem\b/); if (passado) data = Regras.somar(hoje, passado[0] === 'ontem' ? -1 : -2);
    const semOntem = (t) => { const m = plano(t).match(/\s*\b(?:ante)?ontem\b/); return m ? t.slice(0, m.index) + t.slice(m.index + m[0].length) : t; };
    if (c === 'chegar') return [{ acao: 'chegar', dito: inteiro, alvo: 'chegar', opcoes: [], hora: ler(inteiro, hoje, agora).hora || '' }];
    if (c === 'feito' || c === 'desfazer') {
      const prepara = (t) => limpa(semOntem(t)).replace(/^n[ãa]o /i, '').replace(/^(?:des)?mar(?:ca|que|car)\s+|^(?:coloca|risca|acabei de|acabei|terminei de|terminei|conclu[ií]|finalizei|completei|d[áa] (?:um )?(?:ok|check)(?: n?[oa])?)\s+/i, '').replace(/\s*(?:(?:como|t[áa]|est[áa]|j[áa]) )*\b(?:feit[oa]s?|conclu[ií]d[oa]s?|pront[oa]s?)\s*$/i, '').trim();
      const um = (t, verboAntes) => {
        const dito0 = prepara(t), q = quandoFoi(dito0, data), dito = nomear(q.t) || dito0, x = ler(q.t, hoje, agora), p = plano(dito), o = { periodo: x.periodo, tipo: x.tipo, agora: q.fim !== undefined ? emTexto(q.fim) : x.hora || agora };
        const N2 = `(\\d{1,3}|${Object.keys(NUMEROS).sort((a, b) => b.length - a.length).join('|')})`, r = { acao: c, dito, data };
        // Hora dita sem "da noite": vale como foi dita, a não ser que o item seja da tarde ou da noite.
        const comHora = (y) => {
          if (c !== 'feito') return y;
          const a = alvos.find((z) => z.id === y.alvo), era = a && (a.hora ? Regras.periodoDaHora(a.hora) : a.periodo ?? Regras.periodoPeloNome(a.nome)), teto = data === hoje ? paraMin(agora) : 1439;
          let { ini, fim } = q; let certa = q.certa;
          if (fim === undefined && x.hora) { fim = paraMin(x.hora) + (q.dura || 0); if (q.dura) ini = paraMin(x.hora); certa = x.periodo !== undefined || fim >= 720; }
          if (fim === undefined) return y;
          if (!certa && era > 0 && fim + 720 <= teto && (era === 2 || fim + 720 < 1140)) { fim += 720; if (ini !== undefined) ini += 720; }
          if (fim > teto && fim >= 720 && fim - 720 <= teto && !q.certa && !/(?:^|[^:\d])(?:1[2-9]|2[0-3])(?!\d)|meio|noite|tarde/.test(p) && (ini === undefined || ini >= 720)) { fim -= 720; if (ini !== undefined) ini -= 720; }
          if (fim > teto) return { ...y, futura: true };
          return { ...y, hora: emTexto(fim), ...(ini !== undefined && ini < fim ? { ini: emTexto(ini) } : {}) };
        };
        const pag = p.match(new RegExp(`\\b(?:(mais) )?${N2} (?:(mais) )?pag`)), leitura = alvos.find((a) => a.paginas);
        if (c === 'feito' && pag && leitura) return comHora({ ...r, acao: 'paginas', alvo: leitura.id, opcoes: [leitura.id], n: num(pag[2]), mais: !!(pag[1] || pag[3]) });
        const gole = p.match(new RegExp(`\\b${N2} (copos?|garrafas?)\\b`)), ml = p.match(/\b(\d+(?:[.,]\d+)?)\s*(ml|l|litros?)\b/), agua = alvos.find((a) => a.copos);
        if (agua && /\b(?:copos?|garrafas?|agua)\b/.test(p) && /\b(?:beb|tom|ench)\w+|\b(?:copos?|garrafas?)\b/.test(p)) return comHora({ ...r, acao: c === 'feito' ? 'copos' : 'menosCopo', alvo: agua.id, opcoes: [agua.id], n: gole ? (gole[2][0] === 'g' ? num(gole[1]) : Math.max(1, Math.round((num(gole[1]) * 250) / Regras.COPO))) : ml ? Math.max(1, Math.round((parseFloat(ml[1].replace(',', '.')) * (ml[2] === 'ml' ? 1 : 1000)) / Regras.COPO)) : 1 });
        let e = escolher(x.s, alvos, c, o);
        if (!e.opcoes.length && verboAntes) e = escolher(verboAntes + ' ' + x.s, alvos, c, o);
        // "Treinei de novo": o que já estava marcado ganha uma vez a mais, só nesse dia.
        const outra = c === 'feito' && x.denovo && alvos.find((y) => y.id === e.alvo)?.fez;
        if (outra) e = { alvo: '', opcoes: [] };
        const a = alvos.find((y) => y.id === e.alvo); if (c === 'feito' && a?.paginas) return comHora({ ...r, ...e, acao: 'paginas', n: 0 });
        const y = comHora({ ...r, ...e });
        if (c !== 'feito' || e.alvo) return y;
        // Nada parecido no app: cria e já marca. Se ficou dúvida, criar é uma das opções.
        const foi = y.hora || (data === hoje ? agora : ''), novo = novoDe(x, data, foi);
        // "Fiz de manhã", dito à tarde: não se sabe a hora, então ela fica em branco.
        const semHora = !y.hora && x.periodo !== undefined && !!foi && Regras.periodoDaHora(foi) !== x.periodo;
        if (!novo) return { ...y, vazio: true, ...(semHora ? { semHora } : {}) };
        // "Terminei o relatório": sem o verbo sobraria só "Relatório".
        if (/^(?:eu )?(?:ja )?(?:terminei|acabei|finalizei|completei|conclui) (?!de )/.test(plano(limpa(t))) && !/^\S+[aei]r(?:-se)?(?:\s|$)/.test(plano(novo.nome))) novo.nome = 'Terminar ' + novo.nome.replace(/^./, (l) => l.toLowerCase());
        const { certo, ...base } = novo, criado = { ...base, claro: true, feito: { data, hora: y.hora || '', ini: y.ini || '', ...(semHora ? { semHora } : {}) } };
        if (outra || x.denovo) Object.assign(criado, { tipo: 'hoje', nome: criado.nome + ' de novo', data, periodo: x.periodo ?? (foi ? Regras.periodoDaHora(foi) : undefined), repete: { tipo: 'nunca', cada: 1, dias: [], dia: 1 } });
        if (e.opcoes.length || !certo || y.futura) return { ...y, novo: criado, ...(y.futura && !e.opcoes.length ? { alvo: 'novo' } : {}) };
        return criado;
      };
      // "Comprei pão e queijo" pode ser um item só. Se não for, cada coisa é uma.
      if (partes.length > 1) { const x = um(inteiro); if (x.alvo && parecido(prepara(inteiro), alvos.find((a) => a.id === x.alvo).nome) > 0.9) return [x]; }
      const verbo1 = plano(prepara(partes[0])).split(' ')[0];
      return partes.map((t, k) => um(k && PASSADO.test(verbo1) && !PASSADO.test(plano(t)) ? verbo1 + ' ' + t : t));
    }
    const semVerbo = (t) => limpa(t).replace(/^\S+\s+/, '');
    if (c === 'apagar') return partes.flatMap((t, k) => {
      const v = plano(limpa(t)).split(' ')[0], x = ler((k ? limpa(t) : semVerbo(t)).replace(/\s+d[ao]s?\s+(?:minha\s+|meus?\s+)?(?:listas?|app|lembretes?|rotinas?|tarefas?|metas?)\s*$/i, ''), hoje, agora), e = escolher(x.s, alvos, c, { periodo: x.periodo, tipo: x.tipo, agora });
      const certo = /^(?:apag|exclu|remov|delet)/.test(v) || k, a = alvos.find((y) => y.id === e.opcoes[0]);
      // "Tira o lixo" e "cancelar a assinatura" também são coisas a fazer.
      if (!certo && (!a || x.data || raizes(a.nome)[0] === raiz(v))) return [];
      return [{ acao: 'apagar', dito: nomear(x.s), ...e }];
    });
    if (c === 'pausar' || c === 'retomar') {
      let t = semVerbo(inteiro).replace(/^(?:com|a|o|para)\s+/i, ''), ate = ''; const p = plano(t);
      const m = p.match(new RegExp(`\\s*\\b(?:por|durante) ${N} (dias?|semanas?|mes|meses)\\b`)), s = p.match(/\s*\b(?:(?:por|n?)?ess?t?a semana|ate o fim da semana|(?:ate )?(?:o )?fim de semana)\b/), u = p.match(/\s*\bate\b.*$/);
      const corte = m || s || u; if (corte) t = t.slice(0, corte.index) + t.slice(corte.index + corte[0].length);
      if (m) ate = Regras.somar(hoje, num(m[1]) * (m[2][0] === 'd' ? 1 : m[2][0] === 's' ? 7 : 30) - 1);
      else if (s) ate = Regras.somar(hoje, 6 - Regras.diaSemana(hoje));
      else if (u) ate = ler(u[0].replace(/\bate\b/, ' '), hoje, agora).data || '';
      const x = ler(t, hoje, agora), e = escolher(x.s, alvos, c, { periodo: x.periodo, tipo: x.tipo, agora });
      if (c === 'retomar' && !e.opcoes.length) return [];
      return [{ acao: c, dito: nomear(x.s), ...e, ...(c === 'pausar' ? { ate: ate >= hoje ? ate : Regras.somar(hoje, 6) } : {}) }];
    }
    // mudar: "passa o treino para as 7", "adia o dentista para sexta", "muda o banho para a noite"
    const t = semVerbo(inteiro), p = plano(t), v = plano(limpa(inteiro)), k = [...p.matchAll(/\b(?:para|pra|pro|pras)\b/g)].at(-1), adia = /^adi/.test(v);
    if (!k && !adia) return [];
    const destino = (k ? p.slice(k.index) : '').replace(/^pras\b/, 'para as').replace(/^(?:pra|pro|para) (?:o |a )?/, (m) => (/^(?:pra|para) a $/.test(m) ? 'a ' : 'para ')).replace(/^(?:para|a) (?=(?:manha|tarde|noite)\b)/, 'de ').replace(new RegExp(`^para (?=${N}(?:\\s*(?:h|:|e meia|da |$|hoje)))`), 'para as ');
    const x = ler(destino, hoje, agora), soHoje = /\b(?:so )?hoje\b/.test(p), vale = soHoje ? 'hoje' : x.soTrab || /\bdias? de trabalho\b/.test(p) ? 'trab' : /\b(?:folgas?|fins? de semana)\b/.test(p) ? 'folga' : 'todo';
    const alvo = ler((k ? t.slice(0, k.index) : t).replace(/^(?:[oa] )?(?:hor[áa]rio|hora|dia|data|per[ií]odo|lembrete|aviso) d[eoa]s? /i, '').replace(/\bs[óo] hoje\b/i, ''), hoje, agora), e = escolher(alvo.s, alvos, c, { periodo: alvo.periodo, tipo: alvo.tipo, agora });
    if (!x.hora && !x.data && x.periodo === undefined && !(adia && !k)) return [];
    if (!e.opcoes.length && !IMPERATIVO.test(v)) return [];
    const a = alvos.find((y) => y.id === e.alvo), era = a && (a.hora ? Regras.periodoDaHora(a.hora) : a.periodo ?? Regras.periodoPeloNome(a.nome));
    // "Passa o jantar para as 8": quem já é da noite continua na noite.
    if (x.hora && x.hora < '12:00' && era > 0 && x.periodo === undefined && !/manha|madrugada|:|\d\d\s*h/.test(destino)) { const h = dois(+x.hora.slice(0, 2) + 12) + x.hora.slice(2); if (era === 2 || h < '18:00') x.hora = h; }
    return [{ acao: 'mudar', dito: nomear(alvo.s), ...e, hora: x.hora || '', data: adia && !k ? Regras.somar(hoje, 1) : soHoje && x.hora ? '' : x.data || '', ...(x.periodo !== undefined && !x.hora ? { periodo: x.periodo } : {}), vale }];
  }

  function pergunta(t, hoje, agora, alvos) {
    const p = plano(t), x = ler(t, hoje, agora), data = /\bontem\b/.test(p) ? Regras.somar(hoje, -1) : x.data || hoje;
    if (/\b(?:agua|copos?|garrafas?)\b/.test(p)) return { sobre: 'agua', data };
    if (/\bpaginas?\b|\b(?:eu li|leitura)\b/.test(p)) return { sobre: 'paginas', data };
    if (/\bcompra/.test(p)) return { sobre: 'compras' };
    if (/\blembretes?\b/.test(p)) return { sobre: 'lembretes' };
    if (/\bque horas\b/.test(p)) { const e = escolher(p.replace(/.*\bque horas\b(?: (?:e|eu|sao|tenho|preciso|devo|vou|que))*/, ''), alvos, 'mudar', { agora }); return { sobre: 'hora', id: e.alvo || e.opcoes[0] || '' }; }
    return { sobre: 'dia', data, ...(x.periodo !== undefined ? { periodo: x.periodo } : {}) };
  }

  /** Tudo o que foi pedido: { pergunta } ou { itens }, com comandos (`acao`) e coisas novas na ordem em que foram ditas. */
  // ---------- registro do dia e pensamento, ditos na tela inicial ----------
  const PENSA = /^(?:(?:(?:quero|vou|pode) )?(?:anota|anotar|anote|registra|registrar|guarda|guardar) (?:(?:um|o|esse|este|meu) )?pensamento(?: que)?|(?:tive|to tendo|estou tendo) (?:um |o |esse )?pensamento(?: de| que)?|pensamento|(?:eu )?(?:pensei|to pensando|estou pensando|fico pensando|me peguei pensando) que\b)(?:\s*[:,.-]\s*|\s+|$)/;
  const REGISTRA = /^(?:(?:quero|vou|pode|preciso) )?(?:(?:fazer|abrir|anotar|registrar|preencher) )?(?:(?:o|meu|um) )?(?:registro|relatorio)(?: d[aoe] (manha|tarde|noite|hoje|dia))?(?=\s*(?:$|[:,.-]|(?:tristeza|ansiedade|raiva|felicidade|hoje|agora|eu|to|estou|me)\b))\s*[:,.-]?\s*/;
  const SENTE_FRASE = /^(?:hoje )?(?:eu )?(?:estou|to|me sinto|me senti|estou me sentindo|to me sentindo|ando|tenho andado)\s+(?:(?:muito|meio|um pouco|bem|bastante|super|tao) )?(?:triste|feliz|ansios[oa]|irritad[oa]|com raiva|nervos[oa]|mal|cansad[oa]|desanimad[oa]|tranquil[oa]|deprimid[oa]|sozinh[oa]|preocupad[oa]|estressad[oa]|angustiad[oa]|animad[oa]|frustrad[oa])\b/;
  const EM_CASA = /^(?:eu )?(?:ja )?(?:estou|to) (?:aqui )?em casa\b|^(?:eu )?(?:vou|quero) dormir fora\b/;
  /** { pensamento } ou { registro: { momento, texto } }, ou null se o pedido é outra coisa. */
  function doDia(texto) {
    const t = texto.normalize('NFC').trim(), e = plano(t).match(ENCHE), base = e ? t.slice(e[0].length) : t, p = plano(base);
    const m = p.match(PENSA);
    if (m && base.length > m[0].length) return { pensamento: base.slice(m[0].length).trim().replace(/^./, (c) => c.toUpperCase()) };
    const r = p.match(REGISTRA), resto = r ? base.slice(r[0].length).trim() : base;
    if (r || SENTE_FRASE.test(p) || EM_CASA.test(p) || Object.keys(registro(t).notas).length) return { registro: { momento: r && PERIODO[r[1]] !== undefined ? ['manha', 'tarde', 'noite'][PERIODO[r[1]]] : EM_CASA.test(p) ? 'noite' : '', texto: resto } };
    return null;
  }

  function pedir(texto, hoje, agora, alvos) {
    const dia = doDia(texto); if (dia) return dia;
    const itens = [];
    for (const frase of texto.normalize('NFC').split(/[.!?;]+(?:\s+|$)|\n+/).filter((t) => t.trim())) {
      for (const x of trechos(frase)) {
        if (x.c === 'pergunta') return { pergunta: pergunta(x.inteiro, hoje, agora, alvos) };
        // "Cria a rotina de exercício, que eu já fiz": cria e marca.
        const jaFiz = !x.c && x.inteiro.match(/[\s,]+(?:que|porque|pois|mas|e) (?:eu )?(?:j[áa] )?(?:fiz|est[áa] feit[oa]|t[áa] feit[oa])(?=\s|$)(.*)$/i);
        const l = x.c ? comando(x, hoje, agora, alvos) : jaFiz ? entender(x.inteiro.slice(0, jaFiz.index), hoje, agora) : [], ant = itens.at(-1);
        const marca = jaFiz && l.length ? comando({ c: 'feito', partes: ['fiz ' + jaFiz[1]], inteiro: 'fiz ' + jaFiz[1] }, hoje, agora, [])[0] : l.length === 1 && l[0].vazio && ant && !ant.acao && !ant.feito ? l[0] : null;
        if (marca) {
          const feito = marca.feito || { data: marca.data, hora: marca.hora || '', ini: marca.ini || '', ...(marca.semHora ? { semHora: true } : {}) };
          if (jaFiz) itens.push(...l);
          const novo = itens.at(-1); novo.feito = feito;
          if (novo.tipo === 'lembrete') novo.tipo = 'tarefa';
          if (novo.tipo === 'rotina' && feito.data === hoje && !feito.semHora && !Regras.ehExercicio(novo.nome)) novo.periodo ??= Regras.periodoDaHora(feito.hora || agora);
          if (novo.tipo === 'tarefa' && novo.repete.tipo === 'nunca') { novo.data = feito.data; novo.hora = ''; }
          continue;
        }
        itens.push(...(l.length ? l : entender(x.inteiro, hoje, agora)));
      }
    }
    return { itens: itens.slice(0, 20) };
  }

  // ---------- registro do dia: o que a pessoa contou, com as notas que ela disse ----------
  const SENTE = { felicidade: 'felicidade|feliz', tristeza: 'tristeza|triste', ansiedade: 'ansiedade|ansios[oa]', raiva: 'raiva' }, SENTIR = Object.values(SENTE).join('|');
  const NOTA = '(10|\\d|zero|uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)(?: de (?:10|dez))?(?!\\d|[.,:]\\d|\\s*(?:%|h\\b|horas?|vezes|dias?|min|anos?|meses|semanas?|coisas?|pessoas?|e mei[oa]|(?:para|pra|a|ou|ate) (?:\\d|zero|um\\b|dois|tres|quatro|cinco|seis|sete|oito|nove|dez))|\\s+pouc)';
  const NOTAS = new RegExp(`\\b(?:(${SENTIR})(?:\\s*[:=,]\\s*|\\s+)(?:(?:esta|ta|foi|e|em|de|no|nota|nivel|ficou|hoje|agora|uns|umas|quase|mais ou menos) )*${NOTA}(?![a-z])|${NOTA} (?:de|em|na|no|para|pra) (${SENTIR})\\b)`, 'g');
  /** Só marca o número que foi dito; "estou triste" não vira nota. Devolve { notas, emCasa, texto }, com o texto sem a lista de notas. */
  function registro(texto) {
    const t = texto.normalize('NFC'), p = plano(t), notas = {}, achados = [];
    for (const m of p.matchAll(NOTAS)) {
      const nome = m[1] || m[4], n = m[2] || m[3], k = Object.keys(SENTE).find((x) => new RegExp(`^(?:${SENTE[x]})$`).test(nome));
      notas[k] = n === 'zero' ? 0 : num(n); achados.push([m.index, m.index + m[0].length]);
    }
    // Notas ditas em lista saem do texto, porque já estão nas escalas. Nota no meio de uma frase fica.
    const LIGA = /^[\s,.;]*(?:(?:e|com|de|minha|a)\s+)*$/, grupos = [];
    for (const [a, b] of achados) { const g = grupos.at(-1); if (g && LIGA.test(p.slice(g.b, a))) { g.b = b; g.n++; } else grupos.push({ a, b, n: 1 }); }
    let limpo = t;
    for (const g of grupos.reverse()) if (g.n > 1 || (/(?:^|[.,;!?\n])\s*(?:(?:minha|a|e|com) )*$/.test(p.slice(0, g.a)) && /^\s*(?:$|[.,;!?\n])/.test(p.slice(g.b)))) {
      const antes = limpo.slice(0, g.a).replace(/[\s,;]*(?:(?:^|\s)(?:e|com|minha|a|de))*\s*$/i, ''), depois = limpo.slice(g.b).replace(/^[\s,.;]*(?:e\s+)?/i, '');
      limpo = antes && depois ? `${antes}${/[.!?]$/.test(antes) ? '' : '.'} ${depois.replace(/^./, (c) => c.toUpperCase())}` : antes || depois.replace(/^./, (c) => c.toUpperCase());
    }
    const emCasa = /(?<!nao )\b(?:(?:vou|quero|devo) dormir|durmo) (?:fora|na casa d)/.test(p) ? 'fora'
      : /\b(?:volto|vou voltar) (?:(?:para|pra) casa )?(?:ainda )?hoje\b|\bainda (?:volto|vou voltar)\b|\bnao (?:estou|to|cheguei) em casa(?: ainda)?,? (?:mas|e) (?:eu )?(?:ja )?(?:volto|vou voltar|chego)\b/.test(p) ? 'volto'
      : /(?<!\b(?:nao|quando|se|quando eu|se eu|ainda nao) )\b(?:estou|to|cheguei) (?:aqui )?em casa\b/.test(p) ? 'sim' : '';
    return { notas, emCasa, texto: limpo.trim().replace(/^./, (c) => c.toUpperCase()) };
  }
  return { entender, dividir, nomear, pedir, parecido, registro, doDia };
})();
