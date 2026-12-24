// Regras do app: recorrência, atrasos, sequência e lembretes.
// O mesmo arquivo roda no site e no Apps Script (que envia as notificações),
// para os dois nunca discordarem sobre o que é de hoje.
// Datas são textos AAAA-MM-DD; momentos são minutos locais inteiros (dia × 1440 + minuto).
const Regras = (() => {
  const MS_DIA = 86400000;
  const num = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / MS_DIA;
  const texto = (n) => new Date(n * MS_DIA).toISOString().slice(0, 10);
  const somar = (d, k) => texto(num(d) + k);
  const diaSemana = (d) => (((num(d) + 4) % 7) + 7) % 7; // 0 = domingo
  const semana = (d) => Math.floor((num(d) + 4) / 7); // semanas começam no domingo
  const ultimoDia = (d) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate();
  const minutos = (h) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  const momento = (d, h) => num(d) * 1440 + minutos(h);
  const idFeito = (item, data) => 'f:' + item + ':' + (data || 'sem');

  /** O item cai neste dia? */
  function ocorre(item, data) {
    const r = item.repete;
    if (item.emEspera) return false;
    if (r.tipo === 'nunca') return item.data === data;
    if (data < item.inicio || (item.fim && data > item.fim) || (item.pausas || []).some((p) => data >= p.de && data <= p.ate)) return false;
    const cada = Math.max(1, r.cada || 1);
    if (r.tipo === 'diaria') return (num(data) - num(item.inicio)) % cada === 0;
    if (r.tipo === 'semanal') {
      return r.dias.includes(diaSemana(data)) && (semana(data) - semana(item.inicio)) % cada === 0;
    }
    // Dia 31 em mês curto cai no último dia do mês.
    if (r.tipo === 'mensal') return +data.slice(8, 10) === Math.min(r.dia, ultimoDia(data));
    return false;
  }

  const MOMENTOS = ['manha', 'tarde', 'noite'];
  const MEDIDAS = { felicidade: 'Felicidade', tristeza: 'Tristeza', ansiedade: 'Ansiedade', raiva: 'Raiva' }; // cada uma de 0 (nada) a 10 (máximo)
  const temNota = (n) => Number.isInteger(n) && n >= 0 && n <= 10; // 0 é resposta; sem resposta não entra na conta
  const mediaOuNada = (l) => (l.length ? media(l) : null);
  const momentosDe = (d) => MOMENTOS.map((m) => [m, (d.momentos || {})[m]]).filter(([, x]) => x);
  const notaDe = (x, k) => (x && x.notas && temNota(x.notas[k]) ? x.notas[k] : null);
  /** Em palavras: "Tristeza 4, ansiedade 7, raiva 0". Só o que foi respondido. */
  function notasTexto(x) {
    const t = Object.keys(MEDIDAS).filter((k) => notaDe(x, k) !== null).map((k) => MEDIDAS[k].toLowerCase() + '\u00a0' + notaDe(x, k)).join(', ');
    return t && t[0].toUpperCase() + t.slice(1);
  }
  /** Média do dia em cada escala, com o que foi registrado de manhã, à tarde e à noite. */
  function resumoDoDia(r) {
    return { medias: Object.fromEntries(Object.keys(MEDIDAS).map((k) => [k, mediaOuNada(momentosDe(r).map(([, x]) => notaDe(x, k)).filter((n) => n !== null))])) };
  }

  /** Junta os registros soltos no formato que as telas e os lembretes usam. */
  function montar(registros) {
    const e = { itens: [], metas: [], feitos: new Set(), ajustes: {}, marcas: [], metasFeitas: [], porId: new Map(), diario: new Map(), copos: new Map(), paginas: new Map(), partes: new Map() };
    for (const r of registros) {
      // Apagar um item ou uma meta não tira o XP já ganho.
      if (r.tipo === 'item') e.porId.set(r.id, r);
      else if (r.tipo === 'meta' && r.feita) e.metasFeitas.push(r);
      if (r.apagado) continue;
      if (r.tipo === 'feito' && r.copos) e.copos.set(r.id, r.copos);
      if (r.tipo === 'feito' && !r.feito && ((r.copos || []).length || r.paginas)) e.partes.set(r.id, r);
      if (r.tipo === 'feito' && r.paginas) e.paginas.set(r.id, r.paginas);
      if (r.tipo === 'item') e.itens.push(r);
      else if (r.tipo === 'meta') e.metas.push(r);
      else if (r.tipo === 'feito' && r.feito) { e.feitos.add(r.id); e.marcas.push(r); }
      else if (r.tipo === 'ajustes') e.ajustes = r;
      else if (r.tipo === 'diario') e.diario.set(r.data, { ...r, ...resumoDoDia(r) });
    }
    // `espera` = id de uma tarefa sem repetição: até ela ser feita, o item não cai em dia nenhum. Depois, a conta começa no dia em que ela foi feita.
    e.itens = e.itens.map((i) => {
      const o = i.espera && i.repete.tipo !== 'nunca' && e.porId.get(i.espera);
      if (!o || o.apagado) return i;
      const m = e.marcas.find((r) => r.id === idFeito(o.id, o.data)), em = m && (m.em || m.data);
      return m ? (em > i.inicio ? { ...i, inicio: em } : i) : { ...i, emEspera: o.nome };
    });
    return e;
  }

  const feito = (e, item, data) => e.feitos.has(idFeito(item.id, data));

  /** Última vez que o item caiu até `data` (inclusive), ou null. */
  function ocorrenciaAnterior(item, data) {
    if (item.repete.tipo === 'nunca') return item.data && item.data <= data ? item.data : null;
    for (let n = num(data), fim = Math.max(num(item.inicio), n - 800); n >= fim; n--) {
      if (ocorre(item, texto(n))) return texto(n);
    }
    return null;
  }

  function proximaOcorrencia(item, data) {
    if (item.repete.tipo === 'nunca') return item.data && item.data >= data ? item.data : null;
    const n0 = Math.max(num(data), num(item.inicio));
    for (let n = n0; n <= n0 + 800; n++) if (ocorre(item, texto(n))) return texto(n);
    return null;
  }

  /** Tarefa não feita continua pendente: devolve o dia em que venceu, ou null. Rotina não acumula. */
  function atrasada(e, item, hoje) {
    if (item.categoria !== 'tarefa') return null;
    const d = ocorrenciaAnterior(item, hoje);
    return d && d < hoje && !feito(e, item, d) ? d : null;
  }

  /** Quantas vezes seguidas foi feito. O dia de hoje ainda em aberto não quebra a sequência. */
  function sequencia(e, item, hoje) {
    let d = ocorrenciaAnterior(item, hoje);
    if (d === hoje && !feito(e, item, d)) d = ocorrenciaAnterior(item, somar(hoje, -1));
    let k = 0;
    while (d && (feito(e, item, d) || naoConta(e, item, d))) { if (feito(e, item, d)) k++; d = ocorrenciaAnterior(item, somar(d, -1)); }
    return k;
  }

  /** Hora que a pessoa escolheu: `horaTrab`, quando existe, vale nos dias de trabalho. */
  const horaBase = (e, i, data) => { const x = original(e, i); return (trabalha(e, data) && x.horaTrab) || x.hora || ''; };
  /** `doDia` devolve cópias com a hora do dia; aqui volta o item como a pessoa escreveu, com o horário ideal. */
  const original = (e, i) => (i.noDia && e.porId.get(i.id)) || i;
  /** Hora planejada e de onde ela veio: 'hoje' (mudada só naquele dia), 'lista' (sábado e domingo), 'costume' (a caminho do ideal), 'habito' (sem hora escolhida, vale a de costume), 'fixo' (o exercício, na hora do treino da manhã) ou 'base' (o ideal). */
  function horaPlano(e, x, data) {
    const i = original(e, x);
    const soHoje = ((e.diario.get(data) || {}).horas || {})[i.id], base = horaBase(e, i, data);
    if (soHoje) return [soHoje, 'hoje'];
    const lista = base && !trabalha(e, data) ? horaNaLista(e, i, data) : '';
    if (lista) return [lista, 'lista'];
    const apos = aposCheck(e, i, data);
    if (apos) return [apos, 'depois'];
    const fixo = !base && horaDoTreino(e, i, data);
    if (fixo) return [fixo, 'fixo'];
    if (!base) { const c = horaCostume(e, i, data); return c ? [c, 'habito'] : ['', 'base']; }
    const h = horaAprendida(e, i, data);
    return h && h !== base ? [h, 'costume'] : [base, 'base'];
  }
  /** O exercício sem hora própria: no dia de trabalho em que é obrigatório, ele tem a hora planejada do passo de treino. '' = não há esse passo. */
  function horaDoTreino(e, i, data) {
    if (!emParte(i) || opcionalEm(e, i, data) || !i.fixa || !trabalha(e, data) || !temManha(e, data)) return '';
    const m = e.ajustes.manhaTrab, p = contaManha(m.acorda, m.passos.filter((x) => x.ligado)).passos.find((x) => citaRotina(x.nome, i.nome));
    return p && noSeuPeriodo(i, p.em) ? p.em : '';
  }
  /** `depois` = { de: id da outra rotina, min }: a hora conta do check dela. '' enquanto ela não foi marcada. */
  const daHora = (h, min) => (h && minutos(h) + min < 1440 ? emHora(minutos(h) + min) : '');
  /** No dia de trabalho com hora própria (`horaTrab`), vale o relógio, e não o check da outra. */
  const origemDe = (e, i, data) => (i.depois && !(i.horaTrab && trabalha(e, data)) && e.itens.find((x) => x.id === i.depois.de)) || null;
  const aposCheck = (e, i, data) => { const o = origemDe(e, i, data); return o ? daHora(marcadaAs(e, o, data), i.depois.min) : ''; };
  /** Palpite para o que ainda não tem hora: a rotina de que ele depende, o costume, o passo da lista do dia ou os últimos dias iguais. Só aparece na tela; não gera lembrete. */
  function horaPrevista(e, i, data, nivel = 0) {
    if (coposDe(i)) return '';
    const certa = horaDe(e, i, data), o = origemDe(e, i, data);
    if (certa || nivel > 5) return certa;
    if (emParte(i) && opcionalEm(e, i, data)) return ''; // no dia opcional, é quando der
    const passos = trabalha(e, data) ? [manhaDoDia(e, data), noiteDoDia(e, data)].flatMap((x) => (x && x.passos) || []) : passosDaLista(e, data), passoDe = (y) => y.categoria === 'rotina' && passos.find((x) => citaRotina(x.nome, y.nome) && noSeuPeriodo(y, x.em)), p = passoDe(i);
    // A rotina de antes, quando é um passo da lista, conta da hora que a lista mostra.
    if (o && ocorre(o, data)) return feito(e, o, data) ? '' : daHora((passoDe(o) || {}).em || horaPrevista(e, o, data, nivel + 1), i.depois.min);
    const ult = e.marcas.filter((r) => r.item === i.id && eHora(r.as) && r.data < data && r.data >= somar(data, -14) && trabalha(e, r.data) === trabalha(e, data)).sort((a, b) => (a.data < b.data ? 1 : -1)).slice(0, 3).map((r) => minutos(r.as));
    return [horaHabitual(e, i.id, data), p && p.em, ult.length && emHora(Math.min(1435, Math.round(mediana(ult) / 5) * 5))].find((h) => h && noSeuPeriodo(i, h)) || '';
  }
  /** Hora do item no dia. Se algo de antes foi marcado mais tarde, o que vinha logo depois acompanha. */
  const horaDe = (e, i, data) => (i.noDia === data ? i.hora : empurradas(e, data).get(i.id) || horaPlano(e, i, data)[0]);
  const origemDaHora = (e, i, data) => (empurradas(e, data).has(i.id) ? 'check' : horaPlano(e, i, data)[1]);
  const noDia = (e, i, data) => { const h = horaDe(e, i, data); return h === (i.hora || '') ? i : { ...i, hora: h, noDia: data }; };
  /** Itens do dia, já com o horário que vale nele. */
  const doDia = (e, data) => e.itens.filter((i) => ocorre(i, data) && !naFolga(e, i, data)).map((i) => noDia(e, i, data));
  const metasDoDia = (e, data) => e.metas.filter((m) => m.data === data).sort((a, b) => a.criada - b.criada);

  // ---------- em casa ou fora: a resposta do registro da noite fica em `diario.emCasa` ('sim', 'volto' ou 'fora') ----------
  const emCasa = (e, data) => (e.diario.get(data) || {}).emCasa || '';
  /** Só dá para fazer em casa? Vale a escolha da pessoa; sem ela, o tema "casa". */
  const precisaCasa = (i) => i.categoria === 'rotina' && (typeof i.soCasa === 'boolean' ? i.soCasa : tema(i) === 'casa');
  /** Fora de casa, o que era para a noite não conta. Dormindo fora, o que era para a manhã seguinte também não. */
  function dispensado(e, i, data) {
    if (naFolga(e, i, data)) return true;
    if (!precisaCasa(i) || feito(e, i, data)) return false;
    const h = horaDe(e, i, data);
    if (['volto', 'fora'].includes(emCasa(e, data)) && (h ? h >= '18:00' : (i.periodo ?? 2) === 2)) return true;
    if (emCasa(e, somar(data, -1)) !== 'fora') return false;
    if (!h) return i.periodo === 0;
    const x = expediente(e, data);
    return h <= (x ? x.sair || x.entra : '12:00');
  }

  /** Não entra na conta do dia: o que foi dispensado e o opcional que não foi feito. O opcional feito conta e dá XP. */
  const naoConta = (e, i, data) => dispensado(e, i, data) || (opcionalEm(e, i, data) && !feito(e, i, data));
  /** `opcional`: true = sempre; 'folga' = só quando não é dia de trabalho (sem trabalho cadastrado, no fim de semana);
   *  'dias' = menos nos dias da semana de `obriga`. Um dia desses que vira folga (feriado) também é opcional. */
  function opcionalEm(e, i, data) {
    const w = diaSemana(data);
    if (i.opcional === 'folga') return temTrabalho(e) ? !trabalha(e, data) : w % 6 === 0;
    if (i.opcional === 'dias') return !(i.obriga || []).includes(w) || (temTrabalho(e) && (e.ajustes.trabalho.dias || []).includes(w) && !trabalha(e, data));
    return !!i.opcional;
  }
  /** `bonus`: dias da semana em que fazer o que era opcional vale XP a mais. Dia obrigatório não tem bônus. */
  const temBonus = (i, data) => i.opcional === 'dias' && (i.bonus || []).includes(diaSemana(data)) && !(i.obriga || []).includes(diaSemana(data));
  const emParte = (i) => i.opcional === 'folga' || i.opcional === 'dias';

  /** `soTrab`: a rotina só existe nos dias de trabalho (ler no caminho). Na folga e no feriado ela some e não conta. */
  const naFolga = (e, i, data) => !!i.soTrab && temTrabalho(e) && !trabalha(e, data) && !feito(e, i, data);

  // ---------- leitura em páginas: a pessoa anota quantas leu em `paginas`, no registro do dia ----------
  /** Páginas do nome ("Ler 20 páginas"): é o ideal. 0 = não é leitura em páginas. */
  const paginasDe = (i) => (i.categoria === 'rotina' && +(semAcento(i.nome).match(/(\d+)\s*(paginas?|pags?)\b/) || [])[1]) || 0;
  /** A partir de quantas o dia conta como feito. Sem `minimo`, vale o ideal. */
  const minimoDe = (i) => Math.min(paginasDe(i), i.minimo || paginasDe(i));
  const paginasDoDia = (e, i, data) => e.paginas.get(idFeito(i.id, data)) || 0;

  // ---------- água em garrafas: `copos` no registro do dia guarda a hora de cada garrafa ----------
  const COPO = 500; // ml, a garrafa da pessoa
  /** Quantas garrafas por dia. Vem do nome ("2 litros de água", "4 garrafas de água", "8 copos" de 250 ml) ou da escolha em `copos`; 0 = não dividir. */
  function coposDe(i) {
    if (i.categoria !== 'rotina' || typeof i.copos === 'number') return i.categoria === 'rotina' ? i.copos : 0;
    const n = semAcento(i.nome), q = /\bagua\b/.test(n) && n.match(/(\d+(?:[.,]\d+)?)\s*(l|litros?|ml|copos?|garrafas?)\b/);
    if (!q) return 0;
    const v = parseFloat(q[1].replace(',', '.')), c = Math.round(q[2][0] === 'g' ? v : q[2][0] === 'c' ? (v * 250) / COPO : q[2] === 'ml' ? v / COPO : (v * 1000) / COPO);
    return c >= 2 ? Math.min(20, c) : 0;
  }
  const coposDoDia = (e, i, data) => e.copos.get(idFeito(i.id, data)) || [];
  /** Quanto da rotina saiu no dia, de 0 a 1. A água e a leitura valem pelo que foi feito; o resto é tudo ou nada.
   *  `de` no registro guarda a meta daquele dia: aumentar a meta hoje não piora os dias que já passaram. */
  function parteFeita(e, i, data) {
    if (feito(e, i, data)) return 1;
    const r = e.partes.get(idFeito(i.id, data)); if (!r) return 0;
    const n = r.copos ? r.copos.length : r.paginas || 0, de = r.de || (r.copos ? coposDe(i) : minimoDe(i));
    return de ? Math.min(0.99, n / de) : 0;
  }
  /** Os próximos lembretes de água do dia, em minutos. O intervalo sai do que falta beber e do tempo que resta, contado do último copo.
   *  Para duas horas antes de dormir e pula o caminho do trabalho e os compromissos. */
  function horasDaAgua(e, i, data) {
    const tem = coposDoDia(e, i, data), r = coposDe(i) - tem.length;
    if (r <= 0) return [];
    const x = expediente(e, data), m = manhaDoDia(e, data), nt = e.ajustes[listaNoite(e, data)] || e.ajustes.noiteTrab, dorme = minutos((nt && nt.dorme) || '23:00');
    const acorda = minutos((m && !m.fora && m.acorda) || (x ? x.sair || x.entra : '09:00')), fim = Math.min(1320, dorme + (dorme < 720 ? 1440 : 0) - 120);
    const fora = compromissos(e, data).filter((c) => c.h).map((c) => [minutos(c.h), (c.f > c.h ? minutos(c.f) : minutos(c.h) + 60) + 5]);
    if (x) fora.push(...[[x.sair, x.entra], [x.sai, x.chegaDe]].filter(([a, b]) => a && b > a).map((p) => p.map(minutos)));
    fora.sort((a, b) => a[0] - b[0]);
    const livre = (t) => fora.reduce((y, [a, b]) => (y >= a && y < b ? b : y), Math.round(t / 5) * 5), resta = (t) => fim - t - fora.reduce((y, [a, b]) => y + Math.max(0, Math.min(b, fim) - Math.max(a, t)), 0), passo = (t) => Math.min(180, Math.max(60, resta(t) / r));
    const ultimo = tem.filter(eHora).sort().at(-1), l = [];
    for (let t = livre(ultimo ? minutos(ultimo) + passo(minutos(ultimo)) : acorda + 30); t <= fim; t = livre(t + passo(t))) l.push(t);
    return l;
  }

  // ---------- manhã, tarde e noite ----------
  const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const periodoDaHora = (h) => (h < '12' ? 0 : h < '18' ? 1 : 2);
  const periodoPeloNome = (nome) => { const n = semAcento(nome); return /cafe da manha|de manha|\bacordar/.test(n) ? 0 : /almoc|da tarde|de tarde/.test(n) ? 1 : /\bjant|\bceia|da noite|de noite|\bdormir/.test(n) ? 2 : null; };
  const ehRefeicao = (i) => i.categoria === 'rotina' && /\b(cafe da manha|cafe da tarde|tomar cafe|almoc\w*|jant\w*|ceia|lanch\w*|refeic\w*)\b/.test(semAcento(i.nome)) && !/^\s*(comprar|fazer|preparar|passar|cozinhar|lavar)\b/.test(semAcento(i.nome));
  /** O que não foi feito passa para o período seguinte. Refeição não passa, a não ser que a pessoa escolha. */
  const passaAdiante = (i) => i.passa ?? !ehRefeicao(i);
  /** `periodo` (0 manhã, 1 tarde, 2 noite) é a escolha da pessoa: nenhuma previsão nem lista tira a rotina dali. Sem ele, o app decide. */
  const noSeuPeriodo = (i, h) => !h || i.periodo === undefined || periodoDaHora(h) === i.periodo;
  /** Em que período a rotina aparece: 0 manhã, 1 tarde, 2 noite. `de` = de onde ela ficou; `perdida` = não passa adiante e o período acabou. */
  function noPeriodo(e, i, data, hoje, hora) {
    const agora = data < hoje ? 3 : data > hoje ? 0 : periodoDaHora(hora), h = i.hora || (data < hoje ? '' : horaPrevista(e, i, data)), nome = i.periodo === undefined ? periodoPeloNome(i.nome) : null;
    const ini = h ? periodoDaHora(h) : i.periodo ?? nome, as = marcadaAs(e, i, data);
    if (feito(e, i, data)) return { em: as ? periodoDaHora(as) : ini ?? Math.min(2, agora), de: null, perdida: false };
    const dela = Math.max(ini ?? -1, nome ?? -1), limite = passaAdiante(i) || dela < 0 ? 2 : dela, em = Math.min(limite, Math.max(ini ?? 0, agora));
    return { em, de: dela >= 0 && em > dela ? dela : null, perdida: !passaAdiante(i) && agora > limite && !naoConta(e, i, data) };
  }
  /** Refeições dos sete dias até `fim`, sem as opcionais. */
  function refeicoes(e, fim) {
    const l = e.itens.filter((i) => ehRefeicao(i) && i.opcional !== true).map((item) => {
      const d = [0, 1, 2, 3, 4, 5, 6].map((k) => somar(fim, -k)).filter((x) => ocorre(item, x) && !naoConta(e, item, x));
      return { item, total: d.length, feitos: d.filter((x) => feito(e, item, x)).length };
    }).filter((x) => x.total);
    return { itens: l, total: l.reduce((a, x) => a + x.total, 0), feitos: l.reduce((a, x) => a + x.feitos, 0) };
  }

  // ---------- aprendizado: tudo sai do que foi marcado, sem mandar nada para fora ----------
  const mediana = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
  const media = (l) => l.reduce((s, x) => s + x, 0) / l.length;
  const emHora = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  /** Horário em que a pessoa costuma marcar o item, ou '' se ainda não há padrão. */
  function horaHabitual(e, id, data) {
    if (!e.horas) {
      e.horas = new Map();
      for (const r of [...e.marcas].sort((a, b) => ((a.data || '') < (b.data || '') ? 1 : -1))) {
        if (!/^\d\d:\d\d$/.test(r.as || '')) continue;
        (e.horas.get(r.item) || e.horas.set(r.item, []).get(r.item)).push([minutos(r.as), trabalha(e, r.data)]);
      }
    }
    const todas = e.horas.get(id) || [], iguais = data && temTrabalho(e) ? todas.filter(([, t]) => t === trabalha(e, data)) : [];
    // Com `data`, vale o costume do mesmo tipo de dia (trabalho ou folga), quando já há o bastante.
    const l = (iguais.length >= 4 ? iguais : todas).slice(0, 20).map(([m]) => m);
    if (l.length < 4) return '';
    const m = mediana(l);
    return mediana(l.map((x) => Math.abs(x - m))) <= 60 ? emHora(Math.min(1435, Math.round(m / 5) * 5)) : '';
  }

  // ---------- horários que seguem os checks: `fixa` desliga, e `horaEm`/`horaTrabEm` dizem desde quando vale a hora escolhida ----------
  // A leitura em páginas é anotada depois, então a hora da anotação não diz quando a pessoa leu.
  const segueChecks = (i) => i.categoria === 'rotina' && !i.fixa && !paginasDe(i);
  /** Hora em que o item foi marcado naquele dia, ou ''. */
  function marcadaAs(e, i, data) {
    if (!e.porMarca) e.porMarca = new Map(e.marcas.map((r) => [r.id, r.as]));
    const h = e.porMarca.get(idFeito(i.id, data));
    return eHora(h) ? h : '';
  }
  /** Quanto costuma levar: o check vem no fim, e o horário é o do começo. Sai do nome, do passo que cita a rotina ou do tema. */
  function duracao(e, i) {
    const reais = e.marcas.filter((r) => r.item === i.id && eHora(r.ini) && eHora(r.as) && r.ini < r.as).slice(-8).map((r) => minutos(r.as) - minutos(r.ini));
    if (reais.length >= 3) return Math.min(240, Math.round(mediana(reais))); // começo e fim ditos pela pessoa
    const n = +(String(i.nome || '').match(/(\d+)\s*min/i) || [])[1];
    if (n) return Math.min(120, n);
    const p = ['manhaTrab', 'noiteTrab', 'manhaSab', 'noiteDom'].flatMap((q) => (e.ajustes[q] || { passos: [] }).passos).find((x) => x.ligado && i.id !== DESENHO && citaRotina(x.nome, i.nome));
    return p ? p.min : ['desenho', 'estudo'].includes(tema(i)) ? 45 : ehRefeicao(i) && /almoc|jant/.test(semAcento(i.nome)) ? 30 : 10;
  }
  /** Três ou mais itens marcados quase juntos: a pessoa estava pondo o dia em ordem, e a hora não diz quando fez. */
  function deUmaVez(e, r) {
    if (!e.porDia) { e.porDia = new Map(); for (const x of e.marcas) if (eHora(x.as)) (e.porDia.get(x.data) || e.porDia.set(x.data, []).get(x.data)).push(minutos(x.as)); }
    return e.porDia.get(r.data).filter((m) => Math.abs(m - minutos(r.as)) <= 2).length >= 3;
  }
  /** A hora do check, para a conta do começo (check − duração). Quando a pessoa disse a hora em que começou, é ela que vale. */
  const horaDoCheck = (e, i, r) => (eHora(r.ini) ? minutos(r.ini) + duracao(e, i) : minutos(r.as));
  /** Sem hora escolhida: a hora de costume nos últimos dias do mesmo tipo, a partir de quatro checks parecidos. Esta gera lembrete. */
  function horaCostume(e, i, data) {
    if (i.hora || i.horaTrab || i.depois || !segueChecks(i) || coposDe(i) || (!trabalha(e, data) && horaNaLista(e, i, data))) return '';
    const cache = e.aprendidas || (e.aprendidas = new Map()), chave = [i.id, data, 'costume'].join('|');
    if (cache.has(chave)) return cache.get(chave);
    const l = e.marcas.filter((r) => r.item === i.id && eHora(r.as) && r.data < data && r.data >= somar(data, -28) && trabalha(e, r.data) === trabalha(e, data) && !deUmaVez(e, r)).sort((a, b) => (a.data < b.data ? 1 : -1)).slice(0, 8).map((r) => horaDoCheck(e, i, r));
    const m = l.length >= 4 ? mediana(l) : 0, h = m && mediana(l.map((x) => Math.abs(x - m))) <= 45 ? emHora(Math.max(0, Math.round((m - duracao(e, i)) / 5) * 5)) : '';
    const vale = noSeuPeriodo(i, h) ? h : '';
    cache.set(chave, vale);
    return vale;
  }
  const PASSO_IDEAL = 10, VEZES_IDEAL = 3;
  /** A hora de começar, entre o real e o ideal. O ideal é a hora que a pessoa escolheu, e ela nunca muda sozinha.
   *  Dois checks seguidos fora da hora, perto um do outro: o plano vai para a hora real.
   *  Três seguidos dentro do plano, com ele ainda mais tarde que o ideal: anda dez minutos na direção do ideal. */
  function horaAprendida(e, i, data) {
    const base = horaBase(e, i, data);
    if (!base || !segueChecks(i)) return '';
    const cache = e.aprendidas || (e.aprendidas = new Map()), chave = [i.id, data, base].join('|');
    if (cache.has(chave)) return cache.get(chave);
    const trab = trabalha(e, data), desde = (trab && i.horaTrab ? i.horaTrabEm : i.horaEm) || '', dura = duracao(e, i);
    const l = e.marcas.filter((r) => r.item === i.id && eHora(r.as) && r.data < data && r.data > desde && trabalha(e, r.data) === trab && (trab || !horaNaLista(e, i, r.data)) && !deUmaVez(e, r)).sort((a, b) => (a.data < b.data ? -1 : 1));
    const ideal = minutos(base);
    let h = ideal, fora = [], certos = 0;
    for (const r of l) {
      const c = horaDoCheck(e, i, r);
      if (c >= h - 20 && c <= h + dura + 15) {
        fora = []; certos = c - dura <= h + 5 ? certos + 1 : 0;
        if (h > ideal && certos >= VEZES_IDEAL) { h = Math.max(ideal, h - PASSO_IDEAL); certos = 0; }
        continue;
      }
      certos = 0; fora = [...fora.slice(-1), c];
      if (fora.length === 2 && Math.abs(fora[0] - fora[1]) <= 60) { h = Math.min(1435, Math.max(0, Math.round((media(fora) - dura) / 5) * 5)); fora = []; }
    }
    cache.set(chave, emHora(h));
    return emHora(h);
  }
  /** As rotinas que andaram no dia porque a anterior foi marcada mais tarde. Só o que vinha em seguida: um vão de mais de uma hora recomeça a conta. */
  function empurradas(e, data) {
    const cache = e.empurradas || (e.empurradas = new Map());
    if (cache.has(data)) return cache.get(data);
    const mapa = new Map(); cache.set(data, mapa);
    const l = e.itens.filter((i) => i.categoria === 'rotina' && ocorre(i, data)).map((i) => [i, ...horaPlano(e, i, data)]).filter(([, h]) => h).sort((a, b) => a[1].localeCompare(b[1]));
    let antes = null, atraso = 0, ultima = 0;
    for (const [i, hora, origem] of l) {
      const h = minutos(hora), as = marcadaAs(e, i, data);
      if (antes !== null && h - antes > 60) atraso = ultima = 0;
      antes = h;
      if (as) {
        const a = minutos(as);
        if (a > h && a - h <= 240) { atraso = Math.max(0, a - duracao(e, i) - h); ultima = Math.max(ultima, a); }
      } else if (!feito(e, i, data) && segueChecks(i) && !['hoje', 'lista', 'depois', 'fixo'].includes(origem)) {
        const novo = Math.ceil(Math.max(h + atraso, ultima) / 5) * 5;
        if (novo - h >= 10 && novo < 1440) mapa.set(i.id, emHora(novo));
      }
    }
    return mapa;
  }

  // ---------- trabalho, folga e caminhos: horários em `ajustes.trabalho`, escolhas do dia no registro `diario` ----------
  const temTrabalho = (e) => !!(e.ajustes.trabalho && e.ajustes.trabalho.entra && e.ajustes.trabalho.sai);
  /** É dia de trabalho? O que a pessoa marcou naquele dia (feriado, plantão) vale mais que a semana padrão. */
  function trabalha(e, data) {
    if (!temTrabalho(e)) return false;
    const x = (e.diario.get(data) || {}).expediente;
    const f = feriado(e, data);
    return typeof x === 'boolean' ? x : (e.ajustes.trabalho.dias || []).includes(diaSemana(data)) && !(f && !f.facultativo);
  }
  /** Feriado do dia: { nome, facultativo }. Ponto facultativo só avisa, porque cada empresa decide. */
  function feriado(e, data) {
    const f = ((e.ajustes.feriados || {}).dias || {})[data];
    return f ? { nome: f.nome, facultativo: !!f.facultativo } : null;
  }
  /** Da resposta da Nager.Date, fica o que é nacional ou do estado da pessoa. */
  function lerFeriados(lista, regiao) {
    const dias = {};
    for (const x of lista) {
      if (!x.global && !(regiao && (x.counties || []).includes(regiao))) continue;
      const facultativo = !(x.types || []).includes('Public');
      if (!dias[x.date] || dias[x.date].facultativo) dias[x.date] = facultativo ? { nome: x.localName, facultativo } : { nome: x.localName };
    }
    return dias;
  }
  /** Hora limite para sair de casa por um caminho, ou '' se o tempo dele ainda não foi informado. */
  const sairAs = (e, rota) => (rota && rota.min ? emHora(Math.max(0, minutos(e.ajustes.trabalho.entra) - rota.min)) : '');
  // ---------- agenda: lê o calendário público do iCloud (formato iCalendar) ----------
  /** Só aceita link público do iCloud, e devolve em https. */
  function linkAgenda(t) {
    const m = String(t || '').trim().match(/^(?:webcal|https):\/\/((?:[a-z0-9-]+\.)+icloud\.com\/published\/[^\s"'<>]{5,600})$/i);
    return m ? 'https://' + m[1] : '';
  }
  const MAX_AGENDAS = 5;
  /** Todos os links válidos de um texto ou lista, sem repetir. */
  const linksAgenda = (t) => [...new Set((Array.isArray(t) ? t : String(t || '').split(/\s+/)).map(linkAgenda).filter(Boolean))].slice(0, MAX_AGENDAS);
  const nomeAgenda = (ics) => ((ics.replace(/\r?\n[ \t]/g, '').match(/^X-WR-CALNAME[^:\r\n]*:([^\r\n]*)/m) || [])[1] || '').replace(/\\([\\;,])/g, '$1').trim().slice(0, 40);
  const soData = (s) => s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8);
  const SIGLAS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  /** O dia `d` faz parte da repetição que começou em `ini`? (sem olhar fim nem quantidade) */
  function repeteEm(d, ini, r) {
    const n = num(d) - num(ini), cada = Math.max(1, +r.INTERVAL || 1);
    if (n < 0) return false;
    const [a, m, dia] = d.split('-').map(Number), [a0, m0, dia0] = ini.split('-').map(Number), w = diaSemana(d);
    const por = (r.BYDAY || '').split(',').filter(Boolean).map((x) => ({ w: SIGLAS.indexOf(x.slice(-2)), n: parseInt(x, 10) || 0 }));
    const meses = (r.BYMONTH || '').split(',').filter(Boolean).map(Number);
    if (meses.length && !meses.includes(m)) return false;
    if (r.FREQ === 'DAILY') return n % cada === 0 && (!por.length || por.some((x) => x.w === w));
    if (r.FREQ === 'WEEKLY') {
      const comeco = Math.max(0, SIGLAS.indexOf(r.WKST || 'MO')), semana = (x) => num(x) - ((diaSemana(x) - comeco + 7) % 7);
      return ((semana(d) - semana(ini)) / 7) % cada === 0 && (por.length ? por.some((x) => x.w === w) : w === diaSemana(ini));
    }
    const fim = new Date(Date.UTC(a, m, 0)).getUTCDate();
    if (r.FREQ === 'MONTHLY') { if (((a - a0) * 12 + m - m0) % cada) return false; }
    else if (r.FREQ === 'YEARLY') { if ((a - a0) % cada || (!meses.length && m !== m0)) return false; }
    else return n === 0;
    const noMes = (r.BYMONTHDAY || '').split(',').filter(Boolean).map(Number);
    if (noMes.length && !noMes.some((x) => (x > 0 ? x : fim + 1 + x) === dia)) return false;
    if (por.length) {
      if (r.BYSETPOS) { // ex.: último dia útil do mês
        const l = []; for (let k = 1; k <= fim; k++) if (por.some((x) => x.w === (w + ((k - dia) % 7) + 7) % 7)) l.push(k);
        return r.BYSETPOS.split(',').some((p) => l[p > 0 ? p - 1 : l.length + +p] === dia);
      }
      return por.some((x) => x.w === w && (!x.n || (x.n > 0 ? Math.ceil(dia / 7) === x.n : Math.ceil((fim - dia + 1) / 7) === -x.n)));
    }
    return noMes.length > 0 || dia === dia0;
  }
  /** Compromissos entre `de` e `ate`, no fuso da pessoa: [{ d, h, f, t, l }] (dia, hora ou '' se o dia todo, fim, título, lugar).
   *  `formatar(ms, fuso)` devolve 'AAAA-MM-DD HH:MM'. */
  const CHAMADA = /meet\.google|zoom\.us|teams\.(microsoft|live)|whereby\.com|webex\.com|facetime\.apple|meet\.jit|skype\.com|wa\.me|call\.whatsapp/i;
  function lerAgenda(ics, de, ate, fuso, formatar) {
    if (!/^\s*BEGIN:VCALENDAR/.test(ics)) throw new Error('Isso não é um calendário.');
    const limpo = (s) => (s || '').replace(/\\[nN]/g, ' ').replace(/\\([\\;,])/g, '$1').replace(/\s+/g, ' ').trim();
    const eventos = []; let ev = null, dentro = 0;
    for (const linha of ics.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
      if (linha === 'BEGIN:VEVENT') { ev = { ex: [] }; dentro = 0; continue; }
      if (!ev) continue;
      if (linha === 'END:VEVENT') { if (ev.DTSTART) eventos.push(ev); ev = null; continue; }
      if (linha.startsWith('BEGIN:')) { dentro++; continue; } // alarme dentro do evento
      if (linha.startsWith('END:')) { dentro--; continue; }
      if (dentro) continue;
      let k = 0, aspas = false;
      while (k < linha.length && (aspas || linha[k] !== ':')) { if (linha[k] === '"') aspas = !aspas; k++; }
      const [nome, ...params] = linha.slice(0, k).split(';'), valor = linha.slice(k + 1), tz = (params.find((p) => p.startsWith('TZID=')) || '').slice(5).replace(/"/g, '');
      if (nome === 'EXDATE') valor.split(',').forEach((v) => ev.ex.push({ v, tz }));
      else if (['DTSTART', 'DTEND', 'RECURRENCE-ID'].includes(nome)) ev[nome] = { v: valor, tz };
      else if (['SUMMARY', 'LOCATION', 'RRULE', 'UID', 'STATUS', 'DURATION'].includes(nome)) ev[nome] = valor;
      // Link de chamada em qualquer campo: guarda só que é online, nunca o link nem a descrição.
      if (['LOCATION', 'DESCRIPTION', 'URL', 'CONFERENCE', 'X-GOOGLE-CONFERENCE'].includes(nome) && CHAMADA.test(valor)) ev.online = true;
    }
    /** Hora de parede de outro fuso para 'AAAA-MM-DD HH:MM' daqui. */
    const daqui = (data, hora, tz) => {
      if (!hora) return data;
      if (!tz || tz === fuso) return data + ' ' + hora;
      const alvo = num(data) * 86400000 + minutos(hora) * 60000;
      if (tz === 'UTC') return formatar(alvo, fuso);
      try {
        const la = formatar(alvo, tz), dif = num(la.slice(0, 10)) * 86400000 + minutos(la.slice(11)) * 60000 - alvo;
        return formatar(alvo - dif, fuso);
      } catch (err) { return data + ' ' + hora; }
    };
    const partes = ({ v, tz }) => ({ data: soData(v), hora: v.length > 8 ? v.slice(9, 11) + ':' + v.slice(11, 13) : '', tz: v.endsWith('Z') ? 'UTC' : tz });
    const local = (x) => { const p = partes(x); return daqui(p.data, p.hora, p.tz); };
    const abs = (s) => num(s.slice(0, 10)) * 1440 + (s.length > 10 ? minutos(s.slice(11)) : 0), deAbs = (n) => texto(Math.floor(n / 1440)) + ' ' + emHora(((n % 1440) + 1440) % 1440);
    const trocados = new Set(eventos.filter((x) => x['RECURRENCE-ID']).map((x) => x.UID + '|' + local(x['RECURRENCE-ID'])));
    const lista = [];
    for (const x of eventos) {
      if (x.STATUS === 'CANCELLED') continue;
      const ini = partes(x.DTSTART), inteiro = !ini.hora, comeco = local(x.DTSTART);
      let dura = inteiro ? 1440 : 0;
      if (x.DTEND) dura = abs(local(x.DTEND)) - abs(comeco);
      else if (x.DURATION) { const m = x.DURATION.match(/^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/) || []; dura = (+m[1] || 0) * 10080 + (+m[2] || 0) * 1440 + (+m[3] || 0) * 60 + (+m[4] || 0); }
      dura = Math.max(inteiro ? 1440 : 0, dura);
      const poe = (quando) => {
        const fim = abs(quando) + dura, d0 = quando.slice(0, 10), base = { t: limpo(x.SUMMARY).slice(0, 80) || 'Compromisso', l: limpo(x.LOCATION).slice(0, 60), ...(x.online ? { o: 1 } : {}) };
        if (!inteiro && d0 >= de && d0 <= ate) lista.push({ d: d0, h: quando.slice(11), f: dura && dura < 1440 ? deAbs(fim).slice(11) : '', ...base });
        // Dia inteiro, ou os dias seguintes de um evento longo.
        for (let n = Math.max(num(de), num(d0) + (inteiro || dura < 1440 ? 0 : 1)); (inteiro || dura >= 1440) && n <= num(ate) && n * 1440 < fim; n++) lista.push({ d: texto(n), h: '', f: '', ...base });
      };
      if (!x.RRULE) { poe(comeco); continue; }
      const r = Object.fromEntries(x.RRULE.split(';').map((p) => p.split('='))), fora = new Set(x.ex.map(local));
      const ultimo = r.UNTIL ? local({ v: r.UNTIL, tz: ini.tz }) : '', quantas = +r.COUNT || 0;
      // Com quantidade, conta desde o começo; sem ela, basta olhar o período pedido.
      const antes = Math.ceil(dura / 1440) + 1, inicio = Math.max(num(ini.data), quantas ? 0 : num(de) - antes);
      for (let n = inicio, feitas = 0; n <= num(ate) + 1 && n - inicio < 20000; n++) {
        const d = texto(n);
        if (!repeteEm(d, ini.data, r)) continue;
        if (quantas && ++feitas > quantas) break;
        const q = daqui(d, ini.hora, ini.tz);
        if (ultimo && (ultimo.length > 10 ? q : q.slice(0, 10)) > ultimo) break;
        if (n >= num(de) - antes && !fora.has(q) && !trocados.has(x.UID + '|' + q)) poe(q);
      }
    }
    return lista.sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h) || a.t.localeCompare(b.t)).slice(0, 150);
  }
  /** Os compromissos do dia: os da agenda mais os que a pessoa marcou como de toda semana (`fixo` = { nome, dia, h, desde, sem }).
   *  No mesmo dia, o da agenda vale mais que o fixo, porque a hora pode ter mudado. `min` corrige a duração; `sem` = dias em que não tem. */
  function compromissos(e, data) {
    const ditos = e.ajustes.compromissos || {}, fim = (h, min) => emHora((minutos(h) + min) % 1440);
    const l = (e.agenda || []).filter((x) => x.d === data).map((x) => { const c = ditos[chaveDe(x.t)]; return c && c.min && x.h ? { ...x, f: fim(x.h, c.min) } : x; });
    const tem = new Set(l.map((x) => chaveDe(x.t)));
    for (const k of Object.keys(ditos)) { const { fixo: f, min } = ditos[k]; if (f && f.dia === diaSemana(data) && data >= f.desde && !tem.has(k)) l.push({ d: data, h: f.h, f: min ? fim(f.h, min) : '', t: f.nome, l: '' }); }
    return l.filter((x) => !(((ditos[chaveDe(x.t)] || {}).fixo || {}).sem || []).includes(data)).sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0));
  }

  // ---------- interpretar compromissos: em casa, fora ou só um lembrete ----------
  const simples = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  /** Compromissos com o mesmo nome, sem contar números, são o mesmo para o app. */
  const chaveDe = (t) => simples(t).replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').trim() || simples(t) || t;
  const PISTAS = [
    ['casa', /\b(online|on line|video ?chamada|videoconferencia|por video|por telefone|meet|zoom|teams|call|webinar|telefonema|ligacao|ligar)\b/],
    ['lembrete', /\b(aniversario|niver|pagar|pagamento|vencimento|vence|boleto|fatura|lembrar|lembrete)\b/],
    ['fora', /\b(medic[oa]|dentista|exames?|consulta|vacina|hospital|clinica|laboratorio|fisioterapia|mercado|feira|show|cinema|teatro|festa|casamento|batizado|churrasco|bar|restaurante|viagem|voo|aeroporto|barbeiro|barbearia|salao|cabeleireir[oa]|passeio|parque|praia|museu|exposicao|igreja|missa|culto|cartorio|poupatempo|(almoco|jantar|cafe) com)\b/],
  ];
  /** { onde: 'casa' | 'fora' | 'lembrete' | '', antes, por }. `onde` vazio = não dá para saber; por segurança, conta como fora.
   *  Vale primeiro o que a pessoa disse (`ajustes.compromissos`), depois link de chamada, local e nome. `antes` = minutos para chegar lá. */
  function interpretar(e, x) {
    const padrao = (e.ajustes.manhaSab || {}).antes === undefined ? 60 : e.ajustes.manhaSab.antes, dito = (e.ajustes.compromissos || {})[chaveDe(x.t)], nome = simples(x.t);
    const sai = (onde, por, antes = padrao) => ({ onde, por, antes: onde === 'casa' || onde === 'lembrete' ? 0 : antes });
    if (dito) return sai(dito.onde, 'voce', dito.antes);
    if (x.o || PISTAS[0][1].test(nome) || PISTAS[0][1].test(simples(x.l || ''))) return sai('casa', 'online');
    if (x.l) return sai('fora', 'local');
    const p = PISTAS.slice(1).find(([, r]) => r.test(nome));
    return p ? sai(p[0], 'nome') : sai('', '');
  }
  /** Os compromissos com hora que ocupam a pessoa, já interpretados: `de` e `ate` em minutos, com ida e volta. Sem fim marcado, conta 1 hora. */
  const ocupacoes = (e, data) => compromissos(e, data).filter((x) => x.h).map((x) => ({ x, ...interpretar(e, x) })).filter((c) => c.onde !== 'lembrete').map((c) => {
    const ini = minutos(c.x.h), fim = c.x.f ? minutos(c.x.f) + (c.x.f < c.x.h ? 1440 : 0) : ini + 60;
    return { ...c, t: c.x.t, h: c.x.h, de: ini - c.antes, ate: fim + c.antes };
  });
  /** Minutos de [de, ate] tomados por compromissos, sem contar duas vezes os que se sobrepõem. */
  function tomados(l, de, ate) {
    let n = 0, ponta = de;
    for (const c of [...l].sort((a, b) => a.de - b.de)) { const a = Math.max(ponta, c.de), b = Math.min(ate, c.ate); if (b > a) { n += b - a; ponta = b; } }
    return n;
  }
  function resumoAgenda(e, data) {
    const l = compromissos(e, data), x = l.find((y) => y.h) || l[0];
    return x ? (l.length > 1 ? 'Compromissos: ' : 'Compromisso: ') + x.t + (x.h ? ' às ' + x.h : '') + (l.length > 1 ? ' e mais ' + (l.length - 1) : '') + '. ' : '';
  }

  // ---------- chuva: quem chama busca a previsão e põe em `e.clima` ({'AAAA-MM-DDTHH': chance}). Só a cidade, arredondada, sai do app. ----------
  const CHUVA = 50; // chance, em %, a partir da qual vale o caminho de chuva
  const usaClima = (e) => { const t = e.ajustes.trabalho; return temTrabalho(e) && t.lugar && (t.rotas || []).some((r) => r.chuva) ? t.lugar : null; };
  const urlClima = (l) => 'https://api.open-meteo.com/v1/forecast?latitude=' + l.lat + '&longitude=' + l.lon + '&hourly=precipitation_probability&timezone=auto&forecast_days=7';
  function lerClima(json) {
    const h = json.hourly, horas = {};
    h.time.forEach((t, k) => { if (typeof h.precipitation_probability[k] === 'number') horas[t.slice(0, 13)] = h.precipitation_probability[k]; });
    return horas;
  }
  /** Maior chance de chuva entre duas horas do dia, ou null sem previsão. */
  function chuvaEntre(e, data, de, ate) {
    let maior = null;
    for (let h = Math.floor(minutos(de) / 60); h * 60 < minutos(ate); h++) {
      const c = (e.clima || {})[data + 'T' + String(h).padStart(2, '0')];
      if (typeof c === 'number') maior = Math.max(maior || 0, c);
    }
    return maior;
  }
  /** Chance de chuva na ida, olhando o caminho mais demorado. */
  function chuvaNaIda(e, data) {
    const { entra, rotas } = e.ajustes.trabalho;
    return chuvaEntre(e, data, emHora(Math.max(0, minutos(entra) - Math.max(60, ...(rotas || []).map((r) => r.min || 0)))), entra);
  }
  /** O escolhido no dia; senão o de chuva, se deve chover na ida; senão o preferido. */
  function rotaDoDia(e, data) {
    const l = (e.ajustes.trabalho || {}).rotas || [], x = (e.diario.get(data) || {}).rota;
    return l.find((r) => r.id === x) || (chuvaNaIda(e, data) >= CHUVA && l.find((r) => r.chuva)) || l.find((r) => r.preferida) || l[0] || null;
  }
  /** Horários de um dia de trabalho, com o caminho escolhido ou o preferido. null = folga. */
  function expediente(e, data) {
    if (!trabalha(e, data)) return null;
    const { entra, sai, casaDe, casaAte } = e.ajustes.trabalho, rota = rotaDoDia(e, data);
    // A chegada que a pessoa contou vale mais que a conta pelo tempo do caminho. Livre mesmo, só no fim dessa faixa.
    const conta = rota && rota.min ? emHora(Math.min(1439, minutos(sai) + rota.min)) : '';
    const chega = casaAte || casaDe || conta;
    return { entra, sai, rota, chuvaIda: chuvaNaIda(e, data), chuvaVolta: chuvaEntre(e, data, sai, chega > sai ? chega : emHora(Math.min(1439, minutos(sai) + 60))), sair: sairAs(e, rota), chegaDe: casaDe || casaAte || conta, chega };
  }
  /** Quantos minutos depois da hora de sair ainda não contam como atraso. */
  const tolerancia = (e) => (e.ajustes.manhaTrab || {}).tolera || 0;
  /** Saídas marcadas nos 28 dias até `data` (sem ela): quantas no horário e o atraso típico em minutos. null = nenhuma. */
  function saidas(e, data) {
    const l = [];
    for (let k = 1; k <= 28; k++) {
      const d = somar(data, -k), r = e.diario.get(d), x = r && r.saiu && expediente(e, d);
      if (x && x.sair) l.push(minutos(r.saiu) - minutos(x.sair));
    }
    const tol = tolerancia(e), tipico = l.length ? Math.round(mediana(l.slice(0, 10))) : 0;
    return l.length ? { vezes: l.length, noHorario: l.filter((m) => m <= tol).length, atraso: tipico > tol ? tipico : 0 } : null;
  }
  /** Quanto adiantar os avisos de saída: o atraso típico, de 5 em 5 minutos, até 30. Só com 5 saídas marcadas. */
  function adianto(e, data) {
    const s = saidas(e, data);
    return s && s.vezes >= 5 ? Math.min(30, Math.ceil(s.atraso / 5) * 5) : 0;
  }
  /** Hora do aviso da manhã. No trabalho, se ele tocaria em cima da saída (ou depois), vai para uma hora antes de sair. */
  function horaManha(e, data) {
    const { hora, horaTrab } = e.ajustes.manha, x = expediente(e, data);
    // Em sábado com lista, o aviso espera a pessoa acordar.
    if (!x) return temManha(e, data) && hora < e.ajustes.manhaSab.acorda ? emHora(minutos(e.ajustes.manhaSab.acorda) + 15) : hora;
    if (horaTrab) return horaTrab;
    return x.sair && minutos(hora) > minutos(x.sair) - 30 ? emHora(Math.max(0, minutos(x.sair) - 60)) : hora;
  }
  /** Hora do aviso da noite: pode ter uma própria nos dias de trabalho. No domingo com lista, é a do passo do registro. */
  function horaNoite(e, data) {
    const { hora, horaTrab } = e.ajustes.noite;
    if (trabalha(e, data)) return horaTrab || hora;
    const p = passosDaLista(e, data).find((x) => passoLigado(e, x, data) === 'registro');
    return p ? p.em : hora;
  }
  /** Está no caminho ou no trabalho nesta hora? */
  function ocupado(e, data, hora) {
    const x = expediente(e, data);
    return !!x && hora >= (x.sair || x.entra) && hora < (x.chega || x.sai);
  }

  // ---------- manhãs: passos com minutos em `ajustes.manhaTrab` e `ajustes.manhaSab`, o que foi feito em `diario.passos` ----------
  /** Soma os passos a partir da hora de acordar: quando cada um começa, a que horas termina e quanto sobra até `limite`. */
  function contaManha(acorda, passos, limite) {
    let t = minutos(acorda);
    const l = passos.map((p) => { const em = emHora(Math.min(1439, t)); t += p.min; return { ...p, em }; });
    return { passos: l, fim: emHora(Math.min(1439, t)), folga: limite ? minutos(limite) - t : null };
  }
  /** Este dia tem a sequência da manhã? */
  const listaManha = (e, data) => (trabalha(e, data) ? 'manhaTrab' : diaSemana(data) === 6 ? 'manhaSab' : '');
  const temManha = (e, data, desde) => { const m = e.ajustes[listaManha(e, data)]; return !!(m && m.acorda && data >= (desde || m.desde)); };
  const passosDo = (e, data) => (e.diario.get(data) || {}).passos || {};
  /** O passo cita esta rotina? Vale o nome inteiro dela, sem a quantidade: "Treinar e alongar" cita "Alongar 10 minutos". */
  function citaRotina(passo, rotina) {
    const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), nome = limpo(rotina), curto = nome.replace(/ \d.*$/, '');
    if (ehExercicio(rotina) && /^(?:(?:fazer|meu|o) )*(?:exercicios?|exercitar|treinos?|treinar|malhar|calistenia)(?: (?:de )?calistenia)?$/.test(curto)) return ehExercicio(passo); // "Fazer exercício" é o passo "Treinar e alongar"
    return !!nome && (' ' + limpo(passo) + ' ').includes(' ' + curto + ' ');
  }
  const ehExercicio = (nome) => /\b(?:exercicios?|exercitar|trein(?:o|os|ar)|malhar|musculacao|academia|calistenia)\b/.test(semAcento(nome));
  // ---------- nomes: um jeito só de chamar cada coisa ----------
  const PADRAO = [[/^(?:(?:fazer|meu|meus|o|os) )*(?:exercicios?|exercitar(?:-se)?|treinos?|treinar|malhar)$/, 'Treinar'], [/^(?:tomar )?(?:um |o |meu )?(?:banho|ducha)$|^banhar$/, 'Tomar banho'], [/^(?:escovar )?(?:os |meus )?dentes$/, 'Escovar os dentes'],
    [/^(?:tomar |comer )?(?:o |meu )?cafe da manha$/, 'Tomar café da manhã'], [/^(?:o |meu )?(?:almoco|almocar)$/, 'Almoçar'], [/^(?:a |o |minha )?(?:janta|jantar)$/, 'Jantar'], [/^(?:tomar )?(?:o |meu )?(?:lanche|lanchar)(?: da tarde| de tarde| a tarde)?$/, 'Tomar lanche da tarde'], [/^(?:beber |tomar )?agua$/, 'Beber água'],
    [/^(?:arrumar )?(?:a |minha )?cama$/, 'Arrumar a cama'], [/^(?:o |meu )?(?:desenho|desenhar)$/, 'Desenhar'], [/^(?:a |minha )?(?:leitura|ler)$/, 'Ler'], [/^(?:o )?(?:alongamento|alongar)$/, 'Alongar']];
  /** "banho", "Tomar um banho" → "Tomar banho". O nome que não é um desses só ganha a maiúscula. */
  function nomePadrao(nome) {
    const n = String(nome || '').replace(/\s+/g, ' ').replace(/[\s.,;:]+$/, '').trim(), p = PADRAO.find(([r]) => r.test(semAcento(n)));
    return p ? p[1] : n.replace(/^./, (c) => c.toUpperCase());
  }
  /** Dois nomes para a mesma coisa? "Treino" é "Calistenia 20 minutos"; "Ler" é "Ler 20 páginas". "Treino de perna" é outra. */
  function mesmaCoisa(a, b) {
    const curto = (x) => { const n = semAcento(nomePadrao(x)).replace(/[^a-z0-9,.]+/g, ' ').trim(); return /^(?:fazer )?(?:(?:treinar|treino|exercicios?)(?: de| da)? ?)?(?:calistenia)?(?: (?:de )?\d.*)?$/.test(n) && ehExercicio(n) ? 'treinar' : /^(?:beber|tomar) .*\bagua$/.test(n) ? 'beber agua' : n.replace(/ (?:por )?\d.*$/, ''); };
    const x = curto(a); return !!x && x === curto(b);
  }
  const eHora = (v) => /^\d\d:\d\d$/.test(v || '');
  /** Depois de um passo marcado, os seguintes contam da hora da marca. Os de depois do passo que estica não se adiantam. */
  function seguirMarcas(passos, estica, noite) {
    const m = (h) => minutos(h) + (noite && h < '12:00' ? 1440 : 0);
    let t = null, depois = false;
    return passos.map((p) => {
      let em = p.em;
      if (eHora(p.marca)) t = m(p.marca);
      else if (!p.marca && t !== null) { if (depois) t = Math.max(t, m(p.em)); em = emHora(t % 1440); t += p.min; }
      if (p.id === estica) depois = true;
      return { ...p, em };
    });
  }
  /** A manhã daquele dia. Cada passo tem `marca`: 'HH:MM', 'ok' (feito sem hora) ou '-' (não precisou).
   *  Com `agora`, `previsto` é a hora em que a pessoa fica pronta no ritmo atual. null = não há; { fora } = dormiu fora. */
  function manhaDoDia(e, data, agora) {
    if (!temManha(e, data)) return null;
    const qual = listaManha(e, data), m = e.ajustes[qual], ligados = m.passos.filter((p) => p.ligado);
    if (!ligados.length) return null;
    if (emCasa(e, somar(data, -1)) === 'fora') return { fora: true };
    const x = expediente(e, data), limite = x ? x.sair || x.entra : '';
    if (!x) return sabado(e, data, agora);
    const c = contaManha(m.acorda, ligados.map((p) => ({ ...p, ligado: passoLigado(e, p, data, true), marca: marcaDe(e, p, data, true) })), limite);
    const falta = c.passos.filter((p) => !p.marca).reduce((s, p) => s + p.min, 0);
    const base = Math.max(minutos(m.acorda), ...c.passos.filter((p) => eHora(p.marca)).map((p) => minutos(p.marca)), falta && agora ? minutos(agora) : 0);
    return { ...c, passos: seguirMarcas(c.passos), qual, acorda: m.acorda, limite, entra: x.entra, feitos: c.passos.filter((p) => p.marca).length, previsto: emHora(Math.min(1439, base + falta)) };
  }
  const DESENHO_MIN = 5; // por mais curta que fique a manhã, cinco minutos de desenho já contam
  /** Os passos do sábado. Com compromisso de manhã na agenda, o desenho encurta para a pessoa sair a tempo.
   *  `comp` = { h, sair, curto } só quando o compromisso aperta a manhã. */
  function planoSabado(e, data) {
    const m = e.ajustes.manhaSab, l = m.passos.filter((p) => p.ligado), total = l.reduce((s, p) => s + p.min, 0);
    const x = ocupacoes(e, data).filter((c) => c.h > m.acorda).sort((a, b) => a.de - b.de)[0], sair = x ? x.de : 0;
    if (!x || sair >= minutos(m.acorda) + total) return { ...contaManha(m.acorda, l), comp: null };
    const d = l.find((p) => passoLigado(e, p, data, true) === 'desenho'), min = d && Math.min(d.min, Math.max(DESENHO_MIN, sair - minutos(m.acorda) - total + d.min));
    return { ...contaManha(m.acorda, l.map((p) => (p === d ? { ...p, min } : p)), emHora(Math.max(0, sair))), comp: { t: x.t, h: x.h, onde: x.onde, sair: emHora(Math.max(0, sair)), curto: d ? min : 0 } };
  }
  /** A manhã de sábado. Sem hora de sair, fica aberta até duas horas depois do fim previsto.
   *  `livre` = quanto tempo há para desenhar e até que horas, quando há compromisso ou quando o desenho já começou. */
  function sabado(e, data, agora) {
    const m = e.ajustes.manhaSab, plano = planoSabado(e, data), limite = plano.comp ? plano.comp.sair : '';
    const passos = plano.passos.map((p) => ({ ...p, ligado: passoLigado(e, p, data, true), marca: marcaDe(e, p, data, true) }));
    const d = passos.find((p) => p.ligado === 'desenho' && !p.marca), k = passos.indexOf(d), cheio = d ? m.passos.find((p) => p.id === d.id).min : 0;
    const outros = passos.filter((p) => !p.marca && p !== d).reduce((s, p) => s + p.min, 0), depois = d ? passos.slice(k + 1).filter((p) => !p.marca).reduce((s, p) => s + p.min, 0) : 0;
    const ultima = Math.max(minutos(m.acorda), ...passos.filter((p) => eHora(p.marca)).map((p) => minutos(p.marca)));
    const desenhando = !!(d && agora && passos.slice(0, k).every((p) => p.marca)), comeco = desenhando ? ultima : Math.max(ultima, (outros || d) && agora ? minutos(agora) : 0) + outros - depois;
    // O desenho acaba no tempo dele ou na hora de sair, o que vier antes. Já desenhando, o relógio corre dentro desse tempo.
    let ate = d ? comeco + cheio : comeco;
    if (d && limite) ate = Math.max(comeco, Math.min(ate, minutos(limite) - depois));
    if (desenhando) ate = Math.max(ate, minutos(agora));
    const resta = ate - (desenhando ? minutos(agora) : comeco);
    return { ...plano, passos: seguirMarcas(passos), qual: 'manhaSab', acorda: m.acorda, limite, entra: emHora(Math.min(1439, minutos(m.acorda) + m.passos.filter((p) => p.ligado).reduce((s, p) => s + p.min, 0) + 120)),
      livre: d && resta > 0 && (limite || desenhando) ? { id: d.id, nome: d.nome, min: resta, ate: emHora(Math.min(1439, ate)) } : null,
      feitos: passos.filter((p) => p.marca).length, previsto: emHora(Math.min(1439, ate + depois)) };
  }
  // ---------- noites: `ajustes.noiteTrab` = { dorme, desde, passos }, contada de `diario.chegou`, e `ajustes.noiteDom`, contada de `comeca` ----------
  /** O passo que já tem lugar próprio no app: o desenho do dia ou o registro da noite. '' = passo comum. */
  const passoLigado = (e, p, data, manha) => (/^\s*registr/i.test(p.nome) ? (manha ? '' : 'registro') : tema(p) === 'desenho' && e.itens.some((i) => i.id === DESENHO && ocorre(i, data)) ? 'desenho' : '');
  /** A marca de um passo: a dele ou, se for ligado, a do desenho ou do registro. */
  function marcaDe(e, p, data, manha) {
    const q = passoLigado(e, p, data, manha);
    if (q === 'registro') { const r = ((e.diario.get(data) || {}).momentos || {}).noite; return r ? r.as || 'ok' : ''; }
    if (q === 'desenho') { const id = idFeito(DESENHO, data); return e.feitos.has(id) ? (e.marcas.find((x) => x.id === id) || {}).as || 'ok' : ''; }
    return passosDo(e, data)[p.id] || '';
  }
  /** Soma os passos a partir da chegada. A hora de dormir pode passar da meia-noite.
   *  O passo `estica` fica com o tempo que sobrar: `min` dele vira o mínimo, e `livre` diz quanto ele tem e até que horas. */
  function contaNoite(chega, passos, dorme, estica) {
    let t = minutos(chega);
    const fim = minutos(dorme) + (minutos(dorme) < 720 ? 1440 : 0), sobra = Math.max(0, fim - t - passos.reduce((s, p) => s + p.min, 0));
    let livre = null;
    const l = passos.map((p) => {
      const em = emHora(t % 1440), mais = p.id === estica ? sobra : 0;
      t += p.min + mais;
      if (mais) livre = { id: p.id, nome: p.nome, min: p.min + mais, ate: emHora(t % 1440) };
      return { ...p, em };
    });
    return { passos: l, fim: emHora(t % 1440), folga: fim - t, livre };
  }
  const listaNoite = (e, data) => (trabalha(e, data) ? 'noiteTrab' : diaSemana(data) === 0 ? 'noiteDom' : '');
  const temNoite = (e, data, desde) => { const n = e.ajustes[listaNoite(e, data)]; return !!(n && n.dorme && data >= (desde || n.desde)); };
  /** Os passos ligados do sábado ou do domingo, cada um com a hora em que começa. Vazio nos outros dias. */
  function passosDaLista(e, data) {
    const l = (x) => x.passos.filter((p) => p.ligado), marcados = (x, manha) => x.map((p) => ({ ...p, marca: marcaDe(e, p, data, manha) }));
    if (trabalha(e, data)) return [];
    if (temManha(e, data)) return seguirMarcas(marcados(planoSabado(e, data).passos, true));
    const n = temNoite(e, data) && e.ajustes.noiteDom;
    return n ? seguirMarcas(marcados(contaNoite(n.comeca, l(n), n.dorme, n.estica).passos), n.estica, true) : [];
  }
  /** A hora de uma rotina pela lista do dia. '' = a lista não fala dela. */
  function horaNaLista(e, i, data) {
    if (i.categoria !== 'rotina') return '';
    const p = passosDaLista(e, data).find((x) => (i.id === DESENHO ? passoLigado(e, x, data) === 'desenho' : citaRotina(x.nome, i.nome) && noSeuPeriodo(i, x.em)));
    return p ? p.em : '';
  }
  /** A noite daquele dia. Sem chegada marcada, conta da hora mais tarde em que a pessoa costuma chegar.
   *  Com `agora`, `previsto` e `sobra` seguem o ritmo atual. null = não há; { fora } = não dorme em casa. */
  function noiteDoDia(e, data, agora) {
    if (!temNoite(e, data)) return null;
    const qual = listaNoite(e, data), fixa = qual === 'noiteDom', n = e.ajustes[qual], ligados = n.passos.filter((p) => p.ligado), x = expediente(e, data), chegou = (!fixa && (e.diario.get(data) || {}).chegou) || '';
    const sai = fixa ? emHora(Math.max(0, minutos(n.comeca) - 60)) : x.sai; // a partir daqui a noite já pode ser marcada
    if (!ligados.length) return null;
    if (emCasa(e, data) === 'fora') return { fora: true, sai };
    const dorme = minutos(n.dorme) + (minutos(n.dorme) < 720 ? 1440 : 0), agendados = ocupacoes(e, data).map((c) => (c.onde ? c : { ...c, de: c.de + c.antes, ate: c.ate - c.antes })); // sem saber o lugar, conta só a duração
    let chega = fixa ? n.comeca : chegou || x.chega || x.sai;
    // Compromisso fora depois do trabalho: a pessoa só chega em casa depois dele.
    if (!fixa && !chegou) for (const c of agendados) if (c.onde === 'fora' && minutos(c.h) >= minutos(x.sai) && minutos(c.h) < dorme && c.ate > minutos(chega)) chega = emHora(Math.min(1439, c.ate));
    const c = contaNoite(chega, ligados.map((p) => ({ ...p, ligado: passoLigado(e, p, data), marca: marcaDe(e, p, data) })), n.dorme, n.estica);
    const aberto = c.passos.find((p) => p.id === n.estica && !p.marca);
    // Chegou a vez do passo que estica: ele já está acontecendo, então o mínimo dele não é mais tempo a reservar.
    const minimo = aberto && agora && c.passos.slice(0, c.passos.indexOf(aberto)).every((p) => p.marca) ? 0 : (aberto || {}).min;
    const falta = c.passos.filter((p) => !p.marca).reduce((s, p) => s + (p === aberto ? minimo : p.min), 0);
    const base = Math.max(minutos(chega), ...c.passos.filter((p) => eHora(p.marca)).map((p) => minutos(p.marca)), falta && agora ? minutos(agora) : 0);
    const sobra = dorme - base - falta - tomados(agendados, base, dorme), comps = agendados.filter((c) => c.ate >= minutos(chega) && c.de < dorme).map(({ t, h, onde }) => ({ t, h, onde }));
    // No ritmo atual, o passo que estica cresce ou encolhe; os de depois continuam na mesma hora.
    const livre = !aberto || sobra <= 0 ? null : { id: aberto.id, nome: aberto.nome, min: minimo + sobra, ate: c.livre ? c.livre.ate : emHora((dorme - c.passos.slice(c.passos.indexOf(aberto) + 1).reduce((s, p) => s + p.min, 0)) % 1440) };
    return { ...c, passos: seguirMarcas(c.passos, n.estica, true), folga: c.folga - tomados(agendados, minutos(chega), dorme), qual, fixa, comps, livre, chega, chegou, sai, dorme: n.dorme, feitos: c.passos.filter((p) => p.marca).length, previsto: emHora((base + falta) % 1440), sobra };
  }
  /** Minutos de sono entre a luz apagada e o despertador. */
  const sono = (dorme, acorda) => (minutos(acorda) - minutos(dorme) + 1440) % 1440;
  /** Quanto cada passo leva de verdade, nos 28 dias até `data`: { id: { min, vezes } }. Só com 3 medidas.
   *  O tempo de um passo vai da marca anterior até a dele; o primeiro conta desde a hora de acordar ou de chegar. */
  function temposReais(e, data, qual = 'manhaTrab') {
    const m = e.ajustes[qual], l = {}, noite = qual.startsWith('noite');
    if (!m) return {};
    for (let k = 0; k < 28; k++) {
      const d = somar(data, -k), chegou = qual === 'noiteTrab' && (e.diario.get(d) || {}).chegou;
      if ((noite ? listaNoite : listaManha)(e, d) !== qual) continue;
      let antes = noite ? (chegou ? minutos(chegou) : 0) : minutos(m.acorda), vale = !noite || !!chegou;
      for (const p of m.passos) {
        const v = marcaDe(e, p, d, !noite);
        if (v === '-' || (!v && !p.ligado)) continue;
        if (!eHora(v) || minutos(v) < antes) { vale = false; continue; } // sem hora ou fora de ordem, não dá para saber onde o próximo começou
        const x = ((e.diario.get(d) || {}).inicios || {})[p.id], ini = x && x.ate === v ? x.de : '', dito = eHora(ini) && ini < v, dura = minutos(v) - (dito ? minutos(ini) : antes); // `inicios` = a hora em que a pessoa disse que começou
        if ((vale || dito) && dura >= 1 && dura <= 120) (l[p.id] = l[p.id] || []).push(dura);
        antes = minutos(v); vale = true;
      }
    }
    return Object.fromEntries(Object.entries(l).filter(([, x]) => x.length >= 3).map(([id, x]) => [id, { min: mediana(x), vezes: x.length }]));
  }

  const repetidos = (e) => e.itens.filter((i) => i.repete.tipo !== 'nunca');
  /** Vezes em que o item caiu nos `n` dias até `ate`, da mais antiga para a mais nova. */
  function historico(e, item, ate, n) {
    const l = [];
    for (let k = n - 1; k >= 0; k--) { const d = somar(ate, -k); if (ocorre(item, d) && !naoConta(e, item, d)) l.push({ data: d, ok: feito(e, item, d) }); }
    return l;
  }
  const taxa = (l) => (l.length ? l.filter((x) => x.ok).length / l.length : 0);

  /** Chance de o item ser feito em `data`: o recente e o mesmo dia da semana pesam mais. null = ainda sem histórico. */
  function chance(e, item, data, hoje) {
    const l = historico(e, item, somar(hoje, -1), 56);
    if (l.length < 4) return null;
    // Taxa geral com o recente pesando mais, puxada para 50% enquanto há poucos dias.
    const conta = (lista, inicio, forca) => {
      let soma = inicio * forca, peso = forca;
      for (const x of lista) { const w = 0.97 ** (num(hoje) - num(x.data)); peso += w; if (x.ok) soma += w; }
      return soma / peso;
    };
    // Depois, o que costuma acontecer neste dia da semana corrige a taxa geral.
    let base = conta(l, 0.5, 2);
    if (temTrabalho(e)) base = conta(l.filter((x) => trabalha(e, x.data) === trabalha(e, data)), base, 2); // trabalho e folga são dias diferentes
    return conta(l.filter((x) => diaSemana(x.data) === diaSemana(data)), base, 2);
  }

  /** O dia provável: itens em ordem de horário, com a chance de cada um. */
  function previsao(e, data, hoje) {
    return doDia(e, data).map((i) => ({ item: i, hora: i.hora || horaHabitual(e, i.id, data), habitual: !horaBase(e, i, data), chance: i.repete.tipo === 'nunca' ? null : chance(e, i, data, hoje) }))
      .sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
  }

  /** Relatório dos 7 dias que terminam em `fim`, comparado com os 7 anteriores. */
  function relatorio(e, fim) {
    const soma = (ate) => { let feitos = 0, total = 0; for (let k = 0; k < 7; k++) { const p = progresso(e, somar(ate, -k)); feitos += p.feitos; total += p.total; } return { feitos, total }; };
    const diarios = (ate, n) => [...e.diario.values()].filter((d) => d.data <= ate && d.data > somar(ate, -n)).sort((a, b) => (a.data < b.data ? -1 : 1));
    const semana = diarios(fim, 7), antes = somar(fim, -7);
    const itens = repetidos(e).map((item) => { const l = historico(e, item, fim, 7); return { item, feitos: l.filter((x) => x.ok).length, total: l.length, taxa: taxa(l) }; }).filter((x) => x.total >= 2);
    const travas = {};
    for (const d of semana) for (const t of d.travas || []) travas[t] = (travas[t] || 0) + 1;
    // Médias nos dias com e sem cada atividade. Só aparece com dias suficientes dos dois lados e diferença grande.
    const seis = diarios(fim, 42), ligacoes = [];
    for (const item of repetidos(e)) for (const k of Object.keys(MEDIDAS)) {
      const l = seis.filter((d) => d.medias[k] !== null && ocorre(item, d.data)), com = l.filter((d) => feito(e, item, d.data)), sem = l.filter((d) => !feito(e, item, d.data));
      if (com.length < 4 || sem.length < 4) continue;
      const a = media(com.map((d) => d.medias[k])), b = media(sem.map((d) => d.medias[k]));
      const ganho = k === 'felicidade' ? a - b : b - a; // felicidade ajuda quando sobe; as outras, quando descem
      if (ganho >= 1.5) ligacoes.push({ item, medida: k, com: a, sem: b, ganho });
    }
    // Cada escala na semana: média, semana anterior e média por momento do dia.
    const notas = (l, k, m) => l.flatMap((d) => momentosDe(d).filter(([x]) => !m || x === m).map(([, x]) => notaDe(x, k))).filter((n) => n !== null);
    const anterior = diarios(antes, 7);
    const escalas = Object.fromEntries(Object.keys(MEDIDAS).map((k) => [k, { media: mediaOuNada(notas(semana, k)), antes: mediaOuNada(notas(anterior, k)),
      por: Object.fromEntries(MOMENTOS.map((m) => [m, mediaOuNada(notas(semana, k, m))])) }]));
    // Trabalho e folga lado a lado, e cada caminho, nas últimas quatro semanas.
    const mes = Array.from({ length: 28 }, (_, k) => somar(fim, -k)), porDia = (l, k) => mediaOuNada(l.map((d) => (e.diario.get(d) || {}).medias).filter((x) => x && x[k] !== null).map((x) => x[k]));
    const resumo = (l) => { const p = l.map((d) => progresso(e, d)).filter((x) => x.total); return { dias: p.length, feito: p.length ? p.reduce((a, x) => a + x.feitos, 0) / p.reduce((a, x) => a + x.total, 0) : 0, medias: Object.fromEntries(Object.keys(MEDIDAS).map((k) => [k, porDia(l, k)])) }; };
    const trab = resumo(mes.filter((d) => trabalha(e, d))), folga = resumo(mes.filter((d) => !trabalha(e, d)));
    const rotas = ((e.ajustes.trabalho || {}).rotas || []).map((rota) => { const l = mes.filter((d) => trabalha(e, d) && (e.diario.get(d) || {}).rota === rota.id); return { rota, dias: l.length, medias: Object.fromEntries(Object.keys(MEDIDAS).map((k) => [k, porDia(l, k)])) }; }).filter((x) => x.dias);
    return { inicio: somar(fim, -6), fim, tipos: temTrabalho(e) && trab.dias >= 4 && folga.dias >= 3 ? { trabalho: trab, folga } : null, saidas: saidas(e, somar(fim, 1)), rotas, ...soma(fim), antes: soma(antes), escalas,
      funcionou: itens.filter((x) => x.taxa >= 0.7).sort((a, b) => b.taxa - a.taxa || b.total - a.total).slice(0, 3),
      travou: itens.filter((x) => x.taxa < 0.5).sort((a, b) => a.taxa - b.taxa || b.total - a.total).slice(0, 3),
      travas: Object.entries(travas).sort((a, b) => b[1] - a[1]), ligacao: ligacoes.sort((a, b) => b.ganho - a.ganho)[0] || null,
      pensamentos: semana.filter((d) => d.pensamento || d.alternativa), diarios: semana };
  }

  /** O que foi adiado nas últimas quatro semanas. Conta sempre a partir da primeira data marcada. */
  function procrastinacao(e, hoje) {
    const de = somar(hoje, -28), prazo = (i) => i.primeira || i.data, marca = new Map(e.marcas.map((r) => [r.id, r]));
    const unicas = e.itens.filter((i) => i.categoria === 'tarefa' && i.repete.tipo === 'nunca' && i.data);
    const prontas = [], paradas = [], adiou = new Set();
    for (const i of unicas) {
      const m = marca.get(idFeito(i.id, i.data));
      if (m) {
        const em = m.em || i.data, dias = Math.max(0, num(em) - num(prazo(i)));
        if (em >= de && em <= hoje) prontas.push({ item: i, dias });
        if (dias) adiou.add(prazo(i));
      } else if (prazo(i) < hoje) { paradas.push({ item: i, dias: num(hoje) - num(prazo(i)), data: i.data, vezes: i.adiada || 0 }); adiou.add(prazo(i)); }
    }
    for (const i of e.itens.filter((x) => x.repete.tipo !== 'nunca')) { const d = atrasada(e, i, hoje); if (d) paradas.push({ item: i, dias: num(hoje) - num(d), data: d, vezes: 0 }); }
    paradas.sort((a, b) => b.dias - a.dias || b.vezes - a.vezes);
    const metas = e.metas.filter((m) => m.data >= de && m.data < hoje);
    metas.filter((m) => !m.feita).forEach((m) => adiou.add(m.data));
    // Rotinas com horário que começam bem depois do combinado.
    const tarde = e.itens.filter((i) => (i.hora || i.horaTrab) && i.categoria === 'rotina').map((i) => {
      const l = e.marcas.filter((r) => r.item === i.id && r.as && r.data >= de && horaBase(e, i, r.data)).map((r) => minutos(r.as) - minutos((!trabalha(e, r.data) && horaNaLista(e, i, r.data)) || horaBase(e, i, r.data)));
      return { item: i, minutos: l.length >= 4 ? mediana(l) : 0 };
    }).filter((x) => x.minutos >= 30).sort((a, b) => b.minutos - a.minutos).slice(0, 3);
    const periodos = { manha: 0, tarde: 0, noite: 0 };
    for (const r of e.marcas) if (r.as && r.data >= de) periodos[r.as < '12' ? 'manha' : r.as < '18' ? 'tarde' : 'noite']++;
    const areas = {}, atrasos = prontas.filter((x) => x.dias);
    for (const { item } of [...paradas, ...atrasos]) areas[areaDe(item)] = (areas[areaDe(item)] || 0) + 1;
    const dias = [...e.diario.values()].filter((d) => d.data >= de && d.data < hoje), travas = {};
    for (const d of dias) if (adiou.has(d.data)) for (const t of d.travas || []) travas[t] = (travas[t] || 0) + 1;
    const ans = dias.filter((d) => d.medias.ansiedade !== null), com = ans.filter((d) => adiou.has(d.data)), sem = ans.filter((d) => !adiou.has(d.data));
    const maior = (o) => Object.entries(o).filter(([, n]) => n).sort((a, b) => b[1] - a[1])[0] || null;
    const feitasComHora = periodos.manha + periodos.tarde + periodos.noite;
    return { noPrazo: prontas.length - atrasos.length, comAtraso: atrasos.length, mediaAtraso: atrasos.length ? media(atrasos.map((x) => x.dias)) : 0,
      paradas, metas: { total: metas.length, feitas: metas.filter((m) => m.feita).length, levadas: metas.filter((m) => m.levada).length }, tarde,
      area: maior(areas), trava: maior(travas), periodo: feitasComHora >= 10 ? [maior(periodos)[0], maior(periodos)[1] / feitasComHora] : null,
      ansiedade: com.length >= 3 && sem.length >= 3 ? { com: media(com.map((d) => d.medias.ansiedade)), sem: media(sem.map((d) => d.medias.ansiedade)) } : null };
  }

  /** Ajustes que o histórico sugere. `mudanca` é o que muda no item se a pessoa aceitar. */
  function sugestoes(e, hoje) {
    const ontem = somar(hoje, -1), fora = e.ajustes.dispensadas || {}, lista = [];
    const todos = repetidos(e).map((item) => ({ item, l: historico(e, item, ontem, 28), l14: historico(e, item, ontem, 14) }));
    const ancora = todos.filter((x) => x.item.id !== DESENHO && !coposDe(x.item) && x.l14.length >= 7 && taxa(x.l14) >= 0.8 && (x.item.hora || horaHabitual(e, x.item.id)))
      .sort((a, b) => taxa(b.l14) - taxa(a.l14))[0];
    for (const { item, l, l14 } of todos) {
      if (item.opcional === true || coposDe(item)) continue;
      const r = taxa(l14), hab = horaHabitual(e, item.id), poe = (ordem, tipo, o) => lista.push({ ordem, tipo, item, id: tipo + ':' + item.id, taxa: r, vezes: l14.length, feitos: l14.filter((x) => x.ok).length, ...o });
      // Um dia da semana em que nunca acontece, enquanto nos outros vai bem.
      if (item.id !== DESENHO && (item.repete.cada || 1) === 1 && (item.repete.tipo === 'diaria' || (item.repete.tipo === 'semanal' && item.repete.dias.length > 1))) {
        for (let w = 0; w < 7; w++) {
          const la = l.filter((x) => diaSemana(x.data) === w), resto = l.filter((x) => diaSemana(x.data) !== w);
          if (la.length < 3 || taxa(la) || resto.length < 6 || taxa(resto) < 0.6) continue;
          const dias = (item.repete.tipo === 'diaria' ? [0, 1, 2, 3, 4, 5, 6] : item.repete.dias).filter((d) => d !== w);
          poe(1, 'dias', { dia: w, vezesDia: la.length, mudanca: { repete: { ...item.repete, tipo: 'semanal', cada: 1, dias } } });
          break;
        }
      }
      if (temTrabalho(e)) {
        const noTrab = l.filter((x) => trabalha(e, x.data)), naFolga = l.filter((x) => !trabalha(e, x.data));
        // Só acontece nas folgas: melhor um plano só para elas do que falhar cinco dias por semana.
        const livres = [0, 1, 2, 3, 4, 5, 6].filter((d) => !e.ajustes.trabalho.dias.includes(d));
        if (item.id !== DESENHO && !emParte(item) && item.repete.tipo === 'diaria' && livres.length && noTrab.length >= 8 && naFolga.length >= 3 && taxa(noTrab) < 0.3 && taxa(naFolga) >= 0.6) {
          poe(0, 'folgas', { noTrab: [noTrab.filter((x) => x.ok).length, noTrab.length], naFolga: [naFolga.filter((x) => x.ok).length, naFolga.length], mudanca: { repete: { ...item.repete, tipo: 'semanal', cada: 1, dias: livres } } });
        }
        // Horário que cai no trabalho ou no caminho: propõe outro, só para dias de trabalho: antes de sair ou depois de chegar.
        // No caminho quase nada dá para fazer, então propõe já, menos quando a pessoa escolheu esse horário (ler no metrô). No expediente pode dar (remédio, almoço), então espera os números.
        const ult = noTrab.slice(-10), dia = [0, 1, 2, 3, 4, 5, 6].map((k) => somar(hoje, k)).find((d) => trabalha(e, d) && ocorre(item, d));
        const h = dia && horaDe(e, item, dia), falha = ult.length >= 5 && taxa(ult) < 0.4;
        const costume = h && horaHabitual(e, item.id, dia), jaFaz = costume && Math.abs(minutos(costume) - minutos(h)) < 60;
        if (h && item.categoria === 'rotina' && ocupado(e, dia, h) && (h >= e.ajustes.trabalho.sai || h < e.ajustes.trabalho.entra ? !item.horaTrab && (falha || !jaFaz) : falha)) {
          const x = expediente(e, dia), ida = h < x.entra, livre = ida ? emHora(Math.max(0, minutos(x.sair) - 30)) : emHora(Math.min(1380, Math.ceil((minutos(x.chega || x.sai) + (x.chega ? 30 : 90)) / 15) * 15));
          if (livre !== h) poe(0, 'encaixe', { antes: h, ida, mudanca: { horaTrab: livre } });
        }
      }
      // Com uma versão menor em uso, só contam os dias desde que ela começou.
      const pags = paginasDe(item), min = minimoDe(item), desde = pags ? item.minimoEm : item.menor && item.menor.desde;
      const lm = desde ? l.filter((x) => x.data >= desde) : l, caiu = lm.length >= 3 && !taxa(lm.slice(-3));
      if (item.menor && lm.length >= 5 && taxa(lm.slice(-5)) === 1) poe(1, 'voltar', { mudanca: { menor: null } });
      if (pags && min < pags && lm.length >= 5 && taxa(lm.slice(-5)) === 1) poe(1, 'subir', { min, mudanca: { minimo: Math.min(pags, min + 2), minimoEm: hoje } });
      if (caiu || (!desde && l14.length >= 5 && r < 0.4)) {
        const h = ancora && (ancora.item.hora || horaHabitual(e, ancora.item.id));
        if (ancora && !hab && !item.horaTrab && ancora.item.id !== item.id && h !== item.hora && (item.id === DESENHO || !item.hora)) poe(2, 'ancora', { ancora: ancora.item, mudanca: { hora: h, lembrete: true, antes: 0 } });
        else if (pags && min > 2) poe(2, 'baixar', { caiu, min, mudanca: { minimo: Math.ceil(min / 2), minimoEm: hoje } });
        else if (item.id !== DESENHO) poe(2, 'menor', { caiu });
      }
      if (hab && !pags && !item.depois && !item.horaTrab && !segueChecks(item) && (!item.hora || Math.abs(minutos(hab) - minutos(item.hora)) >= 60)) poe(3, 'hora', { hora: hab, mudanca: { hora: hab, lembrete: true, antes: 0 } });
      if (!item.menor && min === pags && l14.length >= 10 && r >= 0.9) poe(4, 'avancar', {});
    }
    const usados = new Set();
    return lista.filter((s) => !(fora[s.id] && num(hoje) - num(fora[s.id]) < 14)).sort((a, b) => a.ordem - b.ordem || a.taxa - b.taxa)
      .filter((s) => !usados.has(s.item.id) && usados.add(s.item.id)).slice(0, 3);
  }

  /** Dias muito pesados seguidos, ou um pensamento que pede gente por perto: o app mostra onde buscar ajuda. */
  function precisaDeApoio(e, hoje) {
    const l = [...e.diario.values()].filter((d) => d.data <= hoje && d.data > somar(hoje, -7));
    const texto7 = l.flatMap((d) => [d.pensamento, ...MOMENTOS.map((m) => ((d.momentos || {})[m] || {}).texto)]).filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const pesado = (d, min) => momentosDe(d).some(([, x]) => notaDe(x, 'tristeza') >= min);
    return l.some((d) => d.data === hoje && pesado(d, 9)) || l.filter((d) => pesado(d, 8)).length >= 2
      || /morrer|morte|me matar|suicid|me machucar|me cortar|nao quero (mais )?(viver|existir|acordar)|tirar (a )?minha vida|acabar com tudo|sumir|sem mim/.test(texto7);
  }

  /** O que fazer agora: o próximo com horário; depois o que passou da hora, o sem horário e, por fim, a tarefa atrasada. */
  function aSeguir(e, hoje, hora) {
    const l = doDia(e, hoje).filter((i) => i.id !== DESENHO && !feito(e, i, hoje) && !dispensado(e, i, hoje)).map((x) => [x, x.hora || horaHabitual(e, x.id, hoje) || '99']).sort((a, b) => a[1].localeCompare(b[1]));
    // No trabalho ou no caminho, só mostra o que tem hora para acontecer. O resto espera a pessoa ficar livre.
    if (ocupado(e, hoje, hora)) { const x = l.find(([, h]) => h !== '99' && h >= hora); return x ? { item: x[0], data: hoje } : null; }
    const i = (l.find(([, h]) => h !== '99' && h >= hora) || l[0] || [])[0];
    if (i) return { item: i, data: hoje };
    const t = e.itens.find((x) => atrasada(e, x, hoje));
    return t ? { item: t, data: atrasada(e, t, hoje) } : null;
  }

  /** Feitos e total do dia (metas + rotina + tarefas). */
  function progresso(e, data) {
    const itens = doDia(e, data).filter((i) => !naoConta(e, i, data)), metas = metasDoDia(e, data);
    return {
      feitos: itens.filter((i) => feito(e, i, data)).length + metas.filter((m) => m.feita).length,
      total: itens.length + metas.length,
    };
  }

  // ---------- a lista do dia: cada coisa aparece uma vez só ----------
  /** Junta os passos da manhã e da noite, as rotinas e as tarefas do dia. O passo que é a mesma coisa que uma rotina vira uma linha com ela.
   *  Cada linha: { tipo: 'passo' | 'item' | 'dentes' | 'registro' | 'compromisso', itens, passo, ok, conta, em: período, de: de onde ficou, perdida, passou, hora }.
   *  O desenho não entra: ele é a missão do dia e tem lugar próprio. */
  function linhasDoDia(e, data, hoje, hora) {
    const agora = data === hoje ? periodoDaHora(hora) : data < hoje ? 2 : 0, lista = [];
    const passos = [[manhaDoDia(e, data), 0], [noiteDoDia(e, data), 2]].flatMap(([x, per]) => (!x || x.fora ? [] : x.passos.filter((p) => p.ligado !== 'desenho').map((p) => ({ passo: p, per, qual: x.qual, livre: x.livre, itens: [] }))));
    const soltos = [];
    for (const i of doDia(e, data)) {
      if (i.id === DESENHO) continue;
      const iguais = i.categoria !== 'rotina' || coposDe(i) || paginasDe(i) ? [] : passos.filter((x) => !x.passo.ligado && citaRotina(x.passo.nome, i.nome) && (i.periodo ?? x.per) === x.per);
      const as = marcadaAs(e, i, data), livres = iguais.filter((x) => !x.passo.marca);
      // A rotina citada de manhã e de noite (banho) fica com o passo em que foi feita ou com o próximo que ainda dá tempo.
      const par = feito(e, i, data) ? (as && iguais.find((x) => x.passo.marca === as)) || iguais.find((x) => marcado(x.passo.marca) && !(as && eHora(x.passo.marca))) || iguais.filter((x) => !as || x.per <= periodoDaHora(as)).at(-1) || iguais[0]
        : livres.find((x) => x.per >= agora) || livres.at(-1);
      if (par) par.itens.push(i); else soltos.push(i);
    }
    // O passo junta duas rotinas e só uma foi feita: a feita ganha a linha dela, com a hora dela, e a outra segue por fazer.
    for (const x of passos) if (!marcado(x.passo.marca) && x.itens.some((i) => feito(e, i, data)) && !x.itens.every((i) => feito(e, i, data))) { soltos.push(...x.itens.filter((i) => feito(e, i, data))); x.itens = x.itens.filter((i) => !feito(e, i, data)); }
    for (const x of passos) {
      const p = x.passo, i = x.itens[0], ok = marcado(p.marca) || (!!i && x.itens.every((y) => feito(e, y, data))), nao = p.marca === '-' && !ok, atras = !ok && !nao && agora > x.per;
      const segue = atras && !!i && passaAdiante(i) && data === hoje, as = ok ? x.itens.map((y) => marcadaAs(e, y, data)).filter(eHora).sort().at(-1) || (eHora(p.marca) ? p.marca : '') : ''; // a hora corrigida na rotina vale mais que a do passo
      lista.push({ ...x, tipo: 'passo', ok, nao, em: ok ? (as ? periodoDaHora(as) : x.per) : segue ? agora : x.per, de: segue ? x.per : null, perdida: atras && !segue && !!i && !x.itens.every((y) => naoConta(e, y, data)), passou: atras && !i,
        conta: i ? x.itens.some((y) => !naoConta(e, y, data)) : !nao && (ok || !p.sePrecisar), hora: as || p.em });
    }
    for (const i of soltos) {
      const ok = feito(e, i, data), prev = !i.hora && !ok && data >= hoje && i.categoria === 'rotina' ? horaPrevista(e, i, data) : '';
      lista.push({ tipo: 'item', itens: [i], ok, ...noPeriodo(e, i, data, hoje, hora), prevista: prev, conta: !naoConta(e, i, data), hora: (ok && marcadaAs(e, i, data)) || i.hora || prev || ['00:00', '12:00', '18:00'][periodoPeloNome(i.nome)] || '' });
    }
    // O check dos dentes que nenhuma lista do dia pede.
    for (const [m, x] of Object.entries(dentesDoDia(e, data) || {})) if (x && x.extra) {
      const per = m === 'noite' ? 2 : 0, ok = !!x.marca, em = ok ? (eHora(x.marca) ? periodoDaHora(x.marca) : per) : per || Math.min(1, agora);
      lista.push({ tipo: 'dentes', momento: m, marca: x.marca, itens: [], ok, conta: true, em, de: !ok && em > per ? per : null, hora: eHora(x.marca) ? x.marca : per ? '22:55' : '' });
    }
    MOMENTOS.forEach((m, per) => {
      if (passos.some((x) => x.passo.ligado === 'registro' && x.per === per)) return;
      const r = ((e.diario.get(data) || {}).momentos || {})[m];
      lista.push({ tipo: 'registro', momento: m, itens: [], ok: !!r, conta: false, em: per, de: null, hora: (r && r.as) || ['11:58', '17:58', '23:58'][per] });
    });
    for (const x of compromissos(e, data)) lista.push({ tipo: 'compromisso', comp: x, itens: [], ok: false, conta: false, em: x.h ? periodoDaHora(x.h) : agora, de: null, hora: x.h || '00:00' });
    return lista.sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99') || ((a.itens[0] || {}).depois || {}).de === (b.itens[0] || {}).id && 1 || 0);
  }
  /** O placar do dia, o mesmo na tela Hoje, na semana e na Rotina. `parte` soma também o que ficou pela metade. */
  function placar(e, data, hoje, hora) {
    const l = linhasDoDia(e, data, hoje, hora).filter((x) => x.conta), metas = metasDoDia(e, data), d = e.itens.find((i) => i.id === DESENHO && ocorre(i, data));
    const feitos = l.filter((x) => x.ok).length + metas.filter((m) => m.feita).length + (d && feito(e, d, data) ? 1 : 0);
    return { feitos, total: l.length + metas.length + (d ? 1 : 0), parte: feitos + l.filter((x) => !x.ok && x.tipo === 'item').reduce((s, x) => s + parteFeita(e, x.itens[0], data), 0) };
  }

  // ---------- jogo: XP, níveis, sequência do desenho e punições ----------
  const DESENHO = 'i:desenhar'; // a missão principal, todos os dias
  const XP = { rotina: 10, tarefa: 15, tarde: 7, meta: 20, desenho: 30, passo: 5, passos: 6, completo: 20, manha: 3, bonus: 10 };
  const PERDA = { desenho: 20, item: 5, meta: 5, teto: 30 };
  const TITULOS = [[30, 'Mestre do traço'], [20, 'Assinatura própria'], [15, 'Portfólio'], [10, 'Arte-final'], [6, 'Traço firme'], [3, 'Esboço'], [1, 'Rabisco']];
  const inicioNivel = (n) => 100 * (n - 1) + 25 * n * (n - 1); // 0, 150, 350, 600, 900…
  const tituloNivel = (n) => TITULOS.find(([m]) => n >= m)[1];
  const areaDe = (r) => (r.id === DESENHO ? 'artistico' : r.area || 'vida');
  /** Cada dia seguido desenhando vale mais, até o sétimo. */
  const xpDesenho = (seguidos) => XP.desenho + XP.passo * Math.min(Math.max(seguidos, 1) - 1, XP.passos);

  /** O que o dia tira se terminar como está: [{ nome, v }]. O primeiro dia de um item nunca pune, e o que ficou pela metade tira só a parte que faltou. */
  function perdasDoDia(e, data) {
    const l = [];
    for (const i of doDia(e, data)) {
      // Rotina de um dia só é um extra que a pessoa se propôs: não fazer não pune.
      if (feito(e, i, data) || naoConta(e, i, data) || (i.repete.tipo !== 'nunca' && data <= i.inicio) || (i.categoria === 'rotina' && i.repete.tipo === 'nunca')) continue;
      const v = i.id === DESENHO ? PERDA.desenho : Math.round(PERDA.item * (1 - parteFeita(e, i, data)));
      if (v) l.push({ nome: i.nome, v });
    }
    for (const m of metasDoDia(e, data)) if (!m.feita && !m.levada) l.push({ nome: m.texto, v: PERDA.meta });
    return l;
  }
  const perdaDoDia = (e, data) => Math.min(perdasDoDia(e, data).reduce((s, x) => s + x.v, 0), PERDA.teto);

  /** Refaz a conta inteira pelos registros: marcar ou desmarcar um dia antigo corrige tudo sozinho. */
  function jogo(e, hoje) {
    const ganhos = new Map(), areas = { artistico: 0, profissional: 0, vida: 0 };
    const extrato = new Map(); let completos = 0, ganhou = 0, perdeu = 0;
    const somarGanho = (d, v, area, nome) => { ganhos.set(d, (ganhos.get(d) || 0) + v); if (area) areas[area] += v; else completos += v; if (!extrato.has(d)) extrato.set(d, []); extrato.get(d).push({ nome, v }); };
    const desenhados = new Set();
    for (const r of e.marcas) {
      const i = e.porId.get(r.item);
      if (!i) continue;
      const tarefa = i.categoria === 'tarefa', d = (tarefa && r.em) || r.data || i.inicio;
      if (!d || d > hoje) continue;
      if (i.id === DESENHO) desenhados.add(d);
      else somarGanho(d, tarefa ? (r.data && d > r.data ? XP.tarde : XP.tarefa) : XP.rotina + (temBonus(i, d) ? XP.bonus : 0), areaDe(i), i.nome);
    }
    // Água e leitura pela metade valem a parte que foi feita.
    for (const r of e.partes.values()) {
      const i = e.porId.get(r.item), v = i && r.data && r.data <= hoje ? Math.round(XP.rotina * parteFeita(e, i, r.data)) : 0;
      if (v) somarGanho(r.data, v, areaDe(i), `${i.nome}, em parte`);
    }
    const metas = new Map();
    for (const m of e.metasFeitas) {
      if (m.data > hoje || (metas.get(m.data) || 0) >= 3) continue;
      metas.set(m.data, (metas.get(m.data) || 0) + 1); somarGanho(m.data, XP.meta, areaDe(m), m.texto);
    }
    // Passos da manhã de trabalho só dão XP, nunca tiram.
    for (const [d, r] of e.diario) {
      const n = Math.min(24, Object.values(r.passos || {}).filter((v) => v && v !== '-').length);
      if (n && d <= hoje) somarGanho(d, n * XP.manha, 'vida', `${n} ${n === 1 ? 'passo' : 'passos'} da manhã e da noite`);
    }
    const datas = [hoje, ...ganhos.keys(), ...desenhados, ...e.metas.map((m) => m.data), ...e.itens.map((i) => (i.repete.tipo === 'nunca' ? i.data : i.inicio))].filter(Boolean);
    const desenho = e.itens.find((i) => i.id === DESENHO);
    let xp = 0, nivel = 1, seguidos = 0, recorde = 0;
    const dias = [];
    for (let n = num(datas.reduce((a, b) => (a < b ? a : b))), fim = num(hoje); n <= fim; n++) {
      const d = texto(n);
      if (desenhados.has(d)) { seguidos++; recorde = Math.max(recorde, seguidos); somarGanho(d, xpDesenho(seguidos), 'artistico', desenho ? desenho.nome : 'Desenhar'); }
      else if (d < hoje && desenho && ocorre(desenho, d)) seguidos = 0;
      const p = progresso(e, d);
      if (p.total && p.feitos === p.total) somarGanho(d, XP.completo, '', 'Dia completo');
      const ganho = ganhos.get(d) || 0;
      xp += ganho;
      while (xp >= inicioNivel(nivel + 1)) nivel++;
      // A punição tira XP, mas nunca um nível já conquistado.
      const cheia = d < hoje ? perdaDoDia(e, d) : 0, perda = Math.min(cheia, xp - inicioNivel(nivel));
      xp -= perda; ganhou += ganho; perdeu += perda;
      dias.push({ data: d, ganho, perda, poupado: cheia - perda, ganhos: extrato.get(d) || [] });
    }
    return { xp, nivel, titulo: tituloNivel(nivel), noNivel: xp - inicioNivel(nivel), custo: inicioNivel(nivel + 1) - inicioNivel(nivel),
      seguidos, recorde, areas, completos, ganhou, perdeu, dias };
  }

  // ---------- personagem: reage a toda rotina, tarefa e meta ----------
  /** O tema de cada rotina sai do nome (a ordem decide os empates). `cuida` é a escolha da pessoa e vale mais. */
  const TEMAS = [
    ['dentes', /\b(dentes?|fio dental)\b/],
    ['higiene', /\b(banho|ducha|higiene|escovar|skin ?care|pele|rosto|cabelos?|barba|unhas?|desodorante)\b/],
    ['agua', /\b(agua|hidrat\w*)\b/],
    ['estudo', /\b(ler|leitura|livros?|estud\w*|cursos?|aulas?|ingles|espanhol|idiomas?|revisar)\b/],
    ['desenho', /\b(desenh\w*|ilustra\w*|pint(ar|ura)|esbocos?|rabiscar|sketch\w*)\b/],
    ['casa', /\b(arrumar|limpar|limpeza|faxina|lavar|louca|roupas?|varrer|aspirar|organizar|lixo|casa|quarto|cozinha|plantas?)\b/],
    ['movimento', /\b(along\w*|trein\w*|academia|caminh\w*|corr(er|ida)|exercicios?|exercitar|calistenia|malhar|yoga|ioga|pilates|bike|bicicleta|pedalar|danca\w*|natacao|nadar|musculacao|futebol|esportes?|passear)\b/],
    ['comida', /\b(comer|comida|almoc\w*|jant\w*|cafe da manha|tomar cafe|refeic\w*|frutas?|salada|lanch\w*|marmita|cozinhar|aliment\w*)\b/],
    ['sono', /\b(dormir|sono|deitar|acordar|despertar|levantar|cama)\b/],
  ];
  const tema = (item) => {
    if (item.id === DESENHO) return 'desenho';
    if (item.cuida) return item.cuida;
    const nome = String(item.nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return (TEMAS.find(([, r]) => r.test(nome)) || ['outros'])[0];
  };
  /** De -3 a 3, um dia de cada vez. Cada falta desce um, mesmo vindo de uma fase boa; cada dia feito sobe um, ou dois se ele estava mal.
   *  Hoje só conta depois de feito, e o primeiro dia não conta contra. `faltas` = quantas seguidas até agora. */
  function cuidado(inicio, cai, fez, hoje) {
    let nivel = 0, faltas = 0;
    for (let d = inicio > somar(hoje, -30) ? inicio : somar(hoje, -30); d <= hoje; d = somar(d, 1)) {
      if (!cai(d)) continue;
      const p = +fez(d);
      if (p >= 1) { nivel = nivel < 0 ? Math.min(0, nivel + 2) : Math.min(3, nivel + 1); faltas = 0; }
      else if (p >= 0.5) { if (nivel < 0) nivel++; faltas = 0; } // mais da metade: segura, e melhora quem estava mal
      else if (p > 0) { if (d !== hoje && d !== inicio) nivel = nivel > 0 ? 0 : Math.min(nivel, -1); faltas = 0; } // pouco ainda é melhor que nada: não afunda
      else if (d !== hoje && d !== inicio) { nivel = Math.max(-3, Math.min(0, nivel) - 1); faltas++; }
    }
    return { nivel, faltas };
  }
  const LISTAS = ['manhaTrab', 'manhaSab', 'noiteTrab', 'noiteDom'];
  const cita = { banho: /\b(banho|ducha)\b/, dentes: /\b(dentes?|fio dental)\b/ };
  const fala = (x, q) => (!x.cuida || ['higiene', 'dentes'].includes(x.cuida)) && cita[q].test(String(x.nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
  const marcado = (v) => !!v && v !== '-';
  /** Este passo fazia parte do dia? */
  function passoVale(e, q, p, d) {
    return q.startsWith('manha') ? listaManha(e, d) === q && temManha(e, d, p.desde) && emCasa(e, somar(d, -1)) !== 'fora' : listaNoite(e, d) === q && temNoite(e, d, p.desde) && emCasa(e, d) !== 'fora';
  }
  const passosLigados = (e, q) => (e.ajustes[q] || { passos: [] }).passos.filter((p) => p.ligado);
  /** Os dois checks dos dentes no dia: { manha, noite }, cada um com `marca`. Vale o passo da lista; sem ele, uma rotina daquele período;
   *  sem nenhum dos dois, `extra` pede um check só para isso. null = ninguém escova pelo app, ou a pessoa dormiu fora. */
  function dentesDoDia(e, data) {
    const itens = e.itens.filter((i) => i.categoria === 'rotina' && fala(i, 'dentes')), tem = LISTAS.some((q) => passosLigados(e, q).some((p) => fala(p, 'dentes')));
    if (!tem && !itens.length) return null;
    const um = (per) => {
      if (emCasa(e, per === 'noite' ? data : somar(data, -1)) === 'fora') return null;
      const q = (per === 'manha' ? listaManha : listaNoite)(e, data), p = q && passosLigados(e, q).find((x) => fala(x, 'dentes') && passoVale(e, q, x, data));
      if (p) return { passo: p.id, marca: marcaDe(e, p, data, per === 'manha') };
      const i = itens.find((x) => ocorre(x, data) && (horaBase(e, x, data) ? horaBase(e, x, data) < '12:00' : x.periodo !== 2) === (per === 'manha'));
      if (i) { const as = marcadaAs(e, i, data); return { item: i.id, marca: feito(e, i, data) && (!as || (as < '14:00') === (per === 'manha')) ? as || 'ok' : '' }; }
      return { extra: 'dentes:' + per, marca: passosDo(e, data)['dentes:' + per] || '' };
    };
    return { manha: um('manha'), noite: um('noite') };
  }
  /** Tudo o que o personagem acompanha na rotina. O banho conta uma vez por dia, de manhã ou à noite; os dentes, só com os dois checks. */
  function cuidadosDaRotina(e, hoje) {
    const l = [], juntos = (x) => fala(x, 'banho') || fala(x, 'dentes'), poe = (nome, t, inicio, cai, fez) => l.push({ nome, tema: t, ...cuidado(inicio, cai, fez, hoje) });
    const rotinas = e.itens.filter((i) => i.categoria === 'rotina'), passos = LISTAS.flatMap((q) => passosLigados(e, q).map((p) => ({ q, p })));
    for (const i of rotinas) if (!juntos(i)) poe(i.nome, tema(i), i.inicio, (d) => ocorre(i, d) && !naoConta(e, i, d), (d) => parteFeita(e, i, d));
    // O passo que é a mesma coisa que uma rotina conta por ela, senão a falta pesaria em dobro, até nos dias opcionais.
    const eRotina = (q, p) => rotinas.some((i) => i.repete.tipo !== 'nunca' && !coposDe(i) && !paginasDe(i) && (i.periodo ?? (q.startsWith('manha') ? 0 : 2)) === (q.startsWith('manha') ? 0 : 2) && citaRotina(p.nome, i.nome));
    for (const { q, p } of passos) if (!juntos(p) && !p.sePrecisar && !eRotina(q, p) && !passoLigado(e, p, hoje, q.startsWith('manha'))) poe(p.nome, tema(p), p.desde, (d) => passoVale(e, q, p, d), (d) => marcado(marcaDe(e, p, d, q.startsWith('manha'))));
    const cedo = (datas) => datas.filter(Boolean).sort()[0] || hoje;
    const bi = rotinas.filter((i) => fala(i, 'banho')), bp = passos.filter(({ p }) => fala(p, 'banho'));
    if (bi.length || bp.length) poe((bi[0] || bp[0].p).nome, 'higiene', cedo([...bi.map((i) => i.inicio), ...bp.map(({ p }) => p.desde)]),
      (d) => bi.some((i) => ocorre(i, d) && !dispensado(e, i, d)) || bp.some(({ q, p }) => !p.sePrecisar && passoVale(e, q, p, d)),
      (d) => bi.some((i) => feito(e, i, d)) || bp.some(({ q, p }) => passoVale(e, q, p, d) && marcado(marcaDe(e, p, d, q.startsWith('manha')))));
    const di = rotinas.filter((i) => fala(i, 'dentes')), dp = passos.filter(({ p }) => fala(p, 'dentes')), pede = (d) => Object.values(dentesDoDia(e, d)).filter(Boolean);
    if (di.length || dp.length) poe('Escovar os dentes de manhã e à noite', 'dentes', cedo([...di.map((i) => i.inicio), ...dp.map(({ p }) => p.desde)]), (d) => pede(d).length > 0, (d) => pede(d).every((x) => marcado(x.marca)));
    return l;
  }
  /** O que mais faltou nos sete dias até ontem, com os números para melhorar: { item, nome, tema, dias, soma, feitos, falta, media, hora, periodo, bem }. */
  function atencao(e, hoje) {
    const dias = [7, 6, 5, 4, 3, 2, 1].map((k) => somar(hoje, -k)), l = [];
    for (const i of e.itens) {
      if (i.categoria !== 'rotina' || i.repete.tipo === 'nunca' || i.opcional === true || i.emEspera || fala(i, 'dentes')) continue;
      const d = dias.filter((x) => x > i.inicio && ocorre(i, x) && !naoConta(e, i, x)); if (d.length < 2) continue;
      const partes = d.map((x) => parteFeita(e, i, x)), soma = partes.reduce((a, x) => a + x, 0), meta = coposDe(i), pag = paginasDe(i), horas = d.map((x) => feito(e, i, x) && marcadaAs(e, i, x)).filter(eHora).map(minutos);
      const x = { item: i, nome: i.nome, tema: tema(i), dias: d.length, soma, feitos: partes.filter((p) => p === 1).length, falta: d.length - soma, taxa: soma / d.length, hora: horas.length > 1 ? emHora(mediana(horas)) : '' };
      if (meta) {
        const c = d.map((y) => coposDoDia(e, i, y)), por = [0, 0, 0]; c.flat().filter(eHora).forEach((h) => por[periodoDaHora(h)]++);
        Object.assign(x, { meta, media: c.reduce((a, y) => a + y.length, 0) / d.length, periodo: por.some(Boolean) ? por.indexOf(Math.min(...por)) : null });
      } else if (pag) Object.assign(x, { paginas: minimoDe(i), media: d.reduce((a, y) => a + paginasDoDia(e, i, y), 0) / d.length });
      l.push(x);
    }
    const de = e.itens.length ? dias.map((x) => Object.values(dentesDoDia(e, x) || {}).filter(Boolean)).filter((x) => x.length) : [], n = de.flat(), ok = n.filter((x) => marcado(x.marca)).length;
    if (ok && n.length > 2) l.push({ item: null, nome: 'Escovar os dentes', tema: 'dentes', dias: n.length, soma: ok, feitos: ok, falta: (n.length - ok) / 2, taxa: ok / n.length, hora: '', vezes: true });
    return { melhorar: l.filter((x) => x.falta >= 1).sort((a, b) => b.falta - a.falta || a.taxa - b.taxa).slice(0, 3), bem: l.filter((x) => x.taxa >= 0.8).sort((a, b) => b.taxa - a.taxa).slice(0, 3) };
  }
  const ANIMAR = 50; // XP num dia só que já tira o personagem da tristeza
  /** { humor, cuidados: { tema: { estado, nivel de -3 a 3, itens: nomes que explicam o estado, faltas } } }. Uma rotina parada já aparece, mesmo com outras do tema em dia. */
  function personagem(e, hoje, j = jogo(e, hoje)) {
    const perdas = [1, 2, 3].reduce((s, k) => s + perdaDoDia(e, somar(hoje, -k)), 0);
    const ganhoHoje = j.dias.at(-1).ganho, ganhos = j.dias.slice(-3).reduce((s, d) => s + d.ganho, 0);
    const cuidados = {}, por = (ruim, bem, n, faltas = 0) => (ruim.length ? { estado: 'ruim', nivel: Math.max(-3, -n), itens: ruim, faltas } : bem.length ? { estado: 'bem', nivel: Math.min(3, n), itens: bem, faltas: 0 } : { estado: '', nivel: 0, itens: [], faltas: 0 });
    const rotinas = cuidadosDaRotina(e, hoje);
    for (const t of [...TEMAS.map(([t]) => t), 'outros']) {
      const l = rotinas.filter((r) => r.tema === t).sort((a, b) => a.nivel - b.nivel), ruim = l.filter((r) => r.nivel < 0), bem = l.filter((r) => r.nivel > 0), nomes = (x) => [...new Set(x.map((r) => r.nome))];
      cuidados[t] = por(nomes(ruim), nomes(bem), ruim.length ? -ruim[0].nivel : (bem.at(-1) || {}).nivel, Math.max(0, ...ruim.map((r) => r.faltas)));
    }
    const tarefas = e.itens.filter((i) => i.categoria === 'tarefa');
    const tarde = tarefas.map((i) => [i, atrasada(e, i, hoje)]).filter(([, d]) => d), prontas = tarefas.filter((i) => e.marcas.some((m) => m.item === i.id && (m.em || m.data) === hoje));
    cuidados.tarefas = por(tarde.map(([i]) => i.nome), prontas.map((i) => i.nome), tarde.length ? Math.max(tarde.length, ...tarde.map(([, d]) => num(hoje) - num(d))) : prontas.length);
    // As metas andam pelos dias da última semana que tiveram alguma. A meta levada para outro dia não conta como parada.
    const parada = (m) => !m.feita && !m.levada, m7 = cuidado(somar(hoje, -8), (d) => metasDoDia(e, d).length > 0, (d) => !metasDoDia(e, d).some(parada), hoje), deHoje = metasDoDia(e, hoje), presas = [];
    for (let k = 1; k <= 7 && presas.length < m7.faltas; k++) { const l = metasDoDia(e, somar(hoje, -k)).filter(parada); if (l.length) presas.push(l); }
    cuidados.metas = por(m7.nivel < 0 ? presas.flat().map((m) => m.texto) : [], m7.nivel > 0 ? deHoje.filter((m) => m.feita).map((m) => m.texto).concat(deHoje.length ? [] : ['Metas dos últimos dias']) : [], Math.abs(m7.nivel), m7.faltas);
    return { humor: perdas >= 45 && ganhoHoje < ANIMAR ? 'triste' : perdas <= 15 && ganhos >= 150 ? 'feliz' : perdas >= 15 && ganhoHoje < ANIMAR ? 'abatido' : perdas < 15 && ganhos >= ANIMAR ? 'animado' : 'normal', cuidados };
  }

  const emTexto = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''));
  const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

  // Avisos curtos: um convite, sem cobrança. A frase muda a cada dia.
  const FRASES = { rotina: ['Bora?', 'Começar já conta.', 'Um passo de cada vez.', 'Você consegue.'], tarefa: ['Bora resolver?', 'Uma coisa a menos hoje.', 'Um passo já ajuda.'],
    comida: ['Pausa para comer.', 'Hora de se cuidar.', 'Coma com calma.'], agua: ['Mais uma garrafa?', 'Seu corpo agradece.', 'Goles pequenos também contam.', 'Pausa para beber água.'] };
  const frase = (q, n) => FRASES[q][n % FRASES[q].length];
  /** Lembretes com de < momento <= ate, em ordem. Item já feito não lembra. */
  function lembretes(e, de, ate) {
    const lista = [];
    const por = (t, l) => { if (t > de && t <= ate) lista.push({ t, ...l }); };
    // +1 dia: um aviso "1 h antes" de algo à meia-noite toca na véspera. -1: quem dorme depois da meia-noite.
    for (let n = Math.floor(de / 1440) - 1; n <= Math.floor(ate / 1440) + 1; n++) {
      const data = texto(n);
      for (const x of e.itens) {
        const i = noDia(e, x, data);
        if (!i.lembrete || !ocorre(i, data) || feito(e, i, data) || dispensado(e, i, data)) continue;
        const copos = coposDe(i), bebidos = copos && coposDoDia(e, i, data).length;
        if (copos) {
          horasDaAgua(e, i, data).forEach((t, k) => por(n * 1440 + t, { id: i.id + ':' + data + ':' + t, titulo: 'Água: garrafa ' + (bebidos + 1) + ' de ' + copos,
            corpo: !bebidos && !k ? 'Comece pela primeira garrafa.' : copos - bebidos === 1 ? 'Só falta este!' : bebidos * 2 === copos && !k ? 'Metade já foi!' : frase('agua', n + bebidos + k) }));
          continue;
        }
        if (!i.hora) continue;
        const antes = i.antes || 0;
        const seguidos = i.id === DESENHO ? sequencia(e, i, data) : 0;
        por(momento(data, i.hora) - antes, {
          id: i.id + ':' + data,
          titulo: i.id === DESENHO ? 'Hora de desenhar' : i.nome,
          corpo: i.id === DESENHO ? (seguidos ? plural(seguidos, 'dia já foi', 'dias seguidos') + '. Mais um hoje?' : 'Cinco minutos já contam.')
            : antes ? 'Começa às ' + i.hora + '.' : i.menor ? 'Por enquanto: ' + i.menor.texto + '.' : paginasDe(i) ? minimoDe(i) + ' páginas já contam.' : ehRefeicao(i) ? (aposCheck(e, x, data) === i.hora ? 'Já faz ' + emTexto(i.depois.min) + '. ' : '') + frase('comida', n) : frase(i.categoria, n),
        });
      }
      const { manha, almoco, noite } = e.ajustes, falta = (m) => !((e.diario.get(data) || {}).momentos || {})[m];
      const abertos = doDia(e, data).filter((i) => !feito(e, i, data) && !naoConta(e, i, data)).length;
      const metas = metasDoDia(e, data), exp = expediente(e, data);
      const saia = exp && exp.sair ? 'aia até ' + exp.sair + (exp.rota.nome ? ' (' + exp.rota.nome + ')' : '') + '.' : '';
      const dica = !temTrabalho(e) ? '' : !exp ? 'Hoje é ' + (feriado(e, data) && !feriado(e, data).facultativo ? 'feriado (' + feriado(e, data).nome + ')' : 'folga') + '.'
        : exp.chuvaIda >= CHUVA ? 'Chuva na ida' + (saia ? ': s' + saia : '.') : exp.chuvaVolta >= CHUVA ? 'Leve guarda-chuva' + (saia ? ' e s' + saia : '.') : saia && 'S' + saia;
      if (exp && exp.sair && (e.ajustes.saida || { ligado: true }).ligado && !(e.diario.get(data) || {}).saiu) {
        const mais = adianto(e, data);
        por(momento(data, exp.sair) - 30 - mais, { id: 'sair1:' + data, titulo: 'Saída em ' + (30 + mais) + ' min', corpo: 'Vá terminando e separe suas coisas.' });
        por(momento(data, exp.sair) - 10 - mais, { id: 'sair2:' + data, titulo: 'Hora de ir', corpo: 'S' + saia });
      }
      const seq = manhaDoDia(e, data);
      if (seq && !seq.fora && !seq.feitos) {
        const prox = seq.passos[tema(seq.passos[0]) === 'sono' ? 1 : 0];
        por(momento(data, seq.acorda), { id: 'acordar:' + data, titulo: 'Bom dia! Hora de levantar', corpo: (seq.comp && seq.comp.sair === seq.comp.h ? 'Compromisso às ' + seq.comp.h + '. ' : '') + (prox ? 'Comece por: ' + prox.nome + '.' : 'Um passo de cada vez.') });
      }
      // A hora de deitar vale nas noites de trabalho e também na véspera de um dia de trabalho com manhã montada.
      const nt = temNoite(e, data) ? e.ajustes[listaNoite(e, data)] : e.ajustes.noiteTrab, cedo = nt && trabalha(e, somar(data, 1)) && temManha(e, somar(data, 1));
      if (nt && data >= nt.desde && (temNoite(e, data) || cedo) && emCasa(e, data) !== 'fora') {
        por(momento(data, nt.dorme) + (minutos(nt.dorme) < 720 ? 1440 : 0) - 15, { id: 'deitar:' + data, titulo: 'Hora de descansar', corpo: 'Luz apagada às ' + nt.dorme + '. Amanhã continua.' });
      }
      if (manha && manha.ligado) {
        por(momento(data, horaManha(e, data)), {
          id: 'manha:' + data,
          titulo: metas.length ? 'Bom dia! Seu dia está pronto' : 'Bom dia! Qual é a meta de hoje?',
          corpo: [dica, resumoAgenda(e, data).trim(), falta('manha') ? 'Como você acordou?' : 'Um passo de cada vez.'].filter(Boolean).slice(0, 2).join(' '),
        });
      }
      if (almoco && almoco.ligado && falta('tarde')) {
        por(momento(data, almoco.hora), { id: 'almoco:' + data, titulo: 'Pausa de um minuto', corpo: 'Como você está agora?' });
      }
      if (noite && noite.ligado) {
        const faltam = metas.filter((m) => !m.feita).length;
        if (!(faltam + abertos) && falta('noite')) por(momento(data, horaNoite(e, data)), { id: 'noite:' + data, titulo: 'Como foi o dia?', corpo: 'Tudo feito hoje! Conte se você está em casa.' });
        if (faltam + abertos) {
          const desenho = doDia(e, data).find((i) => i.id === DESENHO), semDesenho = desenho && !feito(e, desenho, data);
          const seguidos = semDesenho ? sequencia(e, desenho, data) : 0;
          por(momento(data, horaNoite(e, data)), {
            id: 'noite:' + data,
            titulo: semDesenho ? 'Ainda dá para desenhar' : 'Como foi o dia?',
            corpo: semDesenho ? (seguidos ? 'Cinco minutos mantêm ' + (seguidos === 1 ? 'sua sequência.' : 'seus ' + seguidos + ' dias.') : 'Cinco minutos já contam.') + (falta('noite') ? ' Depois, conte como foi o dia.' : '')
              : falta('noite') ? 'Conte rapidinho e diga se está em casa.' : 'Ainda dá tempo de uma coisa pequena.',
          });
        }
      }
    }
    return lista.sort((a, b) => a.t - b.t);
  }

  /** Momento do próximo lembrete; sem nenhum em 7 dias, volta a olhar daqui a 7 dias. */
  function proximoLembrete(e, agora) {
    const l = lembretes(e, agora, agora + 7 * 1440)[0];
    return l ? l.t : agora + 7 * 1440;
  }

  return { num, texto, somar, diaSemana, ultimoDia, momento, idFeito, ocorre, montar, feito, proximaOcorrencia,
    atrasada, sequencia, parteFeita, linhasDoDia, placar, perdasDoDia, atencao, doDia, metasDoDia, temTrabalho, trabalha, sairAs, linkAgenda, linksAgenda, MAX_AGENDAS, nomeAgenda, lerAgenda, compromissos, interpretar, chaveDe, feriado, lerFeriados, CHUVA, usaClima, urlClima, lerClima, rotaDoDia, expediente, ocupado, saidas, adianto, horaManha, horaNoite, horaNaLista, horaDe, horaBase, horaPlano, horaAprendida, horaCostume, origemDaHora, marcadaAs, segueChecks, emCasa, precisaCasa, dispensado, naoConta, opcionalEm, emParte, temBonus, ehExercicio, nomePadrao, mesmaCoisa, horaPrevista, origemDe, ehRefeicao, coposDe, coposDoDia, horasDaAgua, paginasDe, minimoDe, paginasDoDia, COPO, noPeriodo, periodoDaHora, periodoPeloNome, refeicoes, contaManha, tolerancia, manhaDoDia, contaNoite, noiteDoDia, passoLigado, citaRotina, sono, temposReais, horaHabitual, chance, previsao, relatorio, procrastinacao, MOMENTOS, MEDIDAS, notaDe, notasTexto, sugestoes, precisaDeApoio, aSeguir, progresso, DESENHO, XP, PERDA, xpDesenho, perdaDoDia, jogo, ANIMAR, personagem, dentesDoDia, tema, TEMAS, lembretes, proximoLembrete };
})();
