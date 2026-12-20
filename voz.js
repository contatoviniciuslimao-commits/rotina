// Entende um pedido falado ou escrito, em português, e devolve o que criar.
// Roda inteiro no aparelho, só com regras: o texto não vai para nenhum serviço.
// entender('tomar banho toda manhã às 6. Comprar desodorante e barbeador', hoje, agora)
//   → [{ tipo: 'rotina' | 'tarefa' | 'lembrete' | 'meta', nome, data, hora, periodo, repete, soTrab }]
const Voz = (() => {
  // Uma letra vira uma letra: as posições no texto simples valem no texto original.
  const plano = (s) => Array.from(s, (c) => { const x = c.normalize('NFD')[0].toLowerCase(); return x.length === c.length ? x : c; }).join('');
  const NUMEROS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30 };
  const N = `(\\d{1,2}|${Object.keys(NUMEROS).sort((a, b) => b.length - a.length).join('|')})`, num = (t) => NUMEROS[t] ?? +t;
  const SEMANA = ['doming', 'segund', 'terc', 'quart', 'quint', 'sext', 'sabad'], MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const DIA = '(?:domingo|segunda|terca|quarta|quinta|sexta|sabado)', FEIRA = '(?:[ -]feiras?)?', qualDia = (t) => SEMANA.findIndex((x) => t.startsWith(x));
  const PERIODO = { manha: 0, tarde: 1, noite: 2, madrugada: 0 }, dois = (n) => String(n).padStart(2, '0');

  // ---------- separar os pedidos ----------
  const CHAMADA = '(?:(?:por favor|tambem|eu|me|pode|preciso(?: de)?|quero|queria|tenho que|tem que|nao (?:me )?deixa(?:r)? (?:eu )?esquecer(?: de)?|(?:me )?lembr[ae](?:r|-me)?(?: de)?|adicion[ae]r?|coloc[ae]|coloque|cri[ae]r?|anot[ae]|inclu[ia]r?|bot[ae]|poe)\\s+)';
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
    if ((m = tirar(new RegExp(`\\b(?:daqui (?:a )?|em )${N} (minutos?|horas?)\\b`)))) {
      const t = +agora.slice(0, 2) * 60 + +agora.slice(3, 5) + num(m[1]) * (m[2][0] === 'h' ? 60 : 1);
      x.hora = `${dois(Math.floor((t % 1440) / 60))}:${dois(t % 60)}`; x.data = Regras.somar(hoje, Math.floor(t / 1440));
    } else if ((m = tirar(new RegExp(`\\b(?:ao |a |as )?(meio[ -]dia|meia[ -]noite)(?: e (meia))?\\b`)))) h = [m[1].startsWith('meio') ? 12 : 0, m[2] ? 30 : 0, 'certa'];
    else if ((m = tirar(new RegExp(`\\b(?:(?:as|a partir das|pelas|la pelas|ate as|para as|das) )?(\\d{1,2})(?::|\\s?h\\s?)(\\d{2})(?:\\s?h)?\\b${DEPOIS}`)))) h = [+m[1], +m[2], m[3]];
    else if ((m = tirar(new RegExp(`\\b(?:as|a partir das|la pelas|pelas|ate as|para as|a(?= (?:uma|1)\\b)) ${N}(?:\\s?(?:h|hs|horas?)\\b)?(?:\\s+e ${MIN}\\b)?(?: em ponto)?${DEPOIS}(?=\\s*(?:$|[,.;!?])|\\s+(?:e|todo|toda|todos|todas|de|do|da|em|no|na|nos|nas|para|pra|por|antes|depois|hoje|amanha|dia|${DIA}|[a-z]+(?:ar|er|ir))\\b)`)))) h = [num(m[1]), minuto(m[2]), m[3]];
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

  const INICIO = new RegExp('^(?:' + CHAMADA.slice(0, -4) + ')\\b|(?:e|ai|entao|oi|de|do|da|o|a|os|as|um|uma|uns|umas|que|para|pra|no|na|nova|novo|minha|meu|ir)\\b|[-,:;.!?])\\s*');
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
      const l = pedacos(frase).map((p) => ({ ...ler(p, hoje, agora), compra: compra(plano(p)) }));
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
        for (const nome of x.compra ? separarCompras(x.s) : [nomear(x.s)].filter(Boolean)) {
          const periodo = hora ? Regras.periodoDaHora(hora) : x.final.periodo ?? Regras.periodoPeloNome(nome) ?? undefined;
          const raro = repete && (repete.tipo === 'mensal' || (repete.tipo === 'diaria' && repete.cada >= 7));
          const tipo = repete ? (dito === 'rotina' || (dito !== 'tarefa' && !raro && !x.compra) ? 'rotina' : 'tarefa')
            : dito ? dito : x.compra ? 'lembrete' : data ? 'tarefa' : hora || x.final.periodo !== undefined ? 'rotina' : 'lembrete';
          saida.push({ tipo, nome, data: tipo === 'rotina' || tipo === 'meta' ? '' : data, hora, ...(tipo === 'rotina' && periodo !== undefined ? { periodo } : {}), ...(soTrab && tipo === 'rotina' ? { soTrab: true } : {}),
            repete: repete || { tipo: tipo === 'rotina' ? 'diaria' : 'nunca', cada: 1, dias: [], dia: 1 } });
        }
      }
    }
    return saida.slice(0, 20);
  }
  return { entender, dividir, nomear };
})();
