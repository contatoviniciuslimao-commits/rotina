const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const LETRAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ICONE = {
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', mais: '<path d="M12 5v14M5 12h14"/>', voz: '<path d="M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>', fechar: '<path d="M6 6l12 12M18 6L6 18"/>', sobe: '<path d="M6 15l6-6 6 6"/>', desce: '<path d="M6 9l6 6 6-6"/>', lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', antes: '<path d="M15 5l-7 7 7 7"/>', depois: '<path d="M9 5l7 7-7 7"/>',
  hoje: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', rotina: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  tarefas: '<path d="M4 6l1.5 1.5L8 5M4 13l1.5 1.5L8 12M4 20l1.5 1.5L8 19M12 6.500h8M12 13.500h8M12 20.500h8"/>', nivel: '<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z"/>', ajustes: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.500"/><circle cx="8" cy="16" r="2.500"/>',
};
Object.assign(ICONE, {
  higiene: '<path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM7 12V6.500a2 2 0 0 1 4 0M7.500 19l-1 2M16.500 19l1 2"/>', dentes: '<path d="M12 6.500C10.500 5 8.500 4.500 7 5.200 4.500 6.300 5 9.500 6 12c.8 2 .8 7 2.500 7 1.500 0 1.300-4.500 3.500-4.500s2 4.500 3.500 4.500c1.700 0 1.700-5 2.500-7 1-2.500 1.500-5.700-1-6.800-1.500-.7-3.500-.2-5 1.300z"/>',
  sono: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', comida: '<path d="M8 4v16M5 4v4a3 3 0 0 0 6 0V4M16 20V4c2.500 1 3.500 4 3.500 8H16"/>', cafe: '<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v3M12.500 3v3M4 21h13"/>',
  agua: '<path d="M12 3.500c3.600 4.200 6 7.300 6 10.500a6 6 0 0 1-12 0c0-3.200 2.400-6.300 6-10.500z"/>', movimento: '<path d="M6.500 7v10M17.500 7v10M3.500 9.500v5M20.500 9.500v5M6.500 12h11"/>', casa: '<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5"/>', cama: '<path d="M3 19V6M3 16h18M21 19v-6a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="1.500"/>',
  estudo: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>', desenho: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500L17.500 10"/>', outros: '<circle cx="12" cy="12" r="8"/><path d="M8.500 12.200l2.500 2.500 4.500-5"/>', sair: '<path d="M5 8h14v11H5zM9 8V6a3 3 0 0 1 6 0v2"/>',
  metas: '<path d="M6 21V4M6 5h11l-2 3.500 2 3.500H6"/>', lembrete: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 21h4"/>', registro: '<path d="M5 5h14v11h-8l-4 4v-4H5zM9 9.500h6M9 12.500h4"/>', ideia: '<path d="M9 17.500h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1.200-.8 3H9.300c0-1.800-.2-2.500-.8-3z"/>',
  exportar: '<path d="M12 15V4M8 7.500L12 3.500l4 4M7 11H5v9.500h14V11h-2"/>',
  sol: '<circle cx="12" cy="12" r="3.500"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>', tarde: '<path d="M3 18h18M6 14a6 6 0 0 1 12 0M12 3v2.500M4.500 7.500L6 9M19.500 7.500L18 9M8 21h8"/>', relogio: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',
});
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]}</svg>`;
const dois = (n) => String(n).padStart(2, '0');
const chaveHoje = (d = new Date()) => d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate());
const dataCurta = (d) => +d.slice(8) + ' de ' + MESES[+d.slice(5, 7) - 1].slice(0, 3);
function quando(d) {
  const k = Regras.num(d) - Regras.num(hoje);
  return k === 0 ? 'hoje' : k === 1 ? 'amanhã' : k === -1 ? 'ontem' : k > 1 && k < 7 ? DIAS[Regras.diaSemana(d)] : dataCurta(d);
}

// ---------- dados: ficam no aparelho e vão para o servidor quando há internet ----------
const CHAVE = 'rotina:v1';
const VAZIO = { registros: {}, pendentes: [], desde: 0, link: '', chave: '', vapid: '', enviada: '' };
let dados = { ...VAZIO };
try { dados = { ...VAZIO, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch { /* primeiro uso */ }
let estado, hoje = chaveHoje(), dia = hoje, aba = 'hoje', busca = '';
let situacao = '', sincronizando = false, relogioSinc = 0;

function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch { avisar('Sem espaço para salvar neste aparelho.'); }
  estado = Regras.montar(Object.values(dados.registros));
  porClima();
}
// Previsão de chuva, só da cidade. Fica no aparelho e vale por 12 horas sem internet.
const CHAVE_CLIMA = 'rotina:clima';
let clima = null, buscandoClima = false;
try { clima = JSON.parse(localStorage.getItem(CHAVE_CLIMA)); } catch { /* ainda sem previsão */ }
function porClima() {
  const l = Regras.usaClima(estado);
  estado.clima = l && clima?.url === Regras.urlClima(l) && Date.now() - clima.em < 12 * 3600000 ? clima.horas : null;
  estado.agenda = agenda && agenda.quais === quaisAgendas() ? agenda.eventos : [];
}
// Compromissos do iCloud: quem lê é o servidor. Aqui fica a última cópia, para abrir sem internet.
const CHAVE_AGENDA = 'rotina:agenda';
const linksDaAgenda = () => Regras.linksAgenda(estado.ajustes.agenda?.links || []), quaisAgendas = () => linksDaAgenda().join('|');
let agenda = null, buscandoAgenda = false;
try { agenda = JSON.parse(localStorage.getItem(CHAVE_AGENDA)); } catch { /* ainda sem agenda */ }
async function atualizarAgenda(agora) {
  const quais = quaisAgendas();
  if (!quais) { if (agenda) { agenda = null; localStorage.removeItem(CHAVE_AGENDA); } return; }
  const minha = agenda?.quais === quais ? agenda : null, falhou = minha && (minha.erro || minha.cals.some((c) => c.erro));
  if (!API || !dados.chave || buscandoAgenda || dados.pendentes.includes('ajustes') || (!agora && minha && Date.now() - minha.vista < (falhou ? 5 : 15) * 60000)) return;
  buscandoAgenda = true; if (aba === 'ajustes') desenhar(true);
  try {
    const r = await chamar('agenda', { agora: !!agora });
    agenda = { quais, vista: Date.now(), em: r.em, erro: '', cals: r.cals, eventos: r.eventos };
  } catch (e) { agenda = { quais, vista: Date.now(), em: minha?.em || 0, erro: e.message, cals: minha?.cals || [], eventos: minha?.eventos || [] }; }
  buscandoAgenda = false;
  try { localStorage.setItem(CHAVE_AGENDA, JSON.stringify(agenda)); } catch { /* sem espaço: vale só agora */ }
  porClima(); desenhar(true);
}
async function atualizarClima() {
  const l = Regras.usaClima(estado), url = l && Regras.urlClima(l);
  if (!l || buscandoClima || (clima?.url === url && Date.now() - clima.em < 30 * 60000)) return;
  buscandoClima = true;
  try {
    const r = await fetch(url, { referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error(r.status);
    clima = { url, em: Date.now(), horas: Regras.lerClima(await r.json()) };
    try { localStorage.setItem(CHAVE_CLIMA, JSON.stringify(clima)); } catch { /* sem espaço: vale só agora */ }
    porClima(); desenhar(true);
  } catch { /* sem internet: segue com o caminho preferido */ } finally { buscandoClima = false; }
}
/** Acha a cidade e guarda só o ponto arredondado (cerca de 10 km). */
async function acharCidade(nome) {
  const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name=' + encodeURIComponent(nome), { referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error(r.status);
  const c = (await r.json()).results?.[0];
  return c ? { cidade: nome, achada: [c.name, c.admin1, c.country].filter((x, k, l) => x && l.indexOf(x) === k).join(', '), lat: +c.latitude.toFixed(1), lon: +c.longitude.toFixed(1), pais: c.country_code || '', uf: (c.country_code === 'BR' && UF[c.admin1]) || '' } : null;
}
const UF = { Acre: 'AC', Alagoas: 'AL', Amapá: 'AP', Amazonas: 'AM', Bahia: 'BA', Ceará: 'CE', 'Distrito Federal': 'DF', 'Espírito Santo': 'ES', Goiás: 'GO', Maranhão: 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS', 'Minas Gerais': 'MG', Pará: 'PA', Paraíba: 'PB', Paraná: 'PR', Pernambuco: 'PE', Piauí: 'PI', 'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN', 'Rio Grande do Sul': 'RS', Rondônia: 'RO', Roraima: 'RR', 'Santa Catarina': 'SC', 'São Paulo': 'SP', Sergipe: 'SE', Tocantins: 'TO' };
let feriadosEm = 0;
/** Feriados deste ano e do próximo. Ficam nos ajustes, então o servidor também sabe. */
async function atualizarFeriados() {
  if (!Regras.temTrabalho(estado) || folha.open || document.activeElement?.matches('main input') || Date.now() - feriadosEm < 10 * 60000) return;
  const l = estado.ajustes.trabalho.lugar, pais = l?.pais || 'BR', regiao = l?.uf ? pais + '-' + l.uf : '', ano = +hoje.slice(0, 4), de = [pais, regiao, ano].join();
  if (estado.ajustes.feriados?.de === de) return;
  feriadosEm = Date.now();
  try {
    const listas = await Promise.all([ano, ano + 1].map(async (a) => {
      const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${a}/${pais}`, { referrerPolicy: 'no-referrer' });
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }));
    // Os de anos anteriores continuam, para o relatório não mudar o passado.
    const velhos = Object.fromEntries(Object.entries(estado.ajustes.feriados?.dias || {}).filter(([d]) => +d.slice(0, 4) === ano - 1));
    if (folha.open || document.activeElement?.matches('main input')) { feriadosEm = 0; return; } // a pessoa começou a escrever: fica para daqui a pouco
    gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', feriados: { de, dias: { ...velhos, ...Regras.lerFeriados(listas.flat(), regiao) } } });
  } catch { /* sem internet: tenta de novo depois */ }
}
/** Grava registros e devolve uma função que desfaz. */
function gravar(...lista) {
  const antes = lista.map((r) => dados.registros[r.id]);
  for (const r of lista) {
    const velho = dados.registros[r.id];
    dados.registros[r.id] = { ...r, atualizado: Math.max(Date.now(), (velho?.atualizado || 0) + 1) };
    if (!dados.pendentes.includes(r.id)) dados.pendentes.push(r.id);
  }
  guardar(); desenhar();
  clearTimeout(relogioSinc); relogioSinc = setTimeout(sincronizar, 700);
  return () => gravar(...lista.map((r, i) => antes[i] || { ...r, apagado: true }));
}
/** Primeiro uso: cria o desenho diário e liga os avisos. A data 1 garante que nunca passa por cima de algo já editado. */
function semear() {
  const novos = [{ id: Regras.DESENHO, tipo: 'item', categoria: 'rotina', nome: 'Desenhar', area: 'artistico', hora: '19:00', lembrete: true, antes: 0, data: '', inicio: hoje, repete: { tipo: 'diaria', cada: 1, dias: [], dia: 1 } },
    { id: 'ajustes', tipo: 'ajustes', manha: { ligado: true, hora: '07:00' }, almoco: { ligado: true, hora: '12:30' }, noite: { ligado: true, hora: '21:00' } }].filter((r) => !dados.registros[r.id]);
  for (const r of novos) { dados.registros[r.id] = { ...r, atualizado: 1 }; dados.pendentes.push(r.id); }
  return novos.length > 0;
}
const novoId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

async function chamar(acao, corpo = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
  try {
    // text/plain evita a consulta prévia do navegador, que o Apps Script não responde.
    const r = await fetch(API, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao, chave: dados.chave, ...corpo }) });
    const o = await r.json();
    if (o.erro === 'CHAVE') { dados.chave = ''; guardar(); desenhar(); setTimeout(conectar); throw new Error('Reconectando…'); }
    if (o.erro) throw new Error(o.erro);
    return o;
  } catch (e) {
    throw e instanceof TypeError || e.name === 'AbortError' || e instanceof SyntaxError ? new Error('Sem conexão com o servidor.') : e;
  } finally { clearTimeout(t); }
}

// ---------- entrada: o link particular (…/#chave) faz o papel da senha ----------
// A chave fica depois do #, que o navegador nunca manda para o site. Ela continua no endereço
// de propósito: é assim que o atalho da Tela de Início do iPhone pode nascer conectado.
const acharLink = (s) => (s.match(/(?:^|#)([\w-]{20,})$/) || [])[1] || '';
let conectando = false, falha = '', recusado = '';
async function conectar() {
  const link = acharLink(location.hash) || dados.link;
  if (!API || !link || conectando || link === recusado || (dados.chave && link === dados.link)) return;
  conectando = true; falha = ''; desenhar(true);
  try {
    const r = await chamar('entrar', { link });
    Object.assign(dados, { link, chave: r.chave, vapid: r.vapid, desde: 0, enviada: '' });
    guardar(); sincronizar(); iniciarServico(); carregarFontes();
  } catch (e) {
    if (e.message === 'LINK') { recusado = link; if (dados.link === link) dados.link = ''; guardar(); }
    falha = e.message === 'LINK' ? 'Este link não vale mais. Pegue o atual na planilha.' : e.message;
  }
  conectando = false; desenhar();
}
addEventListener('hashchange', conectar);

async function sincronizar() {
  if (!API || !dados.chave || sincronizando) return;
  sincronizando = true;
  const lote = dados.pendentes.slice(0, 200).map((id) => dados.registros[id]);
  let continuar = false;
  try {
    const desde = dados.desde;
    const r = await chamar('sincronizar', { desde, mudancas: lote, fuso: Intl.DateTimeFormat().resolvedOptions().timeZone });
    // Só sai da fila o que não mudou de novo enquanto enviava.
    dados.pendentes = dados.pendentes.filter((id) => !lote.some((l) => l.id === id && l.atualizado === dados.registros[id].atualizado));
    let mudou = false;
    // Primeira sincronização ou planilha refeita: o que só existe neste aparelho também sobe.
    if (!desde || r.rev < desde) {
      const la = new Set([...r.registros.map((n) => n.id), ...dados.pendentes]);
      dados.pendentes.push(...Object.keys(dados.registros).filter((id) => !la.has(id)));
    }
    for (const n of r.registros) {
      const meu = dados.registros[n.id];
      if (!meu || n.atualizado > meu.atualizado) { dados.registros[n.id] = n; mudou = true; }
    }
    if (semear()) mudou = true;
    dados.desde = r.rev; situacao = 'ok'; continuar = dados.pendentes.length > 0;
    guardar();
    if (mudou || aba === 'ajustes') desenhar(true);
    if (inscricao && dados.enviada && !r.inscrito) renovarInscricao();
  } catch (e) { situacao = e.message; if (aba === 'ajustes') desenhar(true); }
  sincronizando = false;
  if (continuar) sincronizar(); else if (situacao === 'ok') atualizarAgenda();
}

// ---------- fontes da marca: vêm do servidor uma vez e ficam guardadas no aparelho ----------
async function carregarFontes() {
  try {
    const c = await caches.open('fontes-rotina');
    let r = await c.match('fontes-1.json');
    if (!r) {
      if (!dados.chave) return;
      r = new Response(JSON.stringify((await chamar('fontes')).fontes));
      await c.put('fontes-1.json', r.clone());
    }
    await Promise.all((await r.json()).map(async (f) => {
      const face = new FontFace(f.nome, Uint8Array.from(atob(f.dados), (x) => x.charCodeAt(0)), { weight: f.peso });
      document.fonts.add(await face.load());
    }));
  } catch { /* segue com as fontes do aparelho */ }
}

// ---------- telas ----------
// ---------- tema ----------
const TEMAS = [['', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']], COR_DO_TEMA = { claro: '#f3f3ed', escuro: '#171817' };
/** Vai com os dados da pessoa; a cópia no aparelho evita piscar na outra cor ao abrir. */
function aplicarTema() {
  const t = COR_DO_TEMA[estado.ajustes.tema] ? estado.ajustes.tema : '', raiz = document.documentElement;
  if ((raiz.dataset.tema || '') !== t) { if (t) raiz.dataset.tema = t; else delete raiz.dataset.tema; }
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => { m.content = COR_DO_TEMA[t || (m.media.includes('dark') ? 'escuro' : 'claro')]; });
  try { if (t) localStorage.setItem('rotina:tema', t); else localStorage.removeItem('rotina:tema'); } catch { /* vale só agora */ }
}
let redesenhar = false;
/** Atualização vinda de fora espera a pessoa terminar de digitar. */
function desenhar(deFora) {
  const ativo = document.activeElement;
  if (deFora && ativo?.matches('main input:not([type=checkbox])')) { redesenhar = true; return; }
  redesenhar = false; aplicarTema();
  const foco = ativo?.closest('main') && (ativo.id ? '#' + ativo.id : ativo.dataset.a && `[data-a="${ativo.dataset.a}"][data-id="${ativo.dataset.id || ''}"]`);
  const entrar = API && !dados.chave;
  const tela = $('#tela');
  tela.className = !entrar && aba === 'hoje' ? 'hoje-tela' : '';
  tela.innerHTML = entrar ? telaEntrar() : { hoje: telaHoje, rotina: telaRotina, tarefas: telaTarefas, nivel: telaNivel, relatorio: telaRelatorio, adiados: telaAdiados, diario: telaDiario, ajustes: telaAjustes }[aba]();
  $('#abas').hidden = entrar; $('#falar').hidden = $('#novo').hidden = entrar || ['ajustes', 'nivel', 'relatorio', 'adiados', 'diario'].includes(aba);
  $('#abas').innerHTML = [['hoje', 'Hoje'], ['rotina', 'Rotina'], ['tarefas', 'Tarefas'], ['nivel', 'Nível'], ['ajustes', 'Ajustes']]
    .map(([a, t]) => `<button type="button" data-a="aba" data-id="${a}"${a === aba || (a === 'nivel' && ['relatorio', 'adiados', 'diario'].includes(aba)) ? ' aria-current="page"' : ''}>${svg(a)}${t}</button>`).join('');
  if (foco) $(foco)?.focus({ preventScroll: true });
}
addEventListener('focusout', () => setTimeout(() => redesenhar && desenhar(true)));

/** O ladrilho de cor e ícone de cada assunto. O nome refina o ícone: café, cama, sair. */
function peca(i) {
  const tema = i.tema || (i.categoria === 'tarefa' ? (ehLembrete(i) ? 'lembrete' : 'tarefas') : Regras.tema(i)), n = String(i.nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const icone = ['tarefas', 'lembrete'].includes(tema) ? tema : /\bcafe\b/.test(n) ? 'cafe' : /\bcama\b/.test(n) ? 'cama' : /\b(levantar|acordar|despertar)\b/.test(n) ? 'sol' : /\bsair\b/.test(n) ? 'sair' : tema;
  return `<span class="peca t-${/\bcafe\b/.test(n) && tema === 'outros' ? 'comida' : tema}" aria-hidden="true">${svg(icone)}</span>`;
}
const litros = (n) => ((n * Regras.COPO) / 1000).toFixed(1).replace('.', ',').replace(',0', '') + ' L';
const marca = (acao, id, on, nome, data = '') =>
  `<button type="button" class="marca" role="checkbox" aria-checked="${on}" aria-label="${esc(nome)}" data-a="${acao}" data-id="${esc(id)}" data-dia="${data}"><i>${svg('ok')}</i></button>`;

/** [1, 3, 5] → "seg, qua e sex" */
const diasDe = (l = []) => [...l].sort().map((x) => CURTOS[x]).join(', ').replace(/, ([^,]*)$/, ' e $1') || 'nenhum dia';
/** ", com bônus ter e qui" ou '' */
const diasBonus = (i) => { const l = (i.bonus || []).filter((x) => !(i.obriga || []).includes(x)); return l.length ? `, com bônus ${diasDe(l)}` : ''; };
function repeticao(i) {
  if (i.emEspera) return `${repeticao({ ...i, emEspera: '' })}. Espera: ${esc(i.emEspera)}`;
  const r = i.repete, n = r.cada || 1;
  if (r.tipo === 'nunca') return i.categoria === 'rotina' ? `Só ${quando(i.data)}` : i.data ? '' : 'Sem data';
  if (i.soTrab && r.tipo === 'diaria' && n === 1) return 'Nos dias de trabalho';
  if (r.tipo === 'diaria') return n === 1 ? (i.opcional === 'folga' ? 'Todo dia, opcional nas folgas' : i.opcional === 'dias' ? `Obrigatória: ${diasDe(i.obriga)}. Opcional nos outros dias${diasBonus(i)}` : 'Todo dia') : `A cada ${n} dias`;
  if (r.tipo === 'mensal') return `Todo dia ${r.dia} do mês`;
  const d = [...r.dias].sort(), s = d.join('');
  const nome = s === '0123456' ? 'Todo dia' : s === '12345' ? 'Segunda a sexta' : s === '06' ? 'Fim de semana' : d.length === 1 ? (d[0] % 6 ? 'Toda ' : 'Todo ') + DIAS[d[0]] : d.map((x) => CURTOS[x]).join(', ');
  return nome[0].toUpperCase() + nome.slice(1) + (n > 1 ? `, a cada ${n} semanas` : '');
}

const ORIGEM = { check: 'acompanhou seu último check', costume: 'chegando aos poucos', habito: 'no seu horário de costume', hoje: 'só neste dia' };
/** A hora da linha. Na tela Hoje ela é um botão: abre o ajuste rápido. */
function horaDaLinha(i, data, ajusta) {
  const as = data && Regras.marcadaAs(estado, i, data), prev = ajusta && !as && !i.hora && data >= hoje ? Regras.horaPrevista(estado, i, data) : '', h = as || i.hora, ok = data && Regras.feito(estado, i, data);
  if (!ajusta || (dia < hoje && !ok)) return h ? `<span class="hora">${h}</span>` : '';
  return `<button type="button" class="hora" data-a="ajustarHora" data-id="${esc(i.id)}" aria-label="${ok ? 'Corrigir a hora de' : 'Mudar o horário de'} ${esc(i.nome)}${h ? ', ' + h : prev ? `, previsto para ${prev}` : ''}"><i${!h && prev && !ok ? ' class="prevista"' : ''}>${h || (!ok && prev ? '~' + prev : 'Hora')}</i></button>`;
}
/** Uma garrafa que enche: `parte` vai de 0 a 1. */
function copoCheio(parte) {
  const y = 20.6 - 11.4 * Math.min(1, parte);
  return `<svg class="copo" viewBox="0 0 24 24" aria-hidden="true">${parte ? `<path class="nivel-agua" d="M8.3 ${y.toFixed(2)}H15.7V20a1 1 0 0 1-1 1H9.3a1 1 0 0 1-1-1z"/>` : ''}<path d="M10 2.5h4v3l2.5 3V20a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 20V8.5l2.5-3z"/></svg>`;
}
/** A água conta garrafa a garrafa, com tirar e somar lado a lado. */
function linhaAgua(i, data) {
  const total = Regras.coposDe(i), n = Regras.coposDoDia(estado, i, data).length, ok = Regras.feito(estado, i, data), prox = data === hoje && proximaAgua(i);
  const botao = (acao, txt, nome, off) => `<button type="button" data-a="${acao}" data-id="${esc(i.id)}" data-dia="${data}" aria-label="${nome}: ${esc(i.nome)}"${off ? ' disabled' : ''}>${txt}</button>`;
  return `<div class="linha agua${ok ? ' feita' : ''}">${peca(i)}
    <button type="button" class="abrir" data-a="editar" data-id="${esc(i.id)}"><b>${esc(i.nome)}</b><small>${ok ? `${litros(n)}. Meta batida` : `${litros(n).slice(0, -2)} de ${litros(total)}${prox ? `, próxima ${prox}` : ''}`}</small></button>
    <div class="conta-copos" role="group" aria-label="Garrafas de água">${botao('menosCopo', '−', 'Tirar uma garrafa', !n || data > hoje)}${copoCheio(n / total)}${botao('copo', '+', 'Somar uma garrafa', ok || data > hoje)}</div></div>`;
}
/** A leitura conta em páginas: o toque abre a ficha para anotar quantas. */
function linhaPaginas(i, data, perdida) {
  const ideal = Regras.paginasDe(i), min = Regras.minimoDe(i), n = Regras.paginasDoDia(estado, i, data), ok = Regras.feito(estado, i, data), quando = i.hora && !ok ? i.hora + '. ' : '';
  const sub = ok ? (n ? `${n} ${n === 1 ? 'página' : 'páginas'}${n >= ideal ? '. Ideal batido' : `, ideal ${ideal}`}` : 'Feita') : perdida ? 'Não feita' : n ? `${n} de ${min}, o mínimo` : `${quando}Mínimo ${min}${ideal > min ? `, ideal ${ideal}` : ''}`;
  return `<div class="linha${ok ? ' feita' : ''}">${peca(i)}
    <button type="button" class="abrir" data-a="editar" data-id="${esc(i.id)}"><b>${esc(i.nome)}</b><small><span${perdida ? ' class="tarde"' : ''}>${sub}</span></small></button>
    <button type="button" class="hora" data-a="anotar" data-id="${esc(i.id)}" data-dia="${data}" aria-label="${n ? 'Corrigir' : 'Anotar'} páginas de ${esc(i.nome)}"><i>${n ? `${n} pág.` : 'Anotar'}</i></button></div>`;
}
function proximaAgua(i) {
  const t = i.lembrete && Regras.horasDaAgua(estado, i, hoje).find((x) => x > minutosDe(horaAgora()));
  return t ? dois(Math.floor(t / 60)) + ':' + dois(t % 60) : '';
}
function linha(i, data, { atraso, detalhe, ajusta, perdida } = {}) {
  if (ajusta && data && Regras.coposDe(i)) return linhaAgua(i, data);
  if (ajusta && data && Regras.paginasDe(i)) return linhaPaginas(i, data, perdida);
  const ok = Regras.feito(estado, i, data), origem = ajusta && !ok && ORIGEM[Regras.origemDaHora(estado, i, data)], era = origem && Regras.horaBase(estado, i, data);
  const de = ajusta && !ok && i.depois && !['hoje', 'lista'].includes(Regras.origemDaHora(estado, i, data)) && Regras.origemDe(estado, i, data);
  const normal = de && data <= hoje && !Regras.feito(estado, de, data) && Regras.noPeriodo(estado, de, data, hoje, horaAgora()).perdida ? `Sem o check de: ${esc(de.nome)}` : de ? `${minutosTexto(i.depois.min)} depois de: ${esc(de.nome)}` : ajusta && !ok && !i.hora && data >= hoje && Regras.horaPrevista(estado, i, data) ? 'Previsão do app' : ajusta && data && Regras.origemDaHora(estado, i, data) === 'fixo' ? 'Horário fixo, com o treino da manhã' : ajusta && data && Regras.emParte(i) && Regras.opcionalEm(estado, i, data) ? (Regras.temBonus(i, data) ? `Bônus de ${Regras.XP.bonus} XP${ok ? '' : ' se fizer'}` : 'Quando der') : detalhe ?? repeticao(i);
  const sub = atraso ? `Era para ${quando(atraso)}` : perdida ? (Regras.ehRefeicao(i) ? 'Refeição não feita' : 'Não feita') : data && Regras.dispensado(estado, i, data) ? 'Só em casa. Desta vez não conta' : i.menor && !ok ? `Por enquanto: ${esc(i.menor.texto)}` : origem ? `${era && era !== i.hora ? `Ideal ${era}, ` : ''}${origem === ORIGEM.hoje && dia === hoje ? 'só hoje' : origem === ORIGEM.costume && era > i.hora ? 'pelos seus checks' : origem}`.replace(/^./, (c) => c.toUpperCase()) : (ajusta && data && Regras.opcionalEm(estado, i, data) ? 'Opcional. ' : '') + normal;
  const r = ok && dados.registros[Regras.idFeito(i.id, data)], durou = r && eHora(r.ini) && eHora(r.as) ? `Das ${r.ini} às ${r.as}` : '';
  return `<div class="linha${ok ? ' feita' : ''}${atraso ? ' atrasada' : ''}">${peca(i)}
    <button type="button" class="abrir" data-a="editar" data-id="${esc(i.id)}"><b>${esc(i.nome)}</b>${durou || sub ? `<small><span${(atraso || perdida) && !durou ? ' class="tarde"' : ''}>${durou || sub}</span></small>` : ''}</button>
    ${horaDaLinha(i, data, ajusta)}${data > hoje && !ok && i.categoria === 'rotina' ? '' : marca('feito', i.id, ok, 'Concluir ' + i.nome, data || '')}</div>`;
}
const carta = (l) => `<div class="carta">${l.join('')}</div>`;
const porHora = (a, b) => (a.hora || '99').localeCompare(b.hora || '99') || a.nome.localeCompare(b.nome, 'pt-BR');

const topo = (d, botoes = '') => `<div class="topo"><img src="selo.png" width="48" height="48" alt="Limão Design"><span>${+d.slice(8)} de ${MESES[+d.slice(5, 7) - 1]}</span>${botoes}</div>`;

const barra = (j) => `<i class="barra" style="--p:${(j.noNivel / j.custo) * 100}%"></i>`;
const AREAS = { artistico: 'Artístico', profissional: 'Profissional', vida: 'Vida' };

function missaoDesenho() {
  const i = dados.registros[Regras.DESENHO];
  if (!i || i.apagado || !Regras.ocorre(i, dia)) return '';
  const [m, n] = [Regras.manhaDoDia(estado, dia), Regras.noiteDoDia(estado, dia, dia === hoje ? horaAgora() : '')], lista = [m, n].find((x) => x?.passos?.some((p) => p.ligado === 'desenho')), passo = lista?.passos.find((p) => p.ligado === 'desenho'), livre = lista?.livre?.id === passo?.id && lista?.livre, h = passo?.em || Regras.horaDe(estado, i, dia);
  const ok = Regras.feito(estado, i, dia), s = Regras.sequencia(estado, i, dia), vale = Regras.xpDesenho(ok ? s : s + 1);
  const texto = ok ? `+${vale} XP` : dia < hoje ? 'Não desenhou. A sequência parou aqui.' : dia > hoje ? 'Missão de todo dia' : `${h ? `Às ${h}. ` : ''}Vale ${vale} XP`;
  return `<div class="missao"><span class="peca" aria-hidden="true">${svg('desenho')}</span><button type="button" class="abrir" data-a="editar" data-id="${i.id}"><b>${esc(i.nome)}</b><small>${texto}</small></button>
    ${s ? `<span class="seq"><strong>${s}</strong>${s === 1 ? 'dia' : 'dias'}</span>` : ''}${marca('feito', i.id, ok, 'Concluir ' + i.nome, dia)}</div>`;
}

// O humor é a pose inteira: um arquivo em personagem/. Os cuidados são camadas transparentes por cima, na mesma medida,
// em três intensidades que se somam: tema-ruim-1.svg, -2 e -3, e o mesmo com "bem". Para trocar um desenho, basta trocar o arquivo.
// Cada tema: nome no formulário, as três formas de ir mal, da leve à forte, e como ele fica quando vai bem.
const CUIDADOS = { higiene: ['Higiene', ['levemente fedido', 'fedido', 'muito fedido'], 'cheiroso'], dentes: ['Dentes', ['com um leve bafo', 'com bafo', 'com muito bafo'], 'de sorriso limpo'],
  sono: ['Sono', ['com um pouco de sono', 'com sono', 'com muito sono'], 'descansado'], comida: ['Alimentação', ['com um pouco de fome', 'com fome', 'com muita fome'], 'bem alimentado'],
  agua: ['Água', ['com um pouco de sede', 'com sede', 'com muita sede'], 'hidratado'], movimento: ['Movimento', ['um pouco travado', 'travado', 'muito travado'], 'em forma'],
  casa: ['Casa', ['com um pouco de bagunça', 'na bagunça', 'com muita bagunça'], 'com a casa em dia'], estudo: ['Leitura e estudo', ['um pouco distraído', 'distraído', 'muito distraído'], 'focado'],
  desenho: ['Desenho', ['com pouca inspiração', 'sem inspiração', 'com a criatividade travada'], 'inspirado'], outros: ['Outras rotinas', ['um pouco esquecido', 'esquecido', 'muito esquecido'], 'firme'] };
const REACOES = { ...CUIDADOS, tarefas: ['Tarefas', ['com pendência', 'com pendências', 'com muitas pendências'], 'resolvido'], metas: ['Metas', ['com meta parada', 'com metas paradas', 'com muitas metas paradas'], 'realizado'] };
const HUMOR = { abatido: 'Ficou coisa para trás nos últimos dias. Um passo hoje já ajuda.', animado: 'Os últimos passos contaram.', triste: `Muitas punições nos últimos dias. Ganhar ${Regras.ANIMAR} XP hoje já anima.`, feliz: 'Os últimos dias foram bons.' };
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);
function lerPersonagem(j) {
  const { humor, cuidados } = Regras.personagem(estado, hoje, j), l = Object.entries(cuidados).filter(([, c]) => c.estado);
  const nomeDe = (t, n) => (n < 0 ? REACOES[t][1][-n - 1] : (n < 3 ? 'ficando ' : '') + REACOES[t][2]);
  const ver = (s) => l.filter(([, c]) => c.estado === s).sort((a, b) => Math.abs(b[1].nivel) - Math.abs(a[1].nivel)).map(([t, c]) => ({ nome: nomeDe(t, c.nivel), itens: c.itens, faltas: c.faltas, tarefas: t === 'tarefas', metas: t === 'metas' }));
  const ruins = ver('ruim'), bons = ver('bem');
  // O título fica curto: o humor, o que mais pede atenção e o que vai bem.
  const nomes = [HUMOR[humor] && humor, ruins[0]?.nome, bons[0]?.nome].filter(Boolean).slice(0, 2);
  const imagens = [humor, ...l.flatMap(([t, c]) => [1, 2, 3].slice(0, Math.abs(c.nivel)).map((k) => `${t}-${c.estado}-${k}`))].map((k) => `<img src="personagem/${k}.svg" alt="">`).join('');
  return { humor, ruins, bons, titulo: nomes.join(' e ') || 'de boa', imagens };
}
function quadroPersonagem(j) {
  const { humor, titulo, imagens } = lerPersonagem(j), { cuidados } = Regras.personagem(estado, hoje, j);
  const l = Object.entries(cuidados).filter(([, c]) => c.estado).sort(([, a], [, b]) => a.nivel - b.nivel), agua = estado.itens.find((i) => Regras.coposDe(i)), ontem = Regras.somar(hoje, -1);
  const porque = (k, c) => {
    if (k === 'agua' && agua) { const r = estado.porId && dados.registros[Regras.idFeito(agua.id, hoje)], d = r?.copos?.length ? hoje : ontem, n = Regras.coposDoDia(estado, agua, d).length, de = dados.registros[Regras.idFeito(agua.id, d)]?.de || Regras.coposDe(agua); return `${d === hoje ? 'Hoje' : 'Ontem'}: ${litros(n)} de ${litros(de)}`; }
    if (k === 'tarefas') return c.estado === 'ruim' ? `${c.itens.length} ${c.itens.length === 1 ? 'atrasada' : 'atrasadas'}` : 'Feitas hoje';
    if (c.estado === 'bem') return c.nivel === 3 ? 'Firme' : 'Melhorando';
    if (!c.faltas) return 'Melhorando';
    const n = `${c.faltas} ${c.faltas === 1 ? 'falta' : 'faltas'}`; // o tema segue a rotina mais parada, então a tela diz qual é
    return k === 'dentes' ? `${n}. Vale com manhã e noite` : k === 'metas' ? `${c.faltas} ${c.faltas === 1 ? 'dia' : 'dias'} com meta aberta` : `${esc(c.itens[0])}${c.itens.length > 1 ? ` e mais ${c.itens.length - 1}` : ''}: ${n}`;
  };
  const cartao = ([k, c]) => `<div class="cuidado ${c.estado}">${peca({ tema: k })}<p><b>${REACOES[k][0]}</b><small>${porque(k, c)}</small><span class="medida" role="img" aria-label="${c.estado === 'bem' ? 'Vai bem' : 'Pede atenção'}, ${Math.abs(c.nivel)} de 3">${[1, 2, 3].map((n) => `<i${n <= Math.abs(c.nivel) ? ' class="s"' : ''}></i>`).join('')}</span></p></div>`;
  return `<div class="palco" role="img" aria-label="Seu personagem está ${titulo}">${imagens}</div>
    <div class="humor"><h2>${maiuscula(titulo)}</h2><p>${HUMOR[humor] || 'Ele reage ao que você marca nas rotinas, tarefas e metas.'}</p></div>
    ${l.length ? `<div class="cuidados">${l.map(cartao).join('')}</div><p class="legenda sinais"><span class="ruim">Laranja: pede atenção.</span> <span class="bem">Verde: vai bem.</span> Fazer hoje já melhora.</p>` : ''}`;
}
/** Onde melhorar, com os números dos últimos sete dias e um passo para testar. */
function pontosDeAtencao() {
  const { melhorar, bem } = Regras.atencao(estado, hoje); if (!melhorar.length && !bem.length) return '';
  const vezes = (n) => `${n} ${n === 1 ? 'página' : 'páginas'}`;
  const texto = (x) => {
    if (x.meta) { const f = Math.max(0, x.meta - x.media); return [`Média de ${litros(x.media)} por dia. Falta em média ${litros(f)}, ${f < 1.25 ? 'cerca de uma garrafa' : `cerca de ${Math.round(f)} garrafas`}.`, x.periodo === null ? 'Comece com uma garrafa ao acordar.' : `${['De manhã', 'À tarde', 'À noite'][x.periodo]} é quando você menos bebe. Tente terminar uma garrafa nesse período.`]; }
    if (x.paginas) return [`Média de ${vezes(Math.round(x.media))}, e o mínimo é ${x.paginas}.`, x.media ? 'Você já começou. Mais algumas por dia chegam lá.' : 'Duas páginas já contam em parte.'];
    return [x.vezes ? `${x.feitos} de ${x.dias} escovações.` : `${x.feitos} de ${x.dias} dias.`, x.vezes ? 'Deixar a escova à vista na pia ajuda a lembrar.' : x.hora ? `Quando deu certo, foi perto das ${x.hora}. Repetir esse horário ajuda.` : x.feitos ? 'Um horário fixo ajuda a não esquecer.' : 'Comece por uma versão menor, de dois minutos.'];
  };
  return `${melhorar.length ? `<h2>Pontos de atenção</h2><p class="nota">Os últimos 7 dias, até ontem.</p>${carta(melhorar.map((x) => { const [a, b] = texto(x);
    return `<div class="ponto">${peca(x.item || { tema: x.tema })}<div><b>${esc(x.nome)}</b><p>${a}</p><p class="dica">${b}</p><i class="barra" style="--p:${pct(x.taxa)}"></i></div>${x.item && x.item.id !== Regras.DESENHO ? `<button type="button" class="hora" data-a="${x.feitos || x.meta || x.paginas ? 'editar' : 'menorDe'}" data-id="${esc(x.item.id)}" aria-label="${x.feitos || x.meta || x.paginas ? 'Ajustar' : 'Diminuir'} ${esc(x.nome)}"><i>${x.feitos || x.meta || x.paginas ? 'Ajustar' : 'Diminuir'}</i></button>` : ''}</div>`; }))}` : ''}
    ${bem.length ? `<h2>Indo bem</h2>${carta(bem.map((x) => `<div class="linha extrato">${peca(x.item || { tema: x.tema })}<b>${esc(x.nome)}</b><span class="hora">${pct(x.taxa)}</span></div>`))}` : ''}`;
}

const eHora = (v) => /^\d\d:\d\d$/.test(v || '');
const minutosDe = (h) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
const horaAgora = () => { const d = new Date(); return dois(d.getHours()) + ':' + dois(d.getMinutes()); };
/** Muda quando a tela Hoje precisa se refazer sozinha: troca de período, começo da noite ou fim da manhã. */
const momentoDaTela = () => { const h = horaAgora(); return [h < '12' ? 0 : h < '18' ? 1 : 2, vivas().manha, vivas().noite].join(); };
let seguindo = '';

// O que já foi feito vira uma linha só, que abre com um toque.
const abertas = new Set();
function feitas(nome, l, texto = '') {
  if (!l.length) return '';
  return `<details class="feitas" data-d="${nome}"${abertas.has(nome) ? ' open' : ''}><summary>${texto ? '' : svg('ok')}${l.length} ${texto || (l.length === 1 ? 'feita' : 'feitas')}</summary>${texto ? '' : '<p class="legenda">Fez em outra hora? Toque no horário para corrigir.</p>'}${carta(l)}</details>`;
}
/** Uma gaveta: o assunto e o resumo em uma linha, e o resto com um toque. `auto` = já nasce aberta. */
const fechadas = new Set();
const gaveta = (nome, icone, titulo, sub, corpo, auto) => `<details class="gaveta" data-d="g-${nome}"${abertas.has('g-' + nome) || (auto && !fechadas.has('g-' + nome)) ? ' open' : ''}><summary><span class="peca" aria-hidden="true">${svg(icone)}</span><span><b>${titulo}</b>${sub ? `<small>${sub}</small>` : ''}</span></summary><div class="caixa">${corpo}</div></details>`;
document.addEventListener('toggle', (e) => { const n = e.target.dataset?.d; if (n) { abertas[e.target.open ? 'add' : 'delete'](n); fechadas[e.target.open ? 'delete' : 'add'](n); } }, true);

// ---------- registro do dia e relatório ----------
const TRAVAS = { cansaco: 'Cansaço', tempo: 'Falta de tempo', animo: 'Falta de ânimo', esqueci: 'Esqueci', dificil: 'Era difícil demais', imprevisto: 'Imprevisto' };
const doDiario = (d) => estado.diario.get(d) || { id: 'd:' + d, tipo: 'diario', data: d, travas: [], pensamento: '', alternativa: '' };
const APOIO = `<div class="carta caixa apoio"><p><b>Você não precisa passar por isso sem companhia.</b>Fale hoje com alguém de confiança ou com a profissional que te atende. O CVV atende 24 horas, de graça. Em emergência, ligue 192.</p><a class="botao" href="tel:188">Ligar para o CVV, 188</a></div>`;

const MOMENTO = { manha: ['Manhã', 'Como você acordou?'], tarde: ['Tarde', 'Como está o seu dia até aqui?'], noite: ['Noite', 'Como foi o seu dia?'] };
// ---------- textos do diário: cada um é de um dia e de um período, que a pessoa pode trocar ----------
const DO_PERIODO = { manha: 'da manhã', tarde: 'da tarde', noite: 'da noite' };
const nomeDoTexto = (tipo, m) => (tipo === 'diario' ? 'Pensamento' : 'Registro') + (DO_PERIODO[m] ? ' ' + DO_PERIODO[m] : '');
/** Um pensamento por período. O que foi escrito antes de existir período fica em "dia". */
const pensamentosDe = (d) => d.pensamentos || (d.pensamento || d.alternativa ? { dia: { pensamento: d.pensamento || '', alternativa: d.alternativa || '' } } : {});
/** `pensamento` e `alternativa` do dia seguem com tudo junto, para o relatório e o servidor. */
function comPensamentos(d, p) {
  const l = [...Regras.MOMENTOS, 'dia'].map((m) => p[m]).filter(Boolean), junta = (k) => l.map((x) => x[k]).filter(Boolean).join('\n');
  return { ...d, pensamentos: p, pensamento: junta('pensamento'), alternativa: junta('alternativa') };
}
const textoSalvo = (tipo, d, m) => (tipo === 'diario' ? pensamentosDe(doDiario(d)) : doDiario(d).momentos || {})[m];
const chaveTexto = (tipo, d, m) => `d:${d}:${tipo === 'diario' ? 'p:' : ''}${m}`;
const textoVazio = (f) => !(f.texto || f.pensamento || f.alternativa || Object.keys(f.notas || {}).length);
const mudouDeLugar = (f) => !!f.de && (f.de.data !== f.data || f.de.momento !== (f.momento || 'dia'));
/** O que já existe no lugar escolhido e não é este mesmo texto: ao salvar, os dois ficam juntos. */
function jaNoLugar(f) {
  if (f.de === undefined || (f.de && !mudouDeLugar(f))) return null;
  const k = chaveTexto(f.tipo, f.data, f.momento), x = (k !== f.id && guardados[k]) || textoSalvo(f.tipo, f.data, f.momento);
  return x && !textoVazio(x) ? x : null;
}
const juntarTextos = (a, b) => (!a || !b ? a || b || '' : a.includes(b) ? a : a + '\n' + b);
function novoTexto(tipo, d, m) {
  const s = textoSalvo(tipo, d, m), f = { id: chaveTexto(tipo, d, m), tipo, data: d, momento: m, de: s ? { data: d, momento: m } : null };
  return tipo === 'diario' ? { ...f, pensamento: s?.pensamento || '', alternativa: s?.alternativa || '' } : { ...f, notas: { ...(s?.notas || {}) }, texto: s?.texto || '', emCasa: doDiario(d).emCasa || '' };
}
function abrirTexto(tipo, d, m, chave) {
  const g = guardados[chave || chaveTexto(tipo, d, m)], f = g || novoTexto(tipo, d, m);
  textoLido = textoSalvo(tipo, f.data, f.momento)?.texto || ''; abrirFolha(f, !!g);
}
/** Quem escreve costuma escrever depois: sugere o período que acabou de passar, se ele ainda está em branco. */
function periodoSugerido(tipo, d) {
  const l = Regras.MOMENTOS, livre = (x, m) => !textoSalvo(tipo, x, m) && !guardados[chaveTexto(tipo, x, m)];
  if (d < hoje) return [d, [...l].reverse().find((m) => livre(d, m)) || 'noite'];
  const k = l.indexOf(momentoAgora());
  if (horaAgora() < '05:00' && livre(Regras.somar(hoje, -1), 'noite')) return [Regras.somar(hoje, -1), 'noite'];
  return [hoje, k > 0 && livre(hoje, l[k - 1]) ? l[k - 1] : l[k]];
}
/** Troca o período ou o dia. O que já foi escrito vai junto; com a folha em branco, abre o que houver lá. */
function trocarQuando(data, momento) {
  pararEscuta(true); lerFolha();
  const f = rascunho, velho = f.id, y = folha.scrollTop, outroDia = data !== f.data;
  if (!outroDia && momento === f.momento) return;
  if (textoVazio(f)) {
    const g = guardados[chaveTexto(f.tipo, data, momento)];
    rascunho = structuredClone(g || novoTexto(f.tipo, data, momento)); textoLido = textoSalvo(f.tipo, data, momento)?.texto || ''; retomado = !!g;
    desenharFolha(); lerFolha(); inicial = g ? '' : JSON.stringify(rascunho);
  } else {
    if (f.de === undefined) f.de = textoSalvo(f.tipo, f.data, f.momento || 'dia') ? { data: f.data, momento: f.momento || 'dia' } : null;
    if (outroDia && f.tipo === 'registro') f.emCasa = doDiario(data).emCasa || '';
    f.data = data; f.momento = momento; f.id = '+'; f.id = chaveTexto(f.tipo, data, momento) + (jaNoLugar(f) ? ':+' : '');
    if (retomado && velho !== f.id) guardarRascunho(velho);
    desenharFolha(); lerFolha();
  }
  folha.scrollTop = y;
}
function campoQuando(f) {
  const nomeDia = (d) => (d === hoje ? 'Hoje' : d === Regras.somar(hoje, -1) ? 'Ontem' : maiuscula(DIAS[Regras.diaSemana(d)])) + ', ' + dataCurta(d), dias = Array.from({ length: 31 }, (_, k) => Regras.somar(hoje, -k));
  if (!dias.includes(f.data)) dias.push(f.data);
  const lugar = (x) => (DO_PERIODO[x.momento] || 'do dia').replace(/^d/, '') + (f.de && f.de.data !== f.data ? ` de ${dataCurta(x.data)}` : ''), ja = jaNoLugar(f), mudou = mudouDeLugar(f) && f.de.momento !== 'dia';
  const nota = [mudou && `Ao salvar, sai d${lugar(f.de)} e vai para ${lugar(f)}.`, ja && `Já existe um ${f.tipo === 'diario' ? 'pensamento' : 'registro'} d${lugar(f)}. Ao salvar, os dois ficam juntos.`].filter(Boolean).join(' ');
  return `<fieldset class="quando"><legend>Quando foi?</legend><div class="segmento">${Regras.MOMENTOS.map((m) => `<button type="button" data-a="periodoDoTexto" data-id="${m}" aria-pressed="${m === f.momento}">${MOMENTO[m][0]}</button>`).join('')}</div>
    <select class="campo" id="f-dia-texto" aria-label="Dia">${opcoes(dias.map((d) => [d, nomeDia(d)]), f.data)}</select><p class="legenda" role="status">${nota}</p></fieldset>`;
}
const EM_CASA = { sim: 'Sim', volto: 'Não, mas volto hoje', fora: 'Não, vou dormir fora' };
const momentoAgora = () => { const h = horaAgora(); return h < '11' ? 'manha' : h < '17' ? 'tarde' : 'noite'; };

/** O registro de cada período, escrito pela pessoa, é uma linha da lista. */
function linhaRegistro({ momento: k, ok, hora }) {
  const r = doDiario(dia).momentos?.[k], notas = r && Object.entries(Regras.MEDIDAS).filter(([m]) => Regras.notaDe(r, m) !== null).map(([m, t]) => `${t} ${Regras.notaDe(r, m)}`).join(', ');
  return `<div class="linha${ok ? ' feita' : ''}"><span class="peca t-registro" aria-hidden="true">${svg('registro')}</span><button type="button" class="abrir" data-a="registrar" data-id="${k}"${dia > hoje ? ' disabled' : ''}><b>Registro da ${MOMENTO[k][0].toLowerCase()}</b><small>${r ? notas || 'Anotado' : MOMENTO[k][1]}</small></button>${dia > hoje ? '' : `<button type="button" class="hora" data-a="registrar" data-id="${k}" aria-label="${r ? 'Ver' : 'Escrever'} o registro da ${MOMENTO[k][0].toLowerCase()}"><i>${r ? 'Ver' : 'Escrever'}</i></button>`}</div>`;
}

function fecharDia() {
  if (dia > hoje) return '';
  const d = doDiario(dia), p = Regras.placar(estado, dia, hoje, horaAgora());
  return `${p.feitos < p.total || d.travas?.length ? `<p>O que atrapalhou hoje?</p><div class="fichas" role="group" aria-label="O que atrapalhou">${Object.entries(TRAVAS).map(([k, t]) => `<button type="button" data-a="trava" data-id="${k}" aria-pressed="${(d.travas || []).includes(k)}">${t}</button>`).join('')}</div>` : '<p>Tudo feito. Nada atrapalhou hoje.</p>'}
    ${dia === hoje && Regras.precisaDeApoio(estado, hoje) ? APOIO : ''}`;
}

// ---------- diário: tudo o que a pessoa escreveu ----------
/** Textos que ficaram só neste aparelho, porque a folha foi fechada sem salvar. */
const naoSalvos = (d) => Object.entries(guardados).filter(([k, f]) => /^d:\d{4}-/.test(k) && (!d || f.data === d) && !textoVazio(f))
  .filter(([, f]) => { const s = textoSalvo(f.tipo, f.data, f.momento || 'dia') || {}; return mudouDeLugar(f) || (f.tipo === 'diario' ? f.pensamento !== (s.pensamento || '') || f.alternativa !== (s.alternativa || '') : JSON.stringify([f.notas, f.texto]) !== JSON.stringify([s.notas || {}, s.texto || ''])); });
/** O que foi escrito em um dia. Toque em um texto para abrir. */
function escritosDoDia(d) {
  const x = doDiario(d), p = pensamentosDe(x), texto = (a, id, nome, notas, t, extra = '', chave = '') => `<button type="button" class="texto-diario" data-a="${a}" data-id="${id}" data-dia="${d}"${chave ? ` data-chave="${chave}"` : ''}><span class="escrito"><b>${nome}</b>${notas ? `<small>${notas}</small>` : ''}${esc(t)}${extra}</span></button>`;
  return [...naoSalvos(d).map(([k, f]) => texto(f.tipo === 'diario' ? 'pensamento' : 'registrar', f.momento || 'dia', `${nomeDoTexto(f.tipo, f.momento)}<i class="tarde">Não foi salvo. Toque para salvar</i>`, '', f.pensamento || f.texto || f.alternativa || '', '', k)),
    ...Regras.MOMENTOS.filter((m) => x.momentos?.[m]).map((m) => texto('registrar', m, MOMENTO[m][0], Regras.notasTexto(x.momentos[m]), x.momentos[m].texto || '')),
    ...[...Regras.MOMENTOS, 'dia'].filter((m) => p[m]).map((m) => texto('pensamento', m, nomeDoTexto('diario', m), '', p[m].pensamento || '', p[m].alternativa ? `<small>O que você diria a um amigo</small>${esc(p[m].alternativa)}` : ''))];
}
/** Escrever no diário: o registro e o pensamento, cada um com o seu período e o seu dia. */
const botoesDiario = (d) => `<div class="escrever"><button type="button" class="botao leve" data-a="registrar" data-dia="${d}">Fazer um registro</button><button type="button" class="botao leve" data-a="pensamento" data-dia="${d}">Anotar pensamento</button></div>`;
let diasNoDiario = 30;
function telaDiario() {
  const dias = [...new Set([...estado.diario.keys(), ...naoSalvos().map(([, f]) => f.data)])].sort().reverse().map((d) => [d, escritosDoDia(d)]).filter(([, l]) => l.length), n = dias.reduce((s, [, l]) => s + l.length, 0);
  return `<section class="simples">${topo(hoje)}<h1>Diário</h1>${alternar()}<p class="nota">${n ? `${n} ${n === 1 ? 'texto seu' : 'textos seus'}, do mais novo ao mais antigo. Toque para abrir ou corrigir.` : ''}</p>
    ${botoesDiario(hoje)}
    ${n ? botaoPdf('Exportar a semana em PDF') : ''}
    ${dias.slice(0, diasNoDiario).map(([d, l]) => `<h2>${maiuscula(DIAS[Regras.diaSemana(d)])}<span>${dataCurta(d)}</span></h2>${carta(l)}`).join('') || '<div class="carta"><p class="vazio">Você ainda não escreveu nada. Os registros da manhã, da tarde e da noite aparecem aqui.</p></div>'}
    ${dias.length > diasNoDiario ? '<button type="button" class="mais-um" data-a="maisDiario">Ver dias mais antigos</button>' : ''}</section>`;
}
/** Marca a hora em que a pessoa saiu e diz quando ela deve chegar ao trabalho. */
function saida(x) {
  const saiu = estado.diario.get(dia)?.saiu, min = (h) => +h.slice(0, 2) * 60 + +h.slice(3), agora = horaAgora();
  if (saiu) {
    const chega = x.rota?.min ? min(saiu) + x.rota.min : 0;
    return `<p class="saiu"><b>Você saiu às ${saiu}</b>${chega ? `Chegada prevista: ${String(Math.floor(chega / 60) % 24).padStart(2, '0')}:${String(chega % 60).padStart(2, '0')}.` : ''}</p>${dia === hoje ? '<button type="button" class="trocar" data-a="sair">Desmarcar saída</button>' : ''}`;
  }
  return dia === hoje && x.sair && min(agora) >= min(x.sair) - 90 && agora < x.entra ? '<button type="button" class="botao largo sai" data-a="sair">Saí de casa</button>' : '';
}
/** Um compromisso do iCloud na lista do dia. */
function linhaCompromisso({ comp: x }) {
  const i = Regras.interpretar(estado, x), onde = { casa: 'em casa', fora: x.l || 'fora de casa', lembrete: 'só um lembrete' }[i.onde] || x.l;
  return `<div class="linha"><span class="peca t-compromisso" aria-hidden="true">${svg('hoje')}</span><button type="button" class="abrir" data-a="compromisso" data-id="${esc(x.t)}"><b>${esc(x.t)}</b><small>${esc([!x.h && 'O dia todo', x.f && 'Até ' + x.f, onde].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()))}</small>${x.h && !i.onde ? '<small class="duvida">É em casa ou fora? Toque para dizer.</small>' : ''}</button>${x.h ? `<span class="hora">${x.h}</span>` : ''}</div>`;
}
function caixaAgenda() {
  const links = linksDaAgenda(), a = agenda?.quais === links.join('|') ? agenda : null;
  const form = (rotulo, botao) => `<form data-f="agenda"><label class="rotulo">${rotulo}<input class="campo" name="link" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="webcal://"></label><p class="erro" id="erro-agenda" role="alert"></p><button class="botao${links.length ? ' leve' : ''}">${botao}</button></form>`;
  if (!links.length) return `<p>O app mostra seus compromissos na tela Hoje e no aviso da manhã. No iPhone:</p>
    <ol><li>No app Calendário, abra a lista de calendários.</li><li>Toque no botão de informações ao lado do calendário do iCloud.</li><li>Ligue Calendário Público, toque em Compartilhar Link e copie.</li></ol>
    <p>Quem tiver esse link vê tudo o que está nesse calendário. Se houver algo íntimo nele, crie outro só para compromissos.</p>
    ${form('Link do calendário', 'Conectar')}`;
  let hora = null;
  for (let k = 0; a && k <= 30 && !hora; k++) hora = Regras.compromissos(estado, Regras.somar(hoje, k)).find((x) => k || !x.h || x.h >= horaAgora());
  const texto = buscandoAgenda || !a ? 'Buscando seus compromissos…' : a.erro ? '<span class="erro">Não consegui ler a agenda agora. Tento de novo daqui a pouco.</span>'
    : hora ? `<b>Próximo: ${esc(hora.t)}</b>${hora.d === hoje ? 'Hoje' : `${DIAS[Regras.diaSemana(hora.d)].replace(/^./, (c) => c.toUpperCase())}, ${dataCurta(hora.d)}`}${hora.h ? `, às ${hora.h}` : ''}.` : 'Nenhum compromisso nos próximos 30 dias.';
  const linhaCal = (_, k) => { const c = a?.cals[k], n = a ? a.eventos.filter((x) => x.c === k).length : 0;
    return `<div class="calendario"><p><b>${esc(c?.nome || `Calendário ${k + 1}`)}</b>${!c ? 'Conectando…' : c.erro === 'SUMIU' ? '<span class="erro">O iCloud não abre mais esse link. Veja se o Calendário Público continua ligado.</span>' : c.erro ? '<span class="erro">Sem resposta agora. Tento de novo daqui a pouco.</span>' : n ? `${n} nos próximos 30 dias` : 'Nada nos próximos 30 dias'}</p><button type="button" class="trocar" data-a="tirarAgenda" data-id="${k}" aria-label="Remover ${esc(c?.nome || `calendário ${k + 1}`)}">Remover</button></div>`; };
  return `<p>${texto}</p>${links.map(linhaCal).join('')}<button type="button" class="botao leve" data-a="lerAgenda"${buscandoAgenda ? ' disabled' : ''}>Atualizar</button>${links.length < Regras.MAX_AGENDAS ? form('Adicionar outro calendário', 'Adicionar') : ''}`;
}
/** A chance de chuva na ida e na volta. */
function chuva(x) {
  if (dia < hoje) return '';
  if (!Regras.usaClima(estado)) return '<button type="button" class="trocar" data-a="trabalho">Escolher o caminho pela chuva</button>';
  if (x.chuvaIda === null) return estado.clima ? '' : '<p class="chuva">Sem previsão do tempo agora.</p>';
  const ida = x.chuvaIda >= Regras.CHUVA, volta = x.chuvaVolta >= Regras.CHUVA;
  return `<p class="chuva"><b>${ida && volta ? 'Chuva provável na ida e na volta' : ida ? 'Chuva provável na ida' : volta ? 'Chuva provável na volta: leve guarda-chuva' : 'Chuva pouco provável'}</b>Chance de ${x.chuvaIda}% na ida${x.chuvaVolta === null ? '' : ` e de ${x.chuvaVolta}% na volta`}.</p>`;
}
/** O tipo do dia: trabalho, com os caminhos e a hora de sair, ou folga. */
function gavetaDia() {
  const t = estado.ajustes.trabalho;
  if (!Regras.temTrabalho(estado)) return dia === hoje ? gaveta('dia', 'sair', 'Você trabalha em dias fixos?', 'O app separa trabalho de folga', '<button type="button" class="botao leve" data-a="trabalho">Contar meus horários</button>') : '';
  const x = Regras.expediente(estado, dia), agora = horaAgora(), fer = Regras.feriado(estado, dia);
  const trocar = `<button type="button" class="trocar" data-a="expediente">${x ? 'É folga neste dia' : 'Vou trabalhar neste dia'}</button>`;
  if (!x) return gaveta('dia', 'casa', fer && !fer.facultativo ? 'Feriado: ' + esc(fer.nome) : 'Folga', dia === hoje ? 'O dia é seu' : 'Dia livre', `<p>Uma coisa que te faça bem já conta.</p>${trocar}`);
  const encaixe = dia >= hoje && Regras.sugestoes(estado, hoje).find((s) => s.tipo === 'encaixe');
  const escolhida = estado.diario.get(dia)?.rota, semTempo = t.rotas.some((r) => !r.min), saiu = estado.diario.get(dia)?.saiu;
  const caminho = (r) => {
    const s = Regras.sairAs(estado, r), passou = dia === hoje && s && minutosDe(agora) > minutosDe(s) + Regras.tolerancia(estado) && agora < x.entra;
    const deChuva = r.chuva && x.chuvaIda >= Regras.CHUVA;
    const info = [s && (passou ? `era para sair até ${s}` : `sair até ${s}`), r.pe && `${r.pe} min a pé`].filter(Boolean).join(', ');
    return `<button type="button" data-a="rota" data-id="${esc(r.id)}" aria-pressed="${r.id === escolhida}"${!escolhida && r.id === x.rota?.id ? ' class="indicado"' : ''}${dia > hoje ? ' disabled' : ''}><b>${esc(r.nome)}</b>${info || r.preferida || deChuva ? `<small>${[info, !escolhida && (deChuva ? 'melhor com chuva' : r.preferida && 'seu preferido')].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase())}</small>` : ''}</button>`;
  };
  const botaoSair = saida(x), antes = dia > hoje || (dia === hoje && agora < x.entra), molhado = [x.chuvaIda >= Regras.CHUVA && 'ida', x.chuvaVolta >= Regras.CHUVA && 'volta'].filter(Boolean).join(' e na ');
  const sub = [saiu ? `saiu às ${saiu}` : antes && x.sair ? `sair até ${x.sair}` : x.chega ? `em casa perto das ${x.chega}` : '', dia >= hoje && molhado && `chuva na ${molhado}`].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase());
  return gaveta('dia', 'sair', `Trabalho, ${x.entra} às ${x.sai}`, sub, `${x.chega ? `<p>${x.chegaDe !== x.chega ? `Em casa entre ${x.chegaDe} e ${x.chega}.` : `Em casa perto das ${x.chega}.`}</p>` : ''}
    ${fer?.facultativo ? `<p class="chuva"><b>${esc(fer.nome)}</b>É ponto facultativo: se a sua empresa folgar, toque em "É folga neste dia".</p>` : ''}${botaoSair}${encaixe ? `<div class="encaixe"><p>"${esc(encaixe.item.nome)}" às ${encaixe.antes} cai ${encaixe.ida ? 'quando você já saiu para o trabalho' : 'antes de você chegar em casa'}.</p><button type="button" class="botao leve" data-a="encaixar" data-id="${esc(encaixe.item.id)}">Usar ${encaixe.mudanca.horaTrab} nos dias de trabalho</button><button type="button" class="trocar" data-a="manter" data-id="${esc(encaixe.item.id)}">Deixar às ${encaixe.antes}</button></div>` : ''}
    ${chuva(x)}${t.rotas.length ? `<div class="caminhos" role="group" aria-label="Caminho de ida">${t.rotas.map(caminho).join('')}</div>` : ''}
    ${semTempo ? '<button type="button" class="trocar" data-a="trabalho">Dizer quanto tempo cada caminho leva</button>' : ''}${trocar}`, botaoSair.startsWith('<button'));
}

const alternar = () => `<div class="segmento">${[['nivel', 'Nível'], ['diario', 'Diário'], ['relatorio', 'Semana'], ['adiados', 'Adiados']].map(([a, t]) => `<button type="button" data-a="aba" data-id="${a}" aria-pressed="${a === aba}">${t}</button>`).join('')}</div>`;
const pct = (x) => Math.round(x * 100) + '%';
const umaCasa = (x) => x.toFixed(1).replace('.', ',');
const noDia = (w) => (w % 6 ? 'na ' : 'no ') + DIAS[w];

/** Cada sugestão traz o motivo (os números) e a ideia da TCC por trás. */
const SUGESTOES = {
  folgas: (s) => ['Plano realista', `Deixar "${s.item.nome}" só para as folgas`, `Nos dias de trabalho foram ${s.noTrab.join(' de ')}. Nas folgas, ${s.naFolga.join(' de ')}. Assim a folga ganha um plano, e a semana pesa menos.`, 'Só nas folgas'],
  encaixe: (s) => ['Encaixar no dia real', `Nos dias de trabalho, "${s.item.nome}" às ${s.mudanca.horaTrab}`, `${s.ida ? `Às ${s.antes} você já saiu para o trabalho. Às ${s.mudanca.horaTrab} ainda está em casa.` : `Às ${s.antes} você ainda está no trabalho ou no caminho. Às ${s.mudanca.horaTrab} já costuma estar em casa.`}${s.item.hora ? ` Nas folgas, continua às ${s.item.hora}.` : ''}`, `Usar ${s.mudanca.horaTrab}`],
  dias: (s) => ['Plano realista', `Tirar ${DIAS[s.dia]} de "${s.item.nome}"`, `Você não fez nenhuma das últimas ${s.vezesDia} vezes ${noDia(s.dia)}, mas nos outros dias vai bem. Um plano que cabe na semana gera menos culpa.`, 'Tirar esse dia'],
  ancora: (s) => ['Hábito junto de hábito', `Fazer "${s.item.nome}" junto de "${s.ancora.nome}"`, `"${s.ancora.nome}" já é firme na sua rotina. Grudar um hábito difícil em um fácil ajuda a começar. O lembrete iria para ${s.mudanca.hora}.`, `Testar às ${s.mudanca.hora}`],
  menor: (s) => ['Do real ao ideal', `"${s.item.nome}" não está cabendo`, `${s.caiu ? 'Não aconteceu nas últimas 3 vezes.' : `Foram ${s.feitos} de ${s.vezes} vezes nas últimas duas semanas.`} O ideal continua guardado. O que cabe agora?`, 'Diminuir'],
  baixar: (s) => ['Do real ao ideal', `"${s.item.nome}" não está cabendo`, `${s.caiu ? `Não chegou a ${s.min} páginas nas últimas 3 vezes.` : `Foram ${s.feitos} de ${s.vezes} vezes nas últimas duas semanas.`} O ideal continua em ${Regras.paginasDe(s.item)}. O que cabe agora?`, `Mínimo de ${s.mudanca.minimo}`],
  subir: (s) => ['Do real ao ideal', `"${s.item.nome}" está firme`, `Você passou de ${s.min} páginas nas últimas 5 vezes. Dá para subir um pouco, rumo a ${Regras.paginasDe(s.item)}.`, `Mínimo de ${s.mudanca.minimo}`],
  voltar: (s) => ['Do real ao ideal', `"${s.item.nome}" está firme`, `Você fez as últimas 5 vezes na versão menor: ${s.item.menor.texto}. Já dá para chegar mais perto do ideal.`, 'Voltar ao ideal'],
  hora: (s) => ['Seguir o que já funciona', `Lembrar de "${s.item.nome}" às ${s.hora}`, s.item.hora ? `O lembrete é às ${s.item.hora}, mas você costuma fazer perto das ${s.hora}.` : `Você costuma fazer perto das ${s.hora}, e ainda não há lembrete.`, `Usar ${s.hora}`],
  avancar: (s) => ['Próximo passo', `Crescer um pouco em "${s.item.nome}"`, `Foram ${s.feitos} de ${s.vezes} nas últimas duas semanas. Se fizer sentido, aumente só um pouco. Manter como está também vale.`, 'Ajustar'],
};
let listaSugestoes = [], semanaRel = 0;

const acharSugestao = (id) => Regras.sugestoes(estado, hoje).find((s) => s.id === id);
function cartaoSugestao(s) {
  const [ideia, titulo, porque, acao] = SUGESTOES[s.tipo](s);
  const b = (a, t, leve = ' leve') => `<button type="button" class="botao${leve}" data-a="${a}" data-id="${esc(s.id)}">${t}</button>`;
  return `<div class="caixa sugestao"><p><small>${ideia}</small><b>${esc(titulo)}</b>${esc(porque)}</p><div class="par">${b('aceitar', acao, '')}${['menor', 'baixar'].includes(s.tipo) ? b('outraHora', 'Outro horário') + b('pausar', 'Pausar 7 dias') : s.tipo === 'voltar' ? b('diminuir', 'Aumentar um pouco') : ''}${b('dispensar', 'Agora não')}</div></div>`;
}

/** Trabalho e folga lado a lado, e como foram os dias de cada caminho. */
/** Folhas que são uma lista de passos com minutos. */
const DE_PASSOS = ['manhaTrab', 'noiteTrab', 'manhaSab', 'noiteDom'];
const minutosTexto = (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)}h${n % 60 ? dois(n % 60) : ''}`);
/** A conta da manhã em uma frase: serve para o cartão e para a folha de passos. */
function folgaTexto(c, limite, tolera) {
  if (c.folga === null) return '';
  if (c.folga < 0 && -c.folga <= tolera) return `Passa ${minutosTexto(-c.folga)} da saída, às ${limite}, dentro da sua tolerância de ${tolera} min.`;
  return c.folga > 0 ? `Sobram ${minutosTexto(c.folga)} até a saída, às ${limite}.` : c.folga < 0 ? `<span class="erro">Passa ${minutosTexto(-c.folga)} da saída, às ${limite}.</span>` : `Termina em cima da saída, às ${limite}, sem nenhuma folga.`;
}
const passoFeito = (p) => !!p.marca && p.marca !== '-';
/** A hora do passo: tocar abre o ajuste dos minutos ou, depois de marcado, o da hora em que foi feito. */
function horaDoPasso(p, qual, vale = '') {
  const h = vale || (eHora(p.marca) ? p.marca : p.em);
  return p.ligado === 'registro' || (dia < hoje && !passoFeito(p)) ? `<span class="hora">${h}</span>` : `<button type="button" class="hora" data-a="ajustarPasso" data-id="${esc(p.id)}" data-lista="${qual}" aria-label="Ajustar ${esc(p.nome)}, ${h}"><i>${h}</i></button>`;
}
/** A manhã ou a noite que está acontecendo agora: fica aberta no topo do checklist. */
function vivas() {
  if (dia !== hoje) return { manha: false, noite: false };
  const h = horaAgora(), m = Regras.manhaDoDia(estado, hoje), n = Regras.noiteDoDia(estado, hoje), falta = (x) => !!x && !x.fora && x.feitos < x.passos.length;
  return { manha: falta(m) && h < m.entra, noite: falta(n) && h >= n.sai };
}
/** Como está a manhã, em uma frase, e os botões dela. Os passos ficam na lista do dia. */
function resumoManha() {
  if (Regras.trabalha(estado, dia) && !estado.ajustes.manhaTrab) return dia < hoje ? null : { frase: '<b>Manhã antes do trabalho</b>Conte os passos e quanto tempo cada um leva. O app diz se cabe até a hora de sair.', botoes: ['<button type="button" class="botao leve" data-a="manhaTrab">Montar minha manhã</button>'] };
  const agora = horaAgora(), vivo = dia === hoje && !estado.diario.get(dia)?.saiu, m = Regras.manhaDoDia(estado, dia, vivo ? agora : '');
  if (!m) return null;
  if (m.fora) return { frase: '<b>Manhã fora de casa</b>Você disse que dormiria fora, então os passos da manhã não contam.', botoes: [] };
  const total = m.passos.length, pronto = m.feitos === total, aberta = dia > hoje || (dia === hoje && agora < m.entra), atraso = m.limite ? minutosDe(m.previsto) - minutosDe(m.limite) : 0, tolera = Regras.tolerancia(estado);
  const duracao = `${minutosTexto(m.passos.reduce((s, p) => s + p.min, 0))} no total, sem hora para sair.`;
  const comp = m.comp && (m.comp.sair === m.comp.h ? `${esc(m.comp.t)} às ${m.comp.h}${m.comp.onde === 'casa' ? ', em casa' : ''}.` : `${esc(m.comp.t)} às ${m.comp.h}: saia até as ${m.comp.sair}.`);
  const frase = comp && aberta ? (pronto ? `Tudo pronto. ${comp}` : atraso > 0 ? `${comp} <span class="erro">A lista passa ${minutosTexto(atraso)} disso.</span>` : m.livre ? `${comp} Dá para desenhar ${minutosTexto(m.livre.min)}.` : comp) : !m.limite || comp ? (pronto ? 'Tudo pronto. O resto do dia é seu.' : dia > hoje ? duracao : !aberta ? `${m.feitos} de ${total} passos.` : vivo && (m.feitos || agora > m.acorda) ? `No ritmo de agora, você termina às ${m.previsto}.` : duracao) : dia > hoje ? folgaTexto(m, m.limite, tolera) : pronto ? 'Tudo pronto.' : vivo && aberta && (m.feitos || agora > m.acorda)
    ? (atraso > 0 && atraso <= tolera ? `No ritmo de agora, você fica pronto às ${m.previsto}, dentro da sua tolerância.` : atraso > 0 ? `<span class="erro">No ritmo de agora, você fica pronto às ${m.previsto}, ${minutosTexto(atraso)} depois da saída.</span>` : `No ritmo de agora, você fica pronto às ${m.previsto}. A saída é às ${m.limite}.`) : aberta ? folgaTexto(m, m.limite, tolera) : `${m.feitos} de ${total} passos.`;
  return { frase: aberta ? `<b>${m.acorda} às ${m.fim}</b>${frase}` : '', botoes: [dia <= hoje && !pronto ? '<button type="button" class="botao leve" data-a="manhaPronta">Fiz tudo</button>' : '', `<button type="button" class="botao leve" data-a="${m.qual}">Ajustar passos</button>`] };
}
/** A conta da noite em uma frase. */
const folgaNoite = (folga, dorme) => (folga > 0 ? `Sobram ${minutosTexto(folga)} até apagar a luz, às ${dorme}.` : folga < 0 ? `<span class="erro">Passa ${minutosTexto(-folga)} da hora de apagar a luz, às ${dorme}.</span>` : `Termina bem na hora de apagar a luz, às ${dorme}.`);
/** Como está a noite, contada de quando a pessoa chega. */
function resumoNoite() {
  const agora = horaAgora(), vivo = dia === hoje, n = Regras.noiteDoDia(estado, dia, vivo ? agora : '');
  if (!n) return null;
  if (n.fora) return { frase: '<b>Noite fora de casa</b>Você disse que vai dormir fora, então os passos da noite não contam.', botoes: [] };
  const total = n.passos.length, pronto = n.feitos === total, aberta = vivo && agora >= n.sai, andando = aberta && (n.chegou || n.feitos || agora > n.chega);
  const frase = pronto ? 'Tudo pronto. Bom descanso.' : dia < hoje ? `${n.feitos} de ${total} passos.` : n.livre ? `${andando ? 'No ritmo de agora, você' : 'Você'} tem ${minutosTexto(n.livre.min)} para "${esc(n.livre.nome)}", até as ${n.livre.ate}.` : andando ? `No ritmo de agora, você termina às ${n.previsto}. ${folgaNoite(n.sobra, n.dorme)}` : folgaNoite(n.folga, n.dorme);
  const contados = !pronto && dia >= hoje && n.comps.length ? ` Já contei ${n.comps.map((c) => `${esc(c.t)}, às ${c.h}`).join(' e ')}.` : '';
  const chegada = aberta && !pronto && !n.chegou && !n.fixa ? '<button type="button" class="botao largo" data-a="chegar">Cheguei em casa</button>' : '';
  const titulo = `<b>${n.fixa ? `A partir das ${n.chega}` : n.chegou ? `Você chegou às ${n.chegou}` : `Chegando às ${n.chega}`}</b>`;
  return { frase: dia < hoje ? '' : `${titulo}${frase}${contados}`, chegada, botoes: [dia <= hoje && n.passos.some((p) => !p.marca && p.ligado !== 'registro') && (dia < hoje || aberta) ? '<button type="button" class="botao leve" data-a="noitePronta">Fiz tudo</button>' : '', vivo && n.chegou ? '<button type="button" class="botao leve" data-a="chegar">Desmarcar chegada</button>' : '', `<button type="button" class="botao leve" data-a="${n.qual}">Ajustar passos</button>`] };
}
/** O resultado dos passos que estão na folha, recalculado a cada mudança. */
function contaDaFolha(f = rascunho) {
  return contaDaLista(f);
}
function contaDaLista(rascunho) {
  if (rascunho.tipo === 'manhaSab') {
    const l = rascunho.passos.filter((p) => p.ligado && p.nome);
    return `<b>${rascunho.acorda} às ${Regras.contaManha(rascunho.acorda, l).fim}, ${minutosTexto(l.reduce((s, p) => s + p.min, 0))}.</b> Depois disso, o dia fica livre.`;
  }
  if (rascunho.tipo === 'noiteDom') {
    const { comeca, dorme, estica } = rascunho, c = Regras.contaNoite(comeca, rascunho.passos.filter((p) => p.ligado && p.nome), dorme, estica);
    return c.livre ? `<b>Começando às ${comeca}, ${minutosTexto(c.livre.min)} para "${esc(c.livre.nome)}",</b> até as ${c.livre.ate}.` : `<b>Começando às ${comeca}, pronto às ${c.fim}.</b> ${folgaNoite(c.folga, dorme)}`;
  }
  if (rascunho.tipo === 'noiteTrab') {
    const l = rascunho.passos.filter((p) => p.ligado && p.nome), { casaDe, casaAte, sai } = estado.ajustes.trabalho, tarde = casaAte || casaDe || Regras.expediente(estado, proximoTrabalho())?.chega || sai;
    const c = Regras.contaNoite(tarde, l, rascunho.dorme, rascunho.estica), cedo = casaDe && casaDe < tarde ? Regras.contaNoite(casaDe, l, rascunho.dorme, rascunho.estica) : null;
    if (c.livre) return `<b>Chegando às ${tarde}, ${minutosTexto(c.livre.min)} para "${esc(c.livre.nome)}",</b> até as ${c.livre.ate}.${cedo?.livre ? ` Chegando às ${casaDe}, ${minutosTexto(cedo.livre.min)}.` : ''}`;
    return `<b>Chegando às ${tarde}, pronto às ${c.fim}.</b> ${folgaNoite(c.folga, rascunho.dorme)}${cedo && cedo.folga > 0 ? ` Chegando às ${casaDe}, sobram ${minutosTexto(cedo.folga)}.` : ''}`;
  }
  const f = rascunho, l = f.passos.filter((p) => p.ligado && p.nome), rota = (estado.ajustes.trabalho.rotas || []).find((r) => r.preferida) || estado.ajustes.trabalho.rotas?.[0];
  const limite = Regras.sairAs(estado, rota) || estado.ajustes.trabalho.entra, c = Regras.contaManha(f.acorda, l, limite);
  return `<b>${f.acorda} às ${c.fim}, ${minutosTexto(l.reduce((s, p) => s + p.min, 0))}</b> ${folgaTexto(c, limite, f.tolera)}`;
}
const proximoTrabalho = () => [0, 1, 2, 3, 4, 5, 6].map((k) => Regras.somar(hoje, k)).find((d) => Regras.trabalha(estado, d)) || hoje;
/** Quanto a pessoa dorme com os horários da noite e da manhã; sem os dois, a hora de apagar a luz para 7 horas. */
function sonoTexto(dorme, acorda) {
  const s = dorme && acorda ? Regras.sono(dorme, acorda) : 0, cama = acorda ? (minutosDe(acorda) - 420 + 1440) % 1440 : 0, sete = `${dois(Math.floor(cama / 60))}:${dois(cama % 60)}`;
  return !acorda ? '' : !dorme ? `Para dormir 7 horas, apague a luz até ${sete}.` : `Da luz apagada às ${dorme} até as ${acorda}, são ${minutosTexto(s)} de sono.${s < 420 ? ` Para 7 horas, seria às ${sete}.` : ''}`;
}
const opcoesEstica = (f) => opcoes([['', 'Ninguém, deixar livre'], ...f.passos.filter((p) => p.ligado && p.nome).map((p) => [p.id, esc(p.nome)])], f.estica || '');
/** A frase do sono na folha: junta a noite que está sendo editada com a manhã seguinte, ou o contrário. */
const sonoDaFolha = (f) => (f.tipo.startsWith('noite') ? sonoTexto(f.dorme, estado.ajustes.manhaTrab?.acorda) : sonoTexto(estado.ajustes.noiteTrab?.dorme, f.acorda));
function folhaPassos(f) {
  const noite = f.tipo.startsWith('noite'), domingo = f.tipo === 'noiteDom', real = Regras.temposReais(estado, hoje, f.tipo);
  return `<form data-f="salvar-passos"${maisPassos ? '' : ' class="curta"'}>${cabeca({ manhaTrab: 'Manhã', noiteTrab: 'Noite', manhaSab: 'Sábado', noiteDom: 'Domingo' }[f.tipo])}
    ${noite ? `${domingo ? `<label class="rotulo">Começar às<input class="campo" type="time" name="comeca" value="${f.comeca}" required></label>` : ''}<label class="rotulo">Apagar a luz às<input class="campo" type="time" name="dorme" value="${f.dorme}" required></label>
    <p class="legenda" id="m-sono">${sonoDaFolha(f)}</p>
    <p class="legenda">${domingo ? 'Os passos contam da hora de começar.' : 'Os passos contam de quando você chega em casa.'} "Desenhar" e "Registro" se marcam sozinhos quando você desenha ou registra a noite.</p>
    <label class="rotulo">Dar o tempo que sobrar para<select class="campo" name="estica">${opcoesEstica(f)}</select></label>
    <p class="legenda">Os minutos desse passo viram o mínimo.</p>` : `<label class="rotulo">Acordar às<input class="campo" type="time" name="acorda" id="m-acorda" value="${f.acorda}" required></label>
    <p class="legenda" id="m-sono">${sonoDaFolha(f)}</p>
    ${f.tipo === 'manhaSab' ? `<label class="rotulo">Com compromisso fora de casa, sair antes<select class="campo" name="antes">${opcoes([15, 30, 45, 60, 90, 120].map((n) => [n, minutosTexto(n)]), f.antes || 60)}</select></label>
    <p class="legenda">Para mudar um só, toque nele em Compromissos. "Desenhar" encurta para caber.</p>` : `<label class="rotulo">Posso passar da hora de sair até<select class="campo" name="tolera">${opcoes([0, 5, 10, 15, 20, 30].map((n) => [n, n ? n + ' minutos' : 'Nada']), f.tolera)}</select></label>`}`}
    ${f.passos.map((p, k) => `<fieldset class="passo${p.ligado ? '' : ' desligado'}"><legend class="so-leitor">Passo ${k + 1}</legend>
      <div class="passo-linha"><input class="campo" name="p-nome-${k}" maxlength="40" autocomplete="off" aria-label="Nome do passo ${k + 1}" value="${esc(p.nome)}" placeholder="Ex.: Tomar banho"><input class="campo" type="number" inputmode="numeric" min="1" max="180" name="p-min-${k}" aria-label="Minutos do passo ${k + 1}" value="${p.min || ''}"><span>min</span></div>
      ${real[p.id] && real[p.id].min !== p.min && p.id !== f.estica ? `<p class="legenda">Na prática, ${real[p.id].min} min (${real[p.id].vezes} medidas). <button type="button" class="usar" data-a="usarReal" data-id="${k}">Usar</button></p>` : ''}
      <div class="passo-linha passo-opcoes"><label class="ficha"><input type="checkbox" name="p-liga-${k}"${p.ligado ? ' checked' : ''}>Fazer</label><label class="ficha"><input type="checkbox" name="p-se-${k}"${p.sePrecisar ? ' checked' : ''}>Se precisar</label><span class="vao"></span>
        <button type="button" data-a="subirPasso" data-id="${k}" aria-label="Subir ${esc(p.nome)}"${k ? '' : ' disabled'}>${svg('sobe')}</button><button type="button" data-a="descerPasso" data-id="${k}" aria-label="Descer ${esc(p.nome)}"${k < f.passos.length - 1 ? '' : ' disabled'}>${svg('desce')}</button><button type="button" class="lixo" data-a="tirarPasso" data-id="${k}" aria-label="Tirar ${esc(p.nome)}">${svg('lixo')}</button></div></fieldset>`).join('')}
    <button type="button" class="trocar" data-a="opcoesPassos" aria-expanded="${maisPassos}">${maisPassos ? 'Esconder as opções' : 'Mudar a ordem, desligar ou tirar passos'}</button>
    ${f.passos.length < 12 ? '<button type="button" class="botao leve largo" data-a="maisPasso">Adicionar passo</button>' : ''}
    <div class="rodape"><p id="m-conta" role="status">${contaDaFolha()}</p><p class="erro" id="f-erro" role="alert"></p><button class="botao">Salvar</button></div></form>`;
}
function trabalhoEFolga(r) {
  const n = (x) => (x === null ? '–' : umaCasa(x)), K = Object.entries(Regras.MEDIDAS), t = r.tipos;
  return `${t ? `<h2>Trabalho e folga</h2><div class="carta"><div class="caixa"><table class="tabela dupla-col"><caption>Últimas quatro semanas</caption><thead><tr><td></td><th scope="col">Trabalho</th><th scope="col">Folga</th></tr></thead><tbody>
      <tr><th scope="row">Rotina feita</th><td>${pct(t.trabalho.feito)}</td><td>${pct(t.folga.feito)}</td></tr>${K.filter(([k]) => t.trabalho.medias[k] !== null || t.folga.medias[k] !== null).map(([k, nome]) => `<tr><th scope="row">${nome}</th><td>${n(t.trabalho.medias[k])}</td><td>${n(t.folga.medias[k])}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
    ${r.saidas ? `<h2>Saída de casa</h2><div class="carta"><div class="caixa"><p><b>${r.saidas.noHorario} de ${r.saidas.vezes} no horário</b>${r.saidas.atraso ? `Você costuma sair ${r.saidas.atraso} min depois do combinado.` : 'Você costuma sair na hora.'} ${r.saidas.vezes < 5 ? 'Com 5 saídas marcadas, os avisos começam a se ajustar.' : r.saidas.atraso ? 'Os avisos já tocam mais cedo por isso.' : ''}</p></div></div>` : ''}
    ${r.rotas.length ? `<h2>Caminhos</h2>${carta(r.rotas.map((x) => `<div class="linha"><div class="abrir"><b>${esc(x.rota.nome)}</b><small>${x.medias.ansiedade !== null && x.medias.felicidade !== null ? `Nesses dias: felicidade ${n(x.medias.felicidade)}, ansiedade ${n(x.medias.ansiedade)}` : 'Sem notas nesses dias'}</small></div><span class="hora">${x.dias}x</span></div>`))}` : ''}`;
}

/** As escalas na semana, e os textos do jeito que a pessoa escreveu. */
function escalasDaSemana(r) {
  const M = Regras.MOMENTOS, K = Object.entries(Regras.MEDIDAS), QUANDO = { manha: 'de manhã', tarde: 'à tarde', noite: 'à noite' }, com = r.diarios.filter((d) => M.some((m) => d.momentos?.[m]));
  if (!com.length) return `<h2>Emoções</h2><div class="carta"><p class="vazio">Registre de manhã, à tarde e à noite, na tela Hoje. O que você sentiu aparece aqui.</p></div>`;
  const num = (n) => (n == null ? '–' : umaCasa(n).replace(',0', '')), dias = com.filter((d) => K.some(([k]) => d.medias[k] !== null));
  const sete = Array.from({ length: 7 }, (_, k) => Regras.somar(r.inicio, k));
  const detalhe = (x) => {
    const p = M.filter((m) => x.por[m] !== null).sort((a, b) => x.por[b] - x.por[a]);
    return [x.antes !== null && `Antes ${umaCasa(x.antes)}`, p.length > 1 && x.por[p[0]] - x.por[p[1]] >= 1 && `mais alta ${QUANDO[p[0]]}`].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase());
  };
  const quem = (d, m) => `${CURTOS[Regras.diaSemana(d.data)]} ${+d.data.slice(8)}${m ? ', ' + MOMENTO[m][0].toLowerCase() : ''}`;
  const registros = com.flatMap((d) => M.filter((m) => d.momentos[m]).map((m) => [quem(d, m), d.momentos[m]]));
  return `${dias.length ? `<h2>Emoções</h2><p class="nota">Média da semana, de 0 (nada) a 10 (o máximo).</p>${carta(K.filter(([k]) => r.escalas[k].media !== null).map(([k, t]) => { const x = r.escalas[k], s = detalhe(x); return `<div class="linha"><div class="abrir"><b>${t}</b>${s ? `<small>${s}</small>` : ''}<i class="barra" style="--p:${x.media * 10}%"></i></div><span class="hora">${umaCasa(x.media)}</span></div>`; }))}
    <div class="carta"><div class="caixa"><table class="tabela"><caption>Média de cada dia</caption>
      <thead><tr><td></td>${sete.map((d) => `<th scope="col">${CURTOS[Regras.diaSemana(d)]}<br>${+d.slice(8)}</th>`).join('')}</tr></thead>
      <tbody>${K.map(([k, t]) => `<tr><th scope="row">${t}</th>${sete.map((d) => `<td>${num(estado.diario.get(d)?.medias[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : ''}
    <details class="feitas" data-d="escritos"${abertas.has('escritos') ? ' open' : ''}><summary>Todos os registros: ${registros.length}</summary><div class="carta">${registros.map(([t, x]) => `<div class="caixa"><p class="escrito"><b>${t}</b><small>${Regras.notasTexto(x)}</small>${esc(x.texto)}</p></div>`).join('')}</div></details>`;
}

/** Relatório de procrastinação: montado só com o que foi marcado, adiado e deixado para trás. */
function telaAdiados() {
  const p = Regras.procrastinacao(estado, hoje), total = p.noPrazo + p.comAtraso, um = p.paradas[0], vazio = !total && !um && !p.metas.total && !p.tarde.length;
  const ds = (n) => n + (n === 1 ? ' dia' : ' dias'), tempo = (m) => (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min');
  const padroes = [
    p.area && p.area[1] >= 2 && ['Onde você mais adia', `${AREAS[p.area[0]]}, com ${p.area[1]} tarefas paradas ou feitas com atraso.`],
    p.trava && ['O que mais aparece nesses dias', `${TRAVAS[p.trava[0]]}, em ${ds(p.trava[1])}.`],
    p.ansiedade && Math.abs(p.ansiedade.com - p.ansiedade.sem) >= 1 && ['Adiar e ansiedade', `Nos dias em que você adia, a ansiedade média é ${umaCasa(p.ansiedade.com)}. Nos outros, ${umaCasa(p.ansiedade.sem)}. ${p.ansiedade.com > p.ansiedade.sem ? 'As duas coisas aparecem juntas, mas isso não diz qual vem primeiro. É um bom assunto para a sua sessão.' : 'No seu caso, adiar não aparece junto de mais ansiedade.'}`],
    p.periodo && ['Quando você mais faz', `${{ manha: 'De manhã', tarde: 'À tarde', noite: 'À noite' }[p.periodo[0]]}, com ${pct(p.periodo[1])} do que você marca. Vale guardar esse período para o que costuma adiar.`],
  ].filter(Boolean);
  return `<section class="simples">${topo(hoje)}<h1 class="longo">Procrastinação</h1>${alternar()}<p class="nota">Últimas quatro semanas.</p>
    ${vazio ? '<div class="carta"><p class="vazio">Ainda não há o que analisar. Crie tarefas com data e metas do dia, e este relatório se monta conforme você faz ou adia.</p></div>' : `
    ${total ? `<div class="painel nivel"><h2>No prazo<strong>${p.noPrazo} de ${total}</strong></h2><i class="barra" style="--p:${(p.noPrazo / total) * 100}%"></i><p>${p.comAtraso ? `Quando atrasa, você termina em média ${ds(Math.round(p.mediaAtraso))} depois.` : 'Tudo o que você terminou foi no prazo.'}</p>${p.metas.total ? `<p>Metas do dia: ${p.metas.feitas} de ${p.metas.total} feitas.</p>` : ''}</div>` : p.metas.total ? `<div class="painel nivel"><h2>Metas do dia<strong>${p.metas.feitas} de ${p.metas.total}</strong></h2><i class="barra" style="--p:${(p.metas.feitas / p.metas.total) * 100}%"></i></div>` : ''}
    ${um ? `<h2>Primeiro passo</h2><div class="carta"><div class="caixa"><p><b>${esc(um.item.nome)}</b>Parada há ${ds(um.dias)}${um.vezes ? `, com a data mudada ${um.vezes === 1 ? 'uma vez' : um.vezes + ' vezes'}` : ''}. Adiar muitas vezes é fugir de um desconforto, não preguiça. Começar por 5 minutos costuma deixar mais leve.</p><div class="par"><button type="button" class="botao" data-a="cinco" data-id="${esc(um.item.id)}">5 minutos hoje</button><button type="button" class="botao leve" data-a="editar" data-id="${esc(um.item.id)}">Mudar a tarefa</button></div></div></div>` : ''}
    ${p.paradas.length > 1 ? `<h2>Paradas<span>${p.paradas.length}</span></h2>${carta(p.paradas.slice(0, 8).map((x) => linha(x.item, x.data, { detalhe: `Há ${ds(x.dias)}${x.vezes ? `, adiada ${x.vezes}x` : ''}` })))}` : ''}
    ${padroes.length ? `<h2>Padrões</h2><div class="carta">${padroes.map(([t, x]) => `<div class="caixa"><p><b>${t}</b>${x}</p></div>`).join('')}</div>` : ''}
    ${p.tarde.length ? `<h2>Começa tarde</h2>${carta(p.tarde.map((x) => `<div class="linha extrato"><b>${esc(x.item.nome)}</b><span class="depois">${tempo(x.minutos)} depois</span></div>`))}` : ''}`}
    <p class="nota rodape-rel">Montado pelo app com o que você marca. Quanto mais você registra, mais ele acerta.</p></section>`;
}

function refeicoesDaSemana(fim) {
  const r = Regras.refeicoes(estado, fim), faltou = r.total - r.feitos;
  return r.total ? `<h2>Refeições<span>${r.feitos} de ${r.total}</span></h2>${carta(r.itens.map((x) => `<div class="linha extrato"><b>${esc(x.item.nome)}</b><span class="hora">${x.feitos}/${x.total}</span></div>`))}<p class="nota">${faltou ? `${faltou} ${faltou === 1 ? 'refeição não feita' : 'refeições não feitas'} na semana.` : 'Nenhuma refeição pulada na semana.'}</p>` : '';
}
/** Uma sugestão por dia na tela Hoje. As outras esperam em Nível, Semana. */
function sugestaoDeHoje() {
  if (dia !== hoje || Object.values(estado.ajustes.dispensadas || {}).includes(hoje)) return null;
  const s = Regras.sugestoes(estado, hoje).find((x) => x.tipo !== 'avancar' && (x.tipo !== 'encaixe' || !Regras.trabalha(estado, hoje)));
  return s || null;
}
// ---------- relatório em PDF ----------
let pdfPronto = null;
const botaoPdf = (texto) => `<button type="button" class="botao leve largo com-icone" data-a="exportarPdf">${svg('exportar')}${texto}</button>`;
function folhaPdf(f) {
  if (!f.pronto && !f.erro) return `<form data-f="nome-pdf">${cabeca('Relatório em PDF')}${f.pedeNome ? `<label class="rotulo">Seu nome no relatório<input class="campo" name="nome" maxlength="80" required autocomplete="name" value="${esc(f.nome)}"></label><div class="rodape"><button class="botao">Continuar</button></div>` : '<p role="status">Montando as páginas…</p>'}</form>`;
  if (f.erro) return `<form>${cabeca('Relatório em PDF')}<p class="erro" role="alert">${esc(f.erro)}</p><div class="rodape"><button type="button" class="botao" data-a="exportarPdf">Tentar de novo</button></div></form>`;
  return `<form>${cabeca('Relatório em PDF')}<p>${esc(pdfPronto.periodo)}. Confira antes de enviar: ele leva o que você escreveu.</p>
    <div class="previas">${pdfPronto.previas.map((u, k) => `<img src="${u}" alt="Página ${k + 1} de ${pdfPronto.previas.length}">`).join('')}</div>
    <button type="button" class="trocar" data-a="nomePdf">Mudar o nome no relatório</button>
    <div class="rodape"><button type="button" class="botao" data-a="enviarPdf">${navigator.canShare?.({ files: [pdfPronto.arquivo] }) ? 'Compartilhar ou salvar' : 'Baixar o PDF'}</button></div></form>`;
}
async function montarPdf() {
  const f = rascunho; desenharFolha();
  try {
    await new Promise((ok) => setTimeout(ok, 60)); // deixa o "Montando" aparecer
    pdfPronto?.previas.forEach((u) => URL.revokeObjectURL(u));
    pdfPronto = await Pdf.relatorio({ estado, hoje, fim: Regras.somar(hoje, -1 - 7 * semanaRel), nome: estado.ajustes.nome || '', travas: TRAVAS }); f.pronto = true;
  } catch { f.erro = 'Não consegui montar o PDF agora.'; }
  if (rascunho === f && folha.open) { desenharFolha(); folha.scrollTop = 0; }
}
function telaRelatorio() {
  const fim = Regras.somar(hoje, -1 - 7 * semanaRel), r = Regras.relatorio(estado, fim), t = r.total ? r.feitos / r.total : 0, a = r.antes.total ? r.antes.feitos / r.antes.total : null;
  const atual = !semanaRel, dif = a === null ? 0 : Math.round((t - a) * 100), prim = r.funcionou[0], trava = r.travas[0];
  listaSugestoes = atual ? Regras.sugestoes(estado, hoje) : [];
  const amanha = Regras.somar(hoje, 1), prev = atual ? Regras.previsao(estado, amanha, hoje) : [];
  const nivelChance = (c) => (c === null ? ['', 'Ainda sem histórico'] : c >= 0.65 ? ['alta', 'Deve acontecer'] : c >= 0.4 ? ['media', 'Pode ir para os dois lados'] : ['baixa', 'Costuma falhar']);
  const item = (x) => `<div class="linha extrato"><b>${esc(x.item.nome)}</b><span class="hora">${x.feitos}/${x.total}</span></div>`;
  return `<section class="simples">${topo(hoje)}<h1 class="menor">Relatório</h1>${alternar()}
    <div class="semanas"><button type="button" data-a="semana" data-id="1" aria-label="Semana anterior"${semanaRel > 7 ? ' disabled' : ''}>${svg('antes')}</button><span>${dataCurta(r.inicio)} a ${dataCurta(r.fim)}</span><button type="button" data-a="semana" data-id="-1" aria-label="Próxima semana"${atual ? ' disabled' : ''}>${svg('depois')}</button></div>
    ${r.total || r.diarios.length ? botaoPdf('Exportar em PDF') : ''}
    ${r.total ? `<div class="painel nivel"><h2>Você fez<strong>${r.feitos} de ${r.total}</strong></h2><i class="barra" style="--p:${t * 100}%"></i>
      <p>${a === null ? 'Esta é a sua primeira semana com dados.' : Math.abs(dif) < 5 ? 'Um ritmo parecido com o da semana anterior.' : dif > 0 ? `Subiu ${dif} pontos em relação à semana anterior.` : `Caiu ${-dif} pontos em relação à semana anterior. Acontece; o que importa é o próximo passo.`}</p>
</div>` : '<div class="carta"><p class="vazio">Nada registrado nesta semana.</p></div>'}
    ${atual && Regras.precisaDeApoio(estado, hoje) ? APOIO : ''}
    ${escalasDaSemana(r)}
    ${refeicoesDaSemana(fim)}
    ${trabalhoEFolga(r)}
    ${r.funcionou.length ? `<h2>Funcionou</h2>${carta(r.funcionou.map(item))}` : ''}
    ${r.travou.length ? `<h2>Travou</h2>${carta(r.travou.map(item))}${trava ? `<p class="nota">O que mais atrapalhou: ${TRAVAS[trava[0]].toLowerCase()}, em ${trava[1]} ${trava[1] === 1 ? 'dia' : 'dias'}.</p>` : atual ? '<p class="nota">Marque o que atrapalhou no fim da tela Hoje, e as causas aparecem aqui.</p>' : ''}` : ''}
    ${r.ligacao ? `<h2>O que ajuda</h2><div class="carta"><div class="caixa"><p><b>"${esc(r.ligacao.item.nome)}" anda junto com ${r.ligacao.medida === 'felicidade' ? 'mais' : 'menos'} ${r.ligacao.medida}</b>Nos dias em que você faz, a média é ${umaCasa(r.ligacao.com)}. Nos outros, ${umaCasa(r.ligacao.sem)}. Não prova a causa, mas em um dia ruim vale começar por aí, mesmo sem vontade.</p></div></div>` : ''}
    ${r.pensamentos.length ? `<h2>Pensamentos</h2><p class="nota">${r.feitos ? `Para comparar com os fatos: nesta semana você fez ${r.feitos} ${r.feitos === 1 ? 'coisa' : 'coisas'}${prim ? `, e "${esc(prim.item.nome)}" ${prim.feitos} de ${prim.total} vezes` : ''}.` : 'Uma semana parada é um dado, não uma sentença sobre você.'}</p>
      <div class="carta">${r.pensamentos.map((d) => `<div class="caixa"><p class="escrito"><b>${CURTOS[Regras.diaSemana(d.data)]} ${+d.data.slice(8)}</b>${esc(d.pensamento)}</p>${d.alternativa ? `<p class="escrito"><small>O que você diria a um amigo</small>${esc(d.alternativa)}</p>` : ''}</div>`).join('')}</div>` : ''}
    ${atual ? `<h2>Para testar</h2>${listaSugestoes.length ? `<p class="nota">Teste uma coisa por vez e veja na semana que vem se ajudou.</p><div class="carta">${listaSugestoes.map((s) => cartaoSugestao(s)).join('')}</div>` : '<div class="carta"><p class="vazio">Nenhuma sugestão por enquanto. Elas aparecem conforme você marca a rotina, geralmente a partir da segunda semana.</p></div>'}
    <h2>Amanhã</h2>${prev.length ? `<p class="nota">${Regras.temTrabalho(estado) ? (Regras.trabalha(estado, amanha) ? 'Dia de trabalho. ' : Regras.feriado(estado, amanha) ? `Feriado: ${esc(Regras.feriado(estado, amanha).nome)}. ` : 'Folga. ') : ''}A previsão aprende com o que você marca. É uma tendência, não uma regra.</p>${carta(prev.map((x) => { const [c, txt] = nivelChance(x.chance); return `<div class="linha"><button type="button" class="abrir" data-a="editar" data-id="${esc(x.item.id)}"><b>${esc(x.item.nome)}</b><small>${txt}${x.habitual && x.hora ? ', no horário de costume' : ''}</small>${c ? `<i class="barra" style="--p:${pct(x.chance)}"></i>` : ''}</button>${x.hora ? `<span class="hora">${x.hora}</span>` : ''}</div>`; }))}` : '<div class="carta"><p class="vazio">Nada marcado para amanhã.</p></div>'}` : ''}
    <p class="nota rodape-rel">Inspirado em ideias da terapia cognitivo-comportamental (TCC). Serve para você se observar e levar para as suas sessões.</p></section>`;
}

function telaNivel() {
  const j = Regras.jogo(estado, hoje), X = Regras.XP, P = Regras.PERDA, partes = [...Object.entries(AREAS).map(([k, n]) => [n, j.areas[k]]), ['Dias completos', j.completos]], maior = Math.max(1, ...partes.map(([, v]) => v));
  const conta = (n, v, cor) => `<li><span>${esc(n)}</span><b${cor ? ' class="perda"' : ''}>${cor ? '−' : '+'}${v}</b></li>`;
  const diaDe = (d) => {
    const q = maiuscula(quando(d.data)), faltou = d.data < hoje ? Regras.perdasDoDia(estado, d.data) : [], soma = faltou.reduce((s, x) => s + x.v, 0);
    const aviso = d.perda < soma ? (d.poupado ? `Seu nível está protegido, então o dia tirou ${d.perda || 'zero'} em vez de ${Math.min(soma, P.teto)}.` : `Um dia tira no máximo ${P.teto}.`) : '';
    const resumo = `<b>${q}</b>${d.perda ? `<span class="perda">−${d.perda}</span>` : ''}<span class="hora">+${d.ganho}</span>`;
    return d.ganhos.length || faltou.length ? `<details class="dia-xp" data-d="xp-${d.data}"${abertas.has('xp-' + d.data) ? ' open' : ''}><summary>${resumo}</summary><ul>${d.ganhos.map((x) => conta(x.nome, x.v)).join('')}${faltou.map((x) => conta(x.nome, x.v, true)).join('')}</ul>${aviso ? `<p class="legenda">${aviso}</p>` : ''}</details>` : `<div class="linha extrato">${resumo}</div>`;
  };
  return `<section class="simples">${topo(hoje)}<h1>Nível ${j.nivel}</h1>${alternar()}
    ${quadroPersonagem(j)}
    <div class="painel nivel"><h2>${j.titulo}<strong>${j.noNivel} de ${j.custo} XP</strong></h2>${barra(j)}<p>Faltam ${j.custo - j.noNivel} XP para o nível ${j.nivel + 1}.</p>
      <div class="dupla"><p><strong>${j.seguidos}</strong>${j.seguidos === 1 ? 'dia seguido' : 'dias seguidos'} desenhando</p><p><strong>${j.recorde}</strong>${j.recorde === 1 ? 'dia' : 'dias'}, o seu recorde</p></div></div>
    ${pontosDeAtencao()}
    <h2>Últimos dias</h2><p class="nota">Toque em um dia para ver a conta.</p>${carta(j.dias.slice(-7).reverse().map(diaDe))}
    <h2>De onde vem seu XP</h2><div class="carta"><div class="caixa">${partes.map(([n, v]) => `<div class="area"><b>${n}</b><span>${v} XP</span><i class="barra" style="--p:${(v / maior) * 100}%"></i></div>`).join('')}</div>
      <div class="caixa soma"><p><span>Você ganhou</span><b>+${j.ganhou}</b></p><p><span>Perdeu</span><b>−${j.perdeu}</b></p><p><span>Total até hoje</span><b>${j.xp} XP</b></p></div></div>
    <details class="feitas regras-xp" data-d="regras"${abertas.has('regras') ? ' open' : ''}><summary>Como o XP funciona</summary><div class="carta"><div class="caixa regras">
      <p><b>Você ganha</b>Desenhar: ${X.desenho} XP, e mais ${X.passo} por dia seguido, até ${Regras.xpDesenho(99)}. Meta: ${X.meta}. Tarefa: ${X.tarefa}, ou ${X.tarde} se atrasar. Rotina: ${X.rotina}, e mais ${X.bonus} nos dias de bônus. Passo da manhã ou da noite: ${X.manha}. Todas as rotinas, tarefas e metas do dia: mais ${X.completo}.</p>
      <p><b>Pela metade também conta</b>Água e leitura valem pela parte que você fez. Beber 3 de 5 garrafas rende ${Math.round(X.rotina * 0.6)} XP e tira só ${Math.round(P.item * 0.4)}.</p>
      <p><b>Você perde</b>Dia sem desenhar: ${P.desenho} XP, e a sequência volta a zero. Rotina, tarefa ou meta que ficou para trás: ${P.item} cada.</p>
      <p><b>O limite</b>Um dia ruim tira no máximo ${P.teto} XP. Nível conquistado nunca se perde, e o recorde fica guardado.</p></div></div></details></section>`;
}

function miniPersonagem(j) {
  // O estado é o de agora: nos outros dias ele fica na pose padrão, sem sair do lugar.
  const { titulo, imagens } = dia === hoje ? lerPersonagem(j) : { titulo: '', imagens: `<img src="personagem/normal.svg" alt="">` };
  return `<button type="button" class="palco mini" data-a="aba" data-id="nivel" aria-label="Seu personagem${titulo && ' está ' + titulo}. Ver nível">${imagens}</button>`;
}

const linhaDentes = ({ momento: per, marca: m, ok }) => `<div class="linha${ok ? ' feita' : ''}">${peca({ tema: 'dentes' })}<div class="abrir"><b>Escovar os dentes</b><small>${per === 'manha' ? 'De manhã' : 'À noite'}</small></div>${ok ? `<button type="button" class="hora" data-a="horaDentes" data-id="${per}" aria-label="Corrigir a hora de Escovar os dentes"><i>${eHora(m) ? m : 'Hora'}</i></button>` : ''}${marca('dentes', per, ok, 'Concluir Escovar os dentes')}</div>`;
/** Um passo da manhã ou da noite. Se ele é a mesma coisa que uma rotina, a linha é dela: um check vale pelos dois. */
function linhaPasso(x) {
  const { passo: p, itens, ok, nao } = x, i = itens.length === 1 ? itens[0] : null, nome = i ? i.nome : p.nome, opc = itens.length && itens.every((y) => Regras.opcionalEm(estado, y, dia));
  if (p.ligado === 'registro') return linhaRegistro({ momento: 'noite', ok });
  const tempo = x.livre?.id === p.id && !ok ? `${minutosTexto(x.livre.min)}, até as ${x.livre.ate}` : minutosTexto(p.min), extra = opc && itens.some((y) => Regras.temBonus(y, dia)) ? `Bônus de ${Regras.XP.bonus} XP` : opc ? 'Opcional' : '';
  const sub = nao ? 'Não precisou' : x.perdida ? `<span class="tarde">${i && Regras.ehRefeicao(i) ? 'Refeição não feita' : 'Não feita'}</span>` : faixaDoPasso(p, dia) || (i?.menor && !ok ? `Por enquanto: ${esc(i.menor.texto)}` : [itens.length > 1 && itens.map((y) => esc(y.nome)).join(' e '), extra, tempo, p.sePrecisar && !ok && 'se precisar'].filter(Boolean).join(', '));
  const hora = p.sePrecisar && !ok && dia <= hoje ? `<button type="button" class="hora" data-a="pularPasso" data-id="${esc(p.id)}"><i>${nao ? 'Desfazer' : 'Não precisa'}</i></button>` : i && (x.de !== null || (ok && (!passoFeito(p) || x.hora !== p.marca && Regras.marcadaAs(estado, i, dia)))) ? horaDaLinha(i, dia, true) : horaDoPasso(p, x.qual, ok ? x.hora : '');
  return `<div class="linha${ok || nao ? ' feita' : ''}">${peca(i || { nome: p.nome })}<button type="button" class="abrir" ${i ? `data-a="editar" data-id="${esc(i.id)}"` : `data-a="ajustarPasso" data-id="${esc(p.id)}" data-lista="${x.qual}"`}><b>${esc(nome)}</b><small>${sub}</small></button>${hora}${dia > hoje || nao ? '' : marca('linha', p.id, ok, 'Concluir ' + nome, dia)}</div>`;
}
const linhaDoDia = (x) => ({ passo: linhaPasso, dentes: linhaDentes, registro: linhaRegistro, compromisso: linhaCompromisso }[x.tipo] || (() => linha(x.itens[0], dia, { ajusta: true, perdida: x.perdida })))(x);

const PERIODOS = [['Manhã', 'da manhã', 'a manhã'], ['Tarde', 'da tarde', 'a tarde'], ['Noite', 'da noite', 'a noite']];
/** O período escolhido nas abas. Sem escolha, vale o de agora. */
let periodo = null;
// ---------- o mês ----------
/** O que está marcado em um dia: feriado, compromissos do iCloud e tarefas com data em aberto. */
function marcadosNoDia(d) {
  const fer = Regras.feriado(estado, d);
  return [...(fer ? [{ q: 'feriado', nome: fer.nome, sub: fer.facultativo ? 'Ponto facultativo' : 'Feriado' }] : []),
    ...Regras.compromissos(estado, d).map((x) => ({ q: 'compromisso', nome: x.t, sub: x.h || 'O dia todo' })),
    ...estado.itens.filter((i) => i.categoria === 'tarefa' && !i.emEspera && (i.data || i.repete.tipo !== 'nunca') && Regras.ocorre(i, d) && !Regras.feito(estado, i, d)).map((i) => ({ q: 'tarefa', nome: i.nome, sub: i.hora || 'Tarefa' }))];
}
/** O dia tocado no mês, em poucas linhas: o que foi feito, o que faltou ou o que está no plano. */
function resumoDoMes(d) {
  const h = horaAgora(), futuro = d > hoje, p = Regras.placar(estado, d, hoje, h), xp = futuro ? null : Regras.jogo(estado, hoje).dias.find((x) => x.data === d), notas = futuro ? null : estado.diario.get(d)?.medias;
  const l = Regras.linhasDoDia(estado, d, hoje, h).filter((x) => x.conta && !(futuro && x.itens[0]?.categoria === 'tarefa')).map((x) => [(x.itens.length === 1 ? x.itens[0].nome : x.passo?.nome) || 'Escovar os dentes', x.ok]);
  const des = estado.itens.find((i) => i.id === Regras.DESENHO && Regras.ocorre(i, d));
  const tudo = [...(des ? [[des.nome, !!Regras.feito(estado, des, d)]] : []), ...l, ...Regras.metasDoDia(estado, d).map((m) => [m.texto, !!m.feita])];
  const nomes = (t, ok) => { const c = new Map(); for (const [x, y] of tudo) if (y === ok) c.set(x, (c.get(x) || 0) + 1); const n = [...c].map(([x, k]) => (k > 1 ? `${x} (${k} vezes)` : x)); return n.length ? `<div><dt>${t}</dt><dd>${esc(n.slice(0, 5).join(', '))}${n.length > 5 ? ` e mais ${n.length - 5}` : ''}</dd></div>` : ''; };
  const sinto = Object.entries(Regras.MEDIDAS).filter(([k]) => notas?.[k] != null).map(([k, t]) => `${t} ${String(Math.round(notas[k] * 10) / 10).replace('.', ',')}`).join(', ');
  const marcados = marcadosNoDia(d).filter((x) => futuro || x.q !== 'tarefa'), escritos = futuro ? 0 : escritosDoDia(d).length, semUso = !futuro && !xp, // antes do primeiro registro não há o que cobrar
     saldo = xp ? xp.ganho - xp.perda : 0;
  const partes = `${marcados.length ? `<ul>${marcados.map((x) => `<li><u class="m-${x.q}"></u><b>${esc(x.nome)}</b><small>${esc(x.sub)}</small></li>`).join('')}</ul>` : ''}<dl>${futuro ? nomes('No plano', false) : nomes('Feito', true) + nomes(d === hoje ? 'Falta' : 'Não feito', false)}${sinto ? `<div><dt>Como você se sentiu</dt><dd>${sinto}</dd></div>` : ''}${escritos ? `<div><dt>Diário</dt><dd>${escritos} ${escritos === 1 ? 'texto ou registro' : 'textos e registros'}</dd></div>` : ''}</dl>`;
  return `<section class="resumo-mes" aria-live="polite"><h3>${maiuscula(DIAS[Regras.diaSemana(d)])}, ${+d.slice(8)} de ${MESES[+d.slice(5, 7) - 1]}${d === hoje ? '<small>Hoje</small>' : ''}</h3>
    ${!futuro && !semUso && p.total ? `<p class="conta-mes"><b>${p.feitos} de ${p.total}</b>${saldo ? `<span>${saldo > 0 ? '+' : '−'}${Math.abs(saldo)} XP</span>` : ''}</p><i class="barra" style="--p:${pct(p.parte / p.total)}"></i>` : ''}
    ${semUso ? '<p class="legenda">Você ainda não usava o app neste dia.</p>' : tudo.length || marcados.length || sinto || escritos ? partes : '<p class="legenda">Nada marcado neste dia.</p>'}
    <button type="button" class="botao" data-a="irDia" data-id="${d}">Ir para este dia</button></section>`;
}
/** O mês inteiro: quanto foi feito em cada dia, e o que já está marcado. */
function folhaMes(f) {
  const [ano, m] = f.mes.split('-').map(Number), n = new Date(Date.UTC(ano, m, 0)).getUTCDate(), dias = Array.from({ length: n }, (_, k) => `${f.mes}-${String(k + 1).padStart(2, '0')}`), h = horaAgora(), marcados = new Map(dias.map((d) => [d, marcadosNoDia(d)]));
  const casa = (d) => {
    const p = d <= hoje ? Regras.placar(estado, d, hoje, h) : null, t = p?.total ? p.parte / p.total : 0, l = marcados.get(d), tipos = [...new Set(l.map((x) => x.q))];
    return `<button type="button" data-a="verDia" data-id="${d}"${d === hoje ? ' aria-current="date"' : ''} aria-pressed="${d === (f.sel || dia)}" class="${d > hoje ? 'futuro' : ''}" aria-label="${DIAS[Regras.diaSemana(d)]}, ${dataCurta(d)}${p?.total ? `: ${p.feitos} de ${p.total} feitos` : ''}${l.length ? `, ${l.length} ${l.length === 1 ? 'marcado' : 'marcados'}` : ''}"><i style="--p:${pct(t)}"></i><b>${+d.slice(8)}</b><span>${tipos.map((q) => `<u class="m-${q}"></u>`).join('')}</span></button>`;
  };
  const adiante = dias.filter((d) => d >= hoje).flatMap((d) => marcados.get(d).map((x) => [d, x]));
  return `<form>${cabeca(`${maiuscula(MESES[m - 1])}<small>${ano}</small>`)}
    <div class="semanas"><button type="button" data-a="mudarMes" data-id="-1" aria-label="Mês anterior">${svg('antes')}</button>${f.mes === hoje.slice(0, 7) && dia === hoje ? '<span></span>' : `<button type="button" class="hoje-mes" data-a="irDia" data-id="${hoje}">Ir para hoje</button>`}<button type="button" data-a="mudarMes" data-id="1" aria-label="Próximo mês">${svg('depois')}</button></div>
    <div class="mes">${LETRAS.map((x) => `<em aria-hidden="true">${x}</em>`).join('')}${'<s></s>'.repeat(Regras.diaSemana(dias[0]))}${dias.map(casa).join('')}</div>
    ${f.sel ? resumoDoMes(f.sel) : ''}
    <p class="legenda chave-mes"><span><i></i>Quanto você fez</span><span><u class="m-compromisso"></u>Compromisso</span><span><u class="m-tarefa"></u>Tarefa</span><span><u class="m-feriado"></u>Feriado</span></p>
    ${adiante.length ? `<h3>Marcado daqui para a frente</h3>${carta(adiante.slice(0, 12).map(([d, x]) => `<button type="button" class="linha marcado" data-a="verDia" data-id="${d}"><strong>${+d.slice(8)}<small>${CURTOS[Regras.diaSemana(d)]}</small></strong><span><b>${esc(x.nome)}</b><small>${esc(x.sub)}</small></span><u class="m-${x.q}"></u></button>`))}` : ''}</form>`;
}
function telaHoje() {
  const n = Regras.num(dia), inicio = Regras.texto(n - Regras.diaSemana(dia));
  const semana = [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const d = Regras.somar(inicio, k), p = Regras.placar(estado, d, hoje, horaAgora());
    return `<button type="button" data-a="dia" data-id="${d}" aria-pressed="${d === dia}" aria-label="${DIAS[k]}, ${dataCurta(d)}: ${p.feitos} de ${p.total} feitos">
      <span>${d === hoje ? 'Hoje' : LETRAS[k]}</span><strong>${+d.slice(8)}</strong><i style="--p:${p.total ? (p.parte / p.total) * 100 : 0}%"></i></button>`;
  }).join('');
  const nome = DIAS[Regras.diaSemana(dia)], j = Regras.jogo(estado, hoje), ontemXp = j.dias.at(-2);
  const metas = Regras.metasDoDia(estado, dia), ontem = Regras.somar(dia, -1);
  const sobra = dia === hoje && metas.length < 3 ? Regras.metasDoDia(estado, ontem).find((m) => !m.feita && !m.levada) : null;
  const h = horaAgora(), l = Regras.linhasDoDia(estado, dia, hoje, h), total = Regras.placar(estado, dia, hoje, h), aqui = new Set(l.flatMap((x) => x.itens.map((i) => i.id)));
  const atrasos = dia === hoje ? estado.itens.map((i) => [i, Regras.atrasada(estado, i, hoje)]).filter(([i, d]) => d && !aqui.has(i.id)).sort((x, y) => x[1].localeCompare(y[1])) : [];
  const lembretes = dia === hoje ? lembretesAbertos().filter((i) => !aqui.has(i.id)) : [];
  // Cada coisa aparece uma vez, no seu período. O que não foi feito passa para o seguinte; refeição fica e conta como não feita.
  const agora = dia === hoje ? Regras.periodoDaHora(h) : dia < hoje ? 2 : 0, sel = periodo ?? agora;
  const abas = [0, 1, 2].map((p) => {
    const dele = l.filter((x) => x.em === p), abertas = dele.filter((x) => !x.ok && !x.nao && !x.passou);
    return { grupos: [['', abertas.filter((x) => x.de === null)], ...[0, 1].map((q) => ['Ficou ' + PERIODOS[q][1], abertas.filter((x) => x.de === q)])].filter(([, y]) => y.length),
      feitas: dele.filter((x) => x.ok || x.nao), passou: dele.filter((x) => x.passou), saiu: l.some((x) => x.de === p), nada: !abertas.some((x) => !['registro', 'compromisso'].includes(x.tipo)),
      n: abertas.filter((x) => x.conta && !x.perdida).length + (p === agora ? atrasos.length : 0), perdidas: abertas.filter((x) => x.perdida).length };
  }), atual = abas[sel], resumo = sel === 0 ? resumoManha() : sel === 2 ? resumoNoite() : null, sug = sugestaoDeHoje(), escritos = escritosDoDia(dia);
  seguindo = dia === hoje ? momentoDaTela() : '';

  return `<section class="dia">
    ${topo(dia, `${dia !== hoje ? '<button type="button" class="voltar" data-a="dia" data-id="' + hoje + '">Hoje</button>' : ''}
      <button type="button" data-a="dia" data-id="${Regras.somar(dia, -7)}" aria-label="Semana anterior">${svg('antes')}</button>
      <button type="button" data-a="dia" data-id="${Regras.somar(dia, 7)}" aria-label="Próxima semana">${svg('depois')}</button>`)}
    <div class="titulo"><h1><button type="button" data-a="mes" aria-haspopup="dialog" aria-label="${nome}. Ver o mês">${nome}${svg('depois')}</button></h1>${miniPersonagem(j)}</div>
    <div class="painel"><button type="button" class="faixa" data-a="aba" data-id="nivel"><b>Nível ${j.nivel}</b><span>${dia === hoje && ontemXp?.perda ? `Ontem: −${ontemXp.perda}` : j.titulo}</span><span>${j.noNivel} de ${j.custo} XP</span>${barra(j)}</button>
    <div class="semana">${semana}</div>
    ${missaoDesenho()}
    </div></section>
  <section class="lista">
    <div class="bloco"><h2>${dia === hoje ? 'Seu dia' : 'O dia'}<span>${total.feitos} de ${total.total}</span></h2>
    <div class="segmento periodos" role="group" aria-label="Período do dia">${abas.map((x, p) => `<button type="button" data-a="periodo" data-id="${p}" aria-pressed="${p === sel}" aria-label="${PERIODOS[p][0]}: ${x.n ? `${x.n} por fazer` : 'nada por fazer'}${x.perdidas ? `, ${x.perdidas} não ${x.perdidas === 1 ? 'feita' : 'feitas'}` : ''}">${svg(['sol', 'tarde', 'sono'][p])}${PERIODOS[p][0]}${x.n ? `<i>${x.n}</i>` : ''}</button>`).join('')}</div>
    ${resumo?.frase ? `<p class="resumo">${resumo.frase}</p>` : ''}${resumo?.chegada || ''}
    ${sel === agora && atrasos.length ? `<p class="periodo urgencia">Atrasadas</p>${carta(atrasos.map(([i, d]) => linha(i, d, { atraso: d })))}` : ''}
    ${sel === agora && atrasos.length && atual.grupos[0]?.[0] === '' ? `<p class="periodo">${dia === hoje ? 'Para agora' : ''}</p>` : ''}
    ${atual.grupos.map(([t, y]) => (t ? `<p class="periodo">${t}</p>` : '') + carta(y.map(linhaDoDia))).join('')}
    ${atual.nada && !(sel === agora && atrasos.length) ? `<div class="carta"><p class="vazio">${atual.saiu ? `O que ficou ${PERIODOS[sel][1]} passou para ${PERIODOS[Math.max(sel + 1, agora)][2]}.` : atual.feitas.length ? `Tudo feito. ${PERIODOS[sel][0]} completa.` : `Nada marcado para ${PERIODOS[sel][2]}.`}</p></div>` : ''}
    ${feitas('lista', atual.feitas.map(linhaDoDia))}${feitas('passou', atual.passou.map(linhaDoDia), atual.passou.length === 1 ? 'passo não marcado' : 'passos não marcados')}
    <div class="par acoes-dia"><button type="button" class="mais-um" data-a="novo" data-id="rotina">${svg('mais')}Adicionar ${['na manhã', 'na tarde', 'na noite'][sel]}</button>${resumo?.botoes.join('') || ''}</div></div>
    <div class="bloco limonada"><div class="metas"><h2>Metas do dia${metas.length ? `<strong aria-label="${metas.filter((m) => m.feita).length} de ${metas.length}">${metas.filter((m) => m.feita).length}/${metas.length}</strong>` : ''}</h2>
      ${metas.map((m) => `<div class="meta${m.feita ? ' feita' : ''}">${marca('meta', m.id, !!m.feita, 'Concluir ' + m.texto)}<button type="button" class="texto" data-a="editar-meta" data-id="${esc(m.id)}">${esc(m.texto)}</button></div>`).join('')}
      ${metas.length < 3 ? `<form class="meta" data-f="meta"><input id="meta-nova" name="texto" maxlength="120" autocomplete="off" enterkeyhint="done" aria-label="Nova meta" placeholder="${metas.length ? 'Mais uma meta' : 'O que precisa sair hoje?'}"><button class="ok">Adicionar</button></form>` : ''}
      ${sobra ? `<button type="button" class="trazer" data-a="trazer" data-id="${esc(sobra.id)}">Ficou de ontem: <b>${esc(sobra.texto)}</b>. Trazer para hoje</button>` : ''}
    </div></div>
    <div class="bloco gavetas">
      ${gavetaDia()}
      ${dia === hoje ? gaveta('lembretes', 'lembrete', 'Lembretes', lembretes.length ? `${lembretes.length} ${lembretes.length === 1 ? 'guardado' : 'guardados'}` : 'Nenhum guardado', `<div class="carta">${lembretes.slice(0, 6).map(linhaLembrete).join('')}<form class="rapido" data-f="lembrete"><input id="lembrete-novo" name="texto" maxlength="300" autocomplete="off" enterkeyhint="done" aria-label="Novo lembrete" placeholder="Ex.: Comprar desodorante"><button class="ok">Adicionar</button></form></div>${lembretes.length > 6 ? `<button type="button" class="mais-um" data-a="aba" data-id="tarefas">Ver os ${lembretes.length} lembretes</button>` : ''}`) : ''}
      ${sug ? gaveta('sugestao', 'ideia', 'Uma ideia para testar', esc(sug.item.nome), cartaoSugestao(sug)) : ''}
      ${dia > hoje ? '' : gaveta('diario', 'estudo', 'Meu diário', escritos.length ? `${escritos.length} ${escritos.length === 1 ? 'texto' : 'textos'} ${dia === hoje ? 'hoje' : 'neste dia'}` : 'Registros e pensamentos', `${escritos.length ? carta(escritos) : ''}${botoesDiario(dia)}<button type="button" class="mais-um" data-a="aba" data-id="diario">Ver tudo o que já escrevi</button>`, naoSalvos(dia).length > 0)}
      ${dia > hoje ? '' : gaveta('fechar', 'ok', 'Fechar o dia', 'O que atrapalhou', fecharDia(), dia === hoje && agora === 2 && !!Regras.precisaDeApoio(estado, hoje))}
    </div>
  </section>`;
}

/** As horas que valem daqui para a frente, já com o que os checks ensinaram. */
function horasDaRotina(i) {
  const vale = (t) => {
    const d = [1, 2, 3, 4, 5, 6, 7].map((k) => Regras.somar(hoje, k)).find((x) => Regras.trabalha(estado, x) === t), ideal = (t && i.horaTrab) || i.hora || '', h = (d && (Regras.horaAprendida(estado, i, d) || Regras.horaCostume(estado, i, d))) || ideal;
    return h && ideal && h !== ideal ? `${h}, ideal ${ideal}` : h;
  };
  if (i.soTrab) return vale(true) && ', ' + vale(true);
  const folga = vale(false), trab = Regras.temTrabalho(estado) ? vale(true) : '';
  return !trab || trab === folga ? (folga ? ', ' + folga : '') : folga ? `, ${folga} (trabalho: ${trab})` : `. No trabalho, ${trab}`;
}
const pausada = (i) => (i.pausas || []).find((p) => p.ate >= hoje);
/** O período em que a rotina costuma acontecer: 0 manhã, 1 tarde, 2 noite, 3 ao longo do dia. */
function periodoDaRotina(i) {
  const h = (Regras.temTrabalho(estado) && i.horaTrab) || i.hora || '';
  if (Regras.coposDe(i)) return 3;
  if (!h && i.periodo !== undefined) return i.periodo;
  const d = [1, 2, 3, 4, 5, 6, 7].map((k) => Regras.somar(hoje, k)).find((x) => Regras.ocorre(i, x) && !Regras.opcionalEm(estado, i, x)), prev = h || (d && Regras.horaPrevista(estado, i, d));
  return Regras.periodoPeloNome(i.nome) ?? (prev ? Regras.periodoDaHora(prev) : 3);
}
function telaRotina() {
  const l = estado.itens.filter((i) => i.categoria === 'rotina' && !(i.repete.tipo === 'nunca' && i.data < hoje)).sort(porHora), dias = [6, 5, 4, 3, 2, 1, 0].map((k) => Regras.somar(hoje, -k));
  const semana = dias.map((d) => ({ d, ...Regras.placar(estado, d, hoje, horaAgora()) })), soma = semana.slice(0, 6).reduce((s, x) => [s[0] + x.parte, s[1] + x.total], [0, 0]);
  const pontos = (i) => dias.map((d) => { const p = Regras.parteFeita(estado, i, d), cai = Regras.ocorre(i, d) && !Regras.naoConta(estado, i, d); return `<i class="${p === 1 ? 's' : p ? 'meio' : cai ? 'n' : ''}"${p && p < 1 ? ` style="--p:${pct(p)}"` : ''}><em>${LETRAS[Regras.diaSemana(d)]}</em></i>`; }).join('');
  const cartao = (i) => {
    const s = Regras.sequencia(estado, i, hoje), vale = dias.filter((d) => Regras.parteFeita(estado, i, d) || (Regras.ocorre(i, d) && !Regras.naoConta(estado, i, d))), fez = vale.filter((d) => Regras.feito(estado, i, d)).length, lidas = dias.reduce((n, d) => n + Regras.paginasDoDia(estado, i, d), 0);
    const sub = pausada(i) ? `Pausada até ${dataCurta(pausada(i).ate)}` : repeticao(i) + horasDaRotina(i), mais = [i.menor && `Por enquanto: ${esc(i.menor.texto)}`, lidas && `${lidas} páginas em 7 dias`, s > 1 && `${s} seguidas`].filter(Boolean).join('. ');
    return `<div class="linha rotina-linha">${peca(i)}<button type="button" class="abrir" data-a="editar" data-id="${esc(i.id)}"><b>${esc(i.nome)}</b><small>${sub}${mais ? `. ${mais}` : ''}</small><span class="pontos" aria-hidden="true">${pontos(i)}</span></button>${vale.length ? `<span class="seq" aria-label="${fez} de ${vale.length} nos últimos 7 dias"><strong>${fez}/${vale.length}</strong></span>` : ''}</div>`;
  };
  const listas = [['manhaTrab', 'Passos antes do trabalho', 0], ['manhaSab', 'Passos do sábado de manhã', 0], ['noiteTrab', 'Passos da noite, dias de trabalho', 2], ['noiteDom', 'Passos do domingo à noite', 2]].filter(([k]) => estado.ajustes[k]?.passos?.some((p) => p.ligado));
  const passos = ([k, nome]) => { const p = estado.ajustes[k].passos.filter((x) => x.ligado); return `<div class="linha"><span class="peca" aria-hidden="true">${svg('tarefas')}</span><button type="button" class="abrir" data-a="${k}"><b>${nome}</b><small>${p.length} passos, ${minutosTexto(p.reduce((n, x) => n + x.min, 0))}</small></button><button type="button" class="hora" data-a="${k}" aria-label="Ajustar ${nome.toLowerCase()}"><i>Ajustar</i></button></div>`; };
  const grupos = [...PERIODOS.map(([n], p) => [n, ['sol', 'tarde', 'sono'][p], p]), ['Ao longo do dia', 'relogio', 3]].map(([n, ic, p]) => [n, ic, l.filter((i) => periodoDaRotina(i) === p), listas.filter((x) => x[2] === p)]).filter(([, , a, b]) => a.length + b.length);
  return `<section class="simples">${topo(hoje)}<h1>Rotina</h1>
    ${l.length ? `<div class="painel resumo-semana"><p><strong>${soma[1] ? pct(soma[0] / soma[1]) : '0%'}</strong>feito nos 6 dias até ontem</p><div class="colunas" role="img" aria-label="${semana.map((x) => `${CURTOS[Regras.diaSemana(x.d)]} ${x.feitos} de ${x.total}`).join(', ')}">${semana.map((x) => `<span${x.d === hoje ? ' class="agora"' : ''}><i style="--p:${x.total ? pct(x.parte / x.total) : '0%'}"></i>${LETRAS[Regras.diaSemana(x.d)]}</span>`).join('')}</div></div>
    ${grupos.map(([n, ic, a, b]) => `<h2 class="com-icone">${svg(ic)}${n}<span>${a.length}</span></h2>${carta([...a.map(cartao), ...b.map(passos)])}`).join('')}`
    : `<div class="carta"><p class="vazio">Sua rotina ainda está vazia. Comece pelo que você faz ao acordar.<button type="button" data-a="novo" data-id="rotina">Adicionar à rotina</button></p></div>`}</section>`;
}

/** Lembretes em aberto: os com aviso primeiro, depois os guardados sem data. Os vencidos já estão em Atrasadas. */
const lembretesAbertos = () => estado.itens.filter((i) => ehLembrete(i) && !Regras.feito(estado, i, i.data) && !(i.data && i.data < hoje)).sort((a, b) => (a.data || '9').localeCompare(b.data || '9') || porHora(a, b));
const linhaLembrete = (i) => linha(i, i.data, { detalhe: i.data ? `Aviso ${quando(i.data)}` : '' });
function telaTarefas() {
  return `<section class="simples">${topo(hoje)}<h1>Tarefas</h1><input class="campo" id="busca" type="search" placeholder="Buscar tarefa" aria-label="Buscar tarefa" autocomplete="off" value="${esc(busca)}"><div id="achados">${listaTarefas()}</div></section>`;
}
function listaTarefas() {
  const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const todas = estado.itens.filter((i) => i.categoria === 'tarefa' && limpo(i.nome).includes(limpo(busca)));
  const unicas = todas.filter((i) => i.repete.tipo === 'nunca'), ok = (i) => Regras.feito(estado, i, i.data);
  let abertas = unicas.filter((i) => !ok(i)).sort((a, b) => (a.data || '9').localeCompare(b.data || '9') || porHora(a, b));
  const repetem = todas.filter((i) => i.repete.tipo !== 'nunca').map((i) => {
    const atraso = Regras.atrasada(estado, i, hoje);
    return { i, d: atraso || Regras.proximaOcorrencia(i, hoje), atraso };
  }).sort((a, b) => (a.d || '9').localeCompare(b.d || '9'));
  const feitas = unicas.filter(ok).sort((a, b) => dados.registros[Regras.idFeito(b.id, b.data)].atualizado - dados.registros[Regras.idFeito(a.id, a.data)].atualizado).slice(0, 30);
  if (!todas.length) return `<div class="carta"><p class="vazio">${busca ? 'Nenhuma tarefa com esse nome.' : 'Nenhuma tarefa ainda. Anote a primeira, com ou sem data.<button type="button" data-a="novo" data-id="tarefa">Adicionar tarefa</button>'}</p></div>`;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const avulsos = abertas.filter(ehLembrete); abertas = abertas.filter((i) => !ehLembrete(i));
  return (avulsos.length ? `<h2>Lembretes<span>${avulsos.length}</span></h2>` + carta(avulsos.map((i) => (i.data && i.data < hoje ? linha(i, i.data, { atraso: i.data }) : linhaLembrete(i)))) : '')
    + (abertas.length ? `<h2>Para fazer<span>${abertas.length}</span></h2>` + carta(abertas.map((i) => linha(i, i.data, i.data && i.data < hoje ? { atraso: i.data } : { detalhe: i.data ? cap(quando(i.data)) : 'Sem data' }))) : '')
    + (repetem.length ? `<h2>Recorrentes<span>${repetem.length}</span></h2>` + carta(repetem.map(({ i, d, atraso }) => d ? linha(i, d, { atraso, detalhe: Regras.feito(estado, i, d) ? (d === hoje ? 'Feita hoje' : 'Feita, para ' + quando(d)) : repeticao(i) + (d === hoje ? ', hoje' : '. Próxima: ' + quando(d)) })
      : `<div class="linha"><button type="button" class="abrir" data-a="editar" data-id="${esc(i.id)}"><b>${esc(i.nome)}</b><small>${repeticao(i)}</small></button></div>`)) : '')
    + (feitas.length ? `<h2>Concluídas</h2>` + carta(feitas.map((i) => linha(i, i.data, { detalhe: '' }))) : '');
}

// ---------- notificações ----------
const iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let inscricao = null, registro = null, ocupado = false;

async function iniciarServico() {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('sw.js');
    registro = await navigator.serviceWorker.ready;
    inscricao = (await registro.pushManager?.getSubscription()) || null;
    // O navegador pode trocar a inscrição sozinho: confere a cada abertura.
    if (inscricao && dados.chave && dados.enviada !== inscricao.endpoint) await enviarInscricao();
  } catch { /* segue sem notificações */ }
  if (aba === 'ajustes') desenhar(true);
}
async function enviarInscricao() {
  await chamar('inscrever', { inscricao: inscricao?.toJSON() || null });
  dados.enviada = inscricao?.endpoint || ''; guardar();
}
/** O serviço de push descartou a inscrição: cria outra; se não der, a tela volta a oferecer "Ligar". */
async function renovarInscricao() {
  dados.enviada = ''; guardar();
  try { await inscricao.unsubscribe(); await inscrever(); } catch { inscricao = null; }
  if (aba === 'ajustes') desenhar(true);
}
async function inscrever() {
  registro ||= await navigator.serviceWorker.ready;
  const b = atob(dados.vapid.replace(/-/g, '+').replace(/_/g, '/'));
  inscricao = await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(b, (c) => c.charCodeAt(0)) });
  await enviarInscricao();
}
async function ligarNotificacoes() {
  if (await Notification.requestPermission() !== 'granted') throw new Error('A permissão foi negada. Libere nos ajustes do aparelho.');
  await inscrever();
  avisar('Notificações ligadas neste aparelho.');
}
async function desligarNotificacoes() {
  await inscricao?.unsubscribe(); inscricao = null;
  if (dados.chave) await enviarInscricao();
}

function caixaNotificacoes() {
  if (!API) return '<p>O servidor ainda não foi conectado. Por enquanto tudo fica salvo só neste aparelho, sem notificações.</p>';
  if (iPhone && !instalado) return '<p>No iPhone, as notificações só funcionam pelo atalho na Tela de Início:</p><ol><li>Abra este site no Safari.</li><li>Toque em Compartilhar e em Adicionar à Tela de Início.</li><li>Abra o Rotina pelo ícone e volte aqui.</li></ol>';
  if (!('PushManager' in window) || !('Notification' in window)) return '<p>Este navegador não recebe notificações de sites.</p>';
  if (Notification.permission === 'denied') return '<p>As notificações do Rotina estão bloqueadas. Libere nos ajustes do aparelho ou do navegador e abra o app de novo.</p>';
  const d = ocupado ? ' disabled' : '';
  return inscricao && dados.enviada ? `<p>Ligadas neste aparelho. Cada item com horário e lembrete avisa na hora.</p><div class="par"><button type="button" class="botao leve" data-a="testar"${d}>Enviar teste</button><button type="button" class="botao leve" data-a="desligar"${d}>Desligar</button></div>`
    : `<p>Receba os lembretes neste aparelho, mesmo com o app fechado.</p><button type="button" class="botao" data-a="ligar"${d}>${ocupado ? 'Ligando…' : 'Ligar notificações'}</button>`;
}
const AVISOS = { manha: ['Manhã', 'O seu registro e o que tem no dia', '07:00'], almoco: ['Tarde', 'O seu registro de como está', '12:30'], noite: ['Noite', 'O seu registro e o que falta, antes de perder XP', '21:00'] };
function resumoTrabalho() {
  const t = estado.ajustes.trabalho;
  const proxFer = Object.entries(estado.ajustes.feriados?.dias || {}).filter(([d, f]) => d >= hoje && !f.facultativo).sort((a, b) => a[0].localeCompare(b[0]))[0];
  if (!Regras.temTrabalho(estado)) return '<p>Com os seus dias, horários e caminhos, o app separa trabalho de folga.</p>';
  return `<p><b>${t.dias.map((d) => CURTOS[d]).join(', ') || 'Sem dias fixos'}</b>${t.entra} às ${t.sai}${t.casaAte || t.casaDe ? `. Em casa ${t.casaDe && t.casaAte && t.casaDe !== t.casaAte ? `entre ${t.casaDe} e ${t.casaAte}` : `perto das ${t.casaAte || t.casaDe}`}` : ''}</p>${t.rotas.map((r) => `<p>${esc(r.nome)}: ${r.min ? r.min + ' min no total' : 'falta o tempo total'}${r.pe ? `, ${r.pe} a pé` : ''}${r.chuva ? '. Para dias de chuva' : ''}</p>`).join('')}${t.lugar ? `<p>Chuva em ${esc(t.lugar.achada)}. Previsão: Open-Meteo.</p>` : ''}${proxFer ? `<p>Próximo feriado: ${esc(proxFer[1].nome)}, ${dataCurta(proxFer[0])}. Fonte: Nager.Date.</p>` : ''}`;
}
function telaAjustes() {
  const n = dados.pendentes.length, proxTrab = [0, 1, 2, 3, 4, 5, 6].map((k) => Regras.somar(hoje, k)).find((d) => Regras.trabalha(estado, d));
  return `<section class="simples">${topo(hoje)}<h1>Ajustes</h1>
    <h2>Tema</h2><div class="segmento" role="group" aria-label="Tema do app">${TEMAS.map(([k, t]) => `<button type="button" data-a="tema" data-id="${k}" aria-pressed="${(estado.ajustes.tema || '') === k}">${t}</button>`).join('')}</div>${estado.ajustes.tema ? '' : '<p class="nota">No automático, o app segue o claro ou escuro do aparelho.</p>'}
    <h2>Notificações</h2><div class="carta caixa">${caixaNotificacoes()}</div>
    <h2>Avisos do dia</h2><div class="carta caixa">${Object.entries(AVISOS).map(([k, [t, s, h]]) => { const a = estado.ajustes[k] || { ligado: false, hora: h }; return `<div><label class="chave"><span>${t}<small>${s}</small></span><input type="checkbox" role="switch" id="av-${k}" data-aviso="${k}"${a.ligado ? ' checked' : ''}></label>${a.ligado ? `<input class="campo" type="time" id="hr-${k}" data-aviso="${k}" aria-label="Horário: ${t}" value="${a.hora}" required>${k !== 'almoco' && proxTrab ? `<label class="rotulo hora-trab">Nos dias de trabalho<input class="campo" type="time" id="hr-${k}-trab" data-aviso="${k}" data-campo="horaTrab" value="${Regras[k === 'manha' ? 'horaManha' : 'horaNoite'](estado, proxTrab)}"></label>` : ''}` : ''}</div>`; }).join('')}</div>
    <h2>Trabalho</h2><div class="carta caixa">${resumoTrabalho()}${Regras.temTrabalho(estado) ? `<button type="button" class="botao leve" data-a="manhaTrab">${estado.ajustes.manhaTrab ? 'Ajustar a manhã antes do trabalho' : 'Montar a manhã antes do trabalho'}</button><button type="button" class="botao leve" data-a="noiteTrab">${estado.ajustes.noiteTrab ? 'Ajustar a noite depois do trabalho' : 'Montar a noite depois do trabalho'}</button>` : ''}${proxTrab && Regras.expediente(estado, proxTrab).sair ? `<label class="chave"><span>Avisos de saída<small>${30 + Regras.adianto(estado, hoje)} e ${10 + Regras.adianto(estado, hoje)} minutos antes de sair</small></span><input type="checkbox" role="switch" id="av-saida" data-aviso="saida"${(estado.ajustes.saida || { ligado: true }).ligado ? ' checked' : ''}></label>` : ''}<button type="button" class="botao leve" data-a="trabalho">${Regras.temTrabalho(estado) ? 'Mudar' : 'Contar meus horários'}</button></div>
    <h2>Fim de semana</h2><div class="carta caixa"><p>Valem só quando o dia é de folga. O resto do fim de semana fica livre.</p><button type="button" class="botao leve" data-a="manhaSab">${estado.ajustes.manhaSab ? 'Ajustar' : 'Montar'} a manhã de sábado</button><button type="button" class="botao leve" data-a="noiteDom">${estado.ajustes.noiteDom ? 'Ajustar' : 'Montar'} a noite de domingo</button></div>
    ${API ? `<h2>Agenda do iPhone</h2><div class="carta caixa">${caixaAgenda()}</div><h2>Seus dados</h2><div class="carta caixa"><p>${situacao && situacao !== 'ok' ? `<span class="erro">${esc(situacao)}</span> ` : ''}${n ? n + (n === 1 ? ' mudança esperando' : ' mudanças esperando') + ' para enviar.' : 'Tudo salvo na sua planilha.'}</p></div>` : ''}</section>`;
}
function telaEntrar() {
  if (conectando) return '<section class="simples"><i class="limao"></i><h1>Rotina</h1><p>Conectando…</p></section>';
  return `<section class="simples"><i class="limao"></i><h1>Rotina</h1><p>${falha ? esc(falha) : 'Abra o app pelo seu link particular, ou cole o link aqui. É só uma vez.'}</p>
    <form class="carta caixa" data-f="link"><label class="rotulo">Seu link<input class="campo" id="link" name="link" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><button class="botao">Conectar</button><p class="erro" id="erro-link" role="alert"></p></form>
    ${dados.link ? '<h2></h2><button type="button" class="botao leve" data-a="conectar">Tentar de novo</button>' : ''}</section>`;
}

// ---------- folha de criar e editar ----------
let rascunho = null, inicial = '', retomado = false, maisAberto = false, maisPassos = false;
// Fechou sem salvar: o que foi digitado fica guardado, até com o app fechado.
const CHAVE_R = 'rotina:rascunhos';
let guardados = {};
try { guardados = JSON.parse(localStorage.getItem(CHAVE_R)) || {}; } catch { /* sem rascunhos */ }
function guardarRascunho(chave, f) {
  if (f) guardados[chave] = f; else delete guardados[chave];
  try { localStorage.setItem(CHAVE_R, JSON.stringify(guardados)); } catch { /* fica só na memória */ }
}
/** Fecha pelo X, por fora ou pelo gesto de voltar. */
function fecharFolha() {
  pararEscuta(true);
  const f = rascunho, chave = f.id || 'novo';
  if (['hora', 'minutos', 'menor', 'paginas', 'pdf', 'mes'].includes(f.tipo) || f.troca !== undefined) return folha.close(); // ajuste rápido: fechar é desistir, sem rascunho
  lerFolha(); folha.close();
  if (!(f.nome || f.texto || f.pensamento || f.alternativa || f.rotas || f.passos || f.emCasa || Object.keys(f.notas || {}).length) || JSON.stringify(f) === inicial) { if (retomado) guardarRascunho(chave); return; }
  guardarRascunho(chave, structuredClone(f));
  avisar(['registro', 'diario'].includes(f.tipo) ? 'Ainda não foi salvo. Ficou no Diário, só neste aparelho.' : 'Rascunho guardado.', () => abrirFolha(guardados[chave] || f, true), 'Continuar');
}
const folha = $('#folha');
function abrirFolha(f, deRascunho = false) {
  rascunho = structuredClone(f); retomado = deRascunho; maisAberto = maisPassos = false;
  desenharFolha(); if (!folha.open) folha.showModal(); folha.scrollTop = 0;
  if (!f.id) folha.querySelector('[name=nome]')?.focus();
  lerFolha(); inicial = deRascunho ? '' : JSON.stringify(rascunho);
}
const abrirNovo = (categoria) => (guardados.novo ? abrirFolha(guardados.novo, true) : abrirFolha(novoItem(categoria)));
/** A aba aberta na tela Hoje; fora dela, o período de agora. */
const periodoAberto = () => (aba === 'hoje' && periodo !== null ? periodo : dia === hoje ? Regras.periodoDaHora(horaAgora()) : 0);
/** Lembrete é a tarefa que acontece uma vez e fica em lista própria, com ou sem data. */
const ehLembrete = (i) => i.categoria === 'tarefa' && i.repete.tipo === 'nunca' && (!!i.avulso || !i.data);
const TIPOS = { rotina: 'Rotina', tarefa: 'Tarefa', lembrete: 'Lembrete' };
const tipoDe = (i) => (i.categoria === 'rotina' ? 'rotina' : ehLembrete(i) ? 'lembrete' : 'tarefa');
const novoItem = (qual) => ({ tipo: 'item', categoria: qual === 'rotina' ? 'rotina' : 'tarefa', ...(qual === 'rotina' ? { periodo: periodoAberto() } : qual === 'lembrete' ? { avulso: true } : {}), nome: '', hora: '', lembrete: true, antes: 0, data: qual === 'lembrete' ? '' : dia < hoje ? hoje : dia, inicio: dia < hoje ? hoje : dia,
  repete: { tipo: qual === 'rotina' ? 'diaria' : 'nunca', cada: 1, dias: [Regras.diaSemana(dia)], dia: +dia.slice(8) } });
// Apagar fica no topo: embaixo, o seletor de data e hora do aparelho abria por cima dele.
const cabeca = (t, apagar) => `<div class="cabeca"><h2 id="folha-titulo">${t}</h2>${apagar ? `<button type="button" class="lixo" data-a="apagar" aria-label="${apagar}">${svg('lixo')}</button>` : ''}<button type="button" data-a="fechar" aria-label="Fechar">${svg('fechar')}</button></div>`;
const opcoes = (l, v) => l.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('');

const campoArea = (f) => (f.id === Regras.DESENHO ? '' : `<label class="rotulo">Conta para<select class="campo" id="f-area" name="area">${opcoes(Object.entries(AREAS), f.area || 'vida')}</select></label>`);

/** Ajuste rápido: um campo no meio e botões de menos e mais dos lados. */
const ajuste = (campo, passos, un = 'minutos') => `<div class="ajuste">${passos.map((n) => `<button type="button" data-a="somar" data-id="${-n}" aria-label="Menos ${n} ${un}">−${n}</button>`).join('')}${campo}${[...passos].reverse().map((n) => `<button type="button" data-a="somar" data-id="${n}" aria-label="Mais ${n} ${un}">+${n}</button>`).join('')}</div>`;
function folhaHora(f) {
  const i = f.item && dados.registros[f.item], campo = `<input class="campo" type="time" name="h" aria-label="Horário" value="${f.h}" required>`, repete = i && i.repete.tipo !== 'nunca';
  if (f.feito || !repete) return `<form data-f="salvar-hora">${cabeca(esc(f.nome))}<p class="legenda">${f.feito ? 'Que horas você fez?' : 'Horário da tarefa'}</p>${ajuste(campo, [15, 5])}
    <div class="rodape"><button class="botao">Salvar</button></div></form>`;
  const lista = !Regras.trabalha(estado, f.data) && i.hora && Regras.horaNaLista(estado, i, f.data), qual = Regras.diaSemana(f.data) === 6 ? 'manhaSab' : 'noiteDom', base = Regras.horaBase(estado, i, f.data);
  const de = !lista && Regras.origemDe(estado, i, dia), soDia = lista || de;
  const tipo = !Regras.temTrabalho(estado) ? 'Todo dia' : Regras.trabalha(estado, f.data) ? 'Dias de trabalho' : 'Dias de folga';
  return `<form data-f="salvar-hora">${cabeca(esc(f.nome))}${ajuste(campo, [15, 5])}
    ${lista ? `<p class="legenda">A hora deste dia vem da sua lista. <button type="button" class="usar" data-a="${qual}">Abrir a lista</button></p>` : de ? `<p class="legenda">Conta ${minutosTexto(i.depois.min)} depois do check de "${esc(de.nome)}". <button type="button" class="usar" data-a="editar" data-id="${esc(i.id)}">Mudar</button></p>` : i.categoria === 'rotina' ? `<label class="chave"><span>Seguir meus checks<small>${base ? `Seu ideal é ${base}. ` : ''}O horário parte do que você faz e anda 10 min por vez até o ideal</small></span><input type="checkbox" role="switch" name="segue"${f.segue ? ' checked' : ''}></label>` : ''}
    <div class="rodape"><div class="par">${soDia ? '' : `<button class="botao" name="vale" value="sempre">${tipo}</button>`}<button class="botao${soDia ? '' : ' leve'}" name="vale" value="dia">${f.data === hoje ? 'Só hoje' : 'Só neste dia'}</button></div></div></form>`;
}
const listaComMinutos = (f) => ({ ...estado.ajustes[f.lista], tipo: f.lista, passos: estado.ajustes[f.lista].passos.map((p) => (p.id === f.passo ? { ...p, min: f.min || p.min } : p)) });
function folhaMinutos(f) {
  const real = Regras.temposReais(estado, hoje, f.lista)[f.passo], estica = estado.ajustes[f.lista].estica === f.passo;
  return `<form data-f="salvar-minutos">${cabeca(esc(f.nome))}<p class="legenda">${estica ? 'Minutos, no mínimo. O tempo que sobra também vai para ele.' : 'Quantos minutos leva?'}</p>
    ${ajuste(`<input class="campo" type="number" inputmode="numeric" name="min" min="1" max="180" aria-label="Minutos" value="${f.min}" required>`, [5, 1])}
    ${real && real.min !== f.min && !estica ? `<p class="legenda">Na prática, ${real.min} min (${real.vezes} medidas). <button type="button" class="usar" data-a="usarMinutos" data-id="${real.min}">Usar</button></p>` : ''}
    <button type="button" class="trocar" data-a="${f.lista}">Abrir a lista inteira</button>
    <div class="rodape"><p id="m-conta" role="status">${contaDaLista(listaComMinutos(f))}</p><button class="botao">Salvar</button></div></form>`;
}

function folhaPaginas(f) {
  const i = dados.registros[f.item], min = Regras.minimoDe(i), ideal = Regras.paginasDe(i);
  return `<form data-f="salvar-paginas">${cabeca(esc(f.nome))}<p class="legenda">Quantas páginas você leu${f.data === hoje ? ' hoje' : ''}? O dia conta a partir de ${min}${ideal > min ? `, e o ideal é ${ideal}` : ''}.</p>
    ${ajuste(`<input class="campo" type="number" inputmode="numeric" name="pag" min="0" max="999" aria-label="Páginas" value="${f.n}" required>`, [5, 1], 'páginas')}
    <div class="rodape"><button class="botao">Salvar</button></div></form>`;
}
function folhaMenor(f) {
  return `<form data-f="salvar-menor">${cabeca('Por enquanto')}<p class="legenda">O ideal continua guardado: ${esc(f.nome)}. Quando a versão menor ficar firme, o app pergunta se dá para aumentar.</p>
    <label class="rotulo">O que cabe agora<input class="campo" name="texto" maxlength="40" required autocomplete="off" enterkeyhint="done" value="${esc(f.texto)}" placeholder="Ex.: só 5 minutos"></label>
    ${f.volta ? '<button type="button" class="trocar" data-a="idealDeVolta">Voltar ao ideal</button>' : ''}
    <div class="rodape"><button class="botao">Salvar</button></div></form>`;
}
function desenharFolha() {
  const f = rascunho;
  if (f.tipo === 'menor') { folha.innerHTML = folhaMenor(f); return; }
  if (f.tipo === 'paginas') { folha.innerHTML = folhaPaginas(f); return; }
  if (f.tipo === 'meta') {
    folha.innerHTML = `<form data-f="salvar-meta">${cabeca('Editar meta', 'Apagar meta')}<label class="rotulo">Meta<input class="campo" name="nome" maxlength="120" required autocomplete="off" value="${esc(f.texto)}"></label>${campoArea(f)}<div class="rodape"><button class="botao">Salvar</button></div></form>`;
    return;
  }
  if (f.tipo === 'falar') { folha.innerHTML = folhaFalar(f); return; }
  if (f.tipo === 'pdf') { folha.innerHTML = folhaPdf(f); return; }
  if (f.tipo === 'mes') { folha.innerHTML = folhaMes(f); return; }
  if (f.tipo === 'hora') { folha.innerHTML = folhaHora(f); return; }
  if (f.tipo === 'minutos') { folha.innerHTML = folhaMinutos(f); return; }
  if (f.tipo === 'trabalho') {
    folha.innerHTML = `<form data-f="salvar-trabalho">${cabeca('Trabalho')}
      <fieldset><legend>Dias em que você trabalha</legend><div class="escala sete">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label aria-label="${DIAS[d]}"><input type="checkbox" name="dia" value="${d}"${f.dias.includes(d) ? ' checked' : ''}>${LETRAS[d]}</label>`).join('')}</div></fieldset>
      <div class="par"><label class="rotulo">Entrada<input class="campo" type="time" name="entra" value="${f.entra}" required></label><label class="rotulo">Saída<input class="campo" type="time" name="sai" value="${f.sai}" required></label></div>
      <fieldset><legend>Chego em casa entre</legend><div class="par"><input class="campo" type="time" name="casaDe" aria-label="Chego em casa a partir de" value="${f.casaDe || ''}"><input class="campo" type="time" name="casaAte" aria-label="Chego em casa até" value="${f.casaAte || ''}"></div></fieldset>
      ${f.rotas.map((r, k) => `<fieldset class="caminho"><legend>Caminho ${k + 1}</legend><label class="rotulo">Nome<input class="campo" name="nome-${k}" maxlength="40" autocomplete="off" value="${esc(r.nome)}" placeholder="Ex.: Metrô e caminhada"></label>
        <div class="par"><label class="rotulo">Minutos no total<input class="campo" type="number" inputmode="numeric" min="1" max="300" name="min-${k}" value="${r.min || ''}" placeholder="Porta a porta"></label><label class="rotulo">Minutos a pé<input class="campo" type="number" inputmode="numeric" min="0" max="300" name="pe-${k}" value="${r.pe || ''}"></label></div>
        <label class="chave"><span>É o meu preferido</span><input type="radio" name="preferida" value="${k}"${r.preferida ? ' checked' : ''}></label>
        <label class="chave"><span>Usar quando chover</span><input type="checkbox" role="switch" name="chuva-${k}"${r.chuva ? ' checked' : ''}></label></fieldset>`).join('')}
      ${f.rotas.length < 4 ? '<button type="button" class="botao leve largo" data-a="caminho">Adicionar caminho</button>' : ''}
      <label class="rotulo">Cidade, para a previsão de chuva<input class="campo" name="cidade" maxlength="60" autocomplete="off" value="${esc(f.cidade || '')}" placeholder="Ex.: Campinas"></label>
      <p class="legenda">Não precisa de endereço. Para tirar um caminho, apague o nome.</p>
      <div class="rodape"><p class="erro" id="f-erro" role="alert"></p><button class="botao">Salvar</button></div></form>`;
    return;
  }
  if (DE_PASSOS.includes(f.tipo)) { folha.innerHTML = folhaPassos(f); return; }
  if (f.tipo === 'compromisso') {
    folha.innerHTML = `<form data-f="salvar-compromisso">${cabeca('Compromisso')}
      <p class="nome-comp"><b>${esc(f.nome)}</b></p><p class="legenda">${{ voce: 'Você já me disse como é este.', online: 'Parece online, então contei como em casa.', local: 'Tem um local marcado, então contei como fora de casa.', nome: f.onde === 'lembrete' ? 'Pelo nome, parece só um lembrete.' : 'Pelo nome, parece ser fora de casa.' }[f.por] || 'Não consegui saber onde é. Me conte aqui embaixo.'}</p>
      <fieldset><legend>Onde é?</legend><div class="fichas">${[['casa', 'Em casa ou online'], ['fora', 'Fora de casa'], ['lembrete', 'É só um lembrete']].map(([k, t]) => `<label class="ficha"><input type="radio" name="onde" value="${k}"${f.onde === k ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>
      <label class="rotulo" id="f-antes-comp"${f.onde === 'fora' ? '' : ' hidden'}>Tempo para chegar lá<select class="campo" name="antes">${opcoes([15, 30, 45, 60, 90, 120].map((n) => [n, minutosTexto(n)]), f.antes || 60)}</select></label>
      ${f.h ? `<label class="rotulo">Duração, em minutos<input class="campo" type="number" inputmode="numeric" name="min" min="5" max="720" value="${f.min || ''}" placeholder="60"></label>
      <label class="chave"><span>Toda semana<small>${DIAS[Regras.diaSemana(f.data)].replace(/^./, (c) => c.toUpperCase())}, às ${f.h}, mesmo sem estar na agenda</small></span><input type="checkbox" role="switch" name="fixo"${f.fixo ? ' checked' : ''}></label>
      ${f.eraFixo ? `<button type="button" class="botao leve largo" data-a="semCompromisso">Não vai ter em ${dataCurta(f.data)}</button>` : ''}` : ''}
      <p class="legenda">Vale para todos os compromissos com este nome. O calendário do iPhone não muda.</p>
      <div class="rodape"><p class="erro" id="f-erro" role="alert"></p><button class="botao">Salvar</button></div></form>`;
    return;
  }
  if (f.tipo === 'registro') {
    const escala = ([k, t]) => `<fieldset><legend>${t}</legend><div class="escala">${Array.from({ length: 11 }, (_, n) => `<label><input type="radio" name="${k}" value="${n}"${Regras.notaDe(f, k) === n ? ' checked' : ''}>${n}</label>`).join('')}</div></fieldset>`;
    folha.innerHTML = `<form data-f="salvar-registro">${cabeca(nomeDoTexto('registro', f.momento))}
      ${campoQuando(f)}
      ${botaoFalar()}
      <label class="rotulo">${f.momento === 'tarde' && (f.data < hoje || momentoAgora() !== 'tarde') ? 'Como foi a sua tarde?' : MOMENTO[f.momento][1]}<textarea class="campo" id="fala" name="texto" rows="3" maxlength="1500" placeholder="Fale ou escreva do seu jeito">${esc(f.texto)}</textarea></label>
      <p class="legenda" id="fala-aviso" role="status">Para marcar as escalas, diga o número: "felicidade 7, ansiedade 4".</p>
      ${f.momento === 'noite' ? `<fieldset><legend>Você está em casa?</legend><div class="fichas">${Object.entries(EM_CASA).map(([k, t]) => `<label class="ficha"><input type="radio" name="emCasa" value="${k}"${f.emCasa === k ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>` : ''}
      <p class="legenda">De 0 (nada) a 10 (o máximo)</p>${Object.entries(Regras.MEDIDAS).map(escala).join('')}
      <div class="rodape"><p class="erro" id="f-erro" role="alert"></p><button class="botao">Salvar</button></div></form>`;
    return;
  }
  if (f.tipo === 'diario') {
    folha.innerHTML = `<form data-f="salvar-pensamento">${cabeca('Pensamento')}
      ${campoQuando(f)}
      <label class="rotulo">O que passou pela sua cabeça?<textarea class="campo" name="pensamento" rows="4" maxlength="1500" placeholder="Ex.: Eu nunca termino nada">${esc(f.pensamento)}</textarea></label>
      <label class="rotulo">O que você diria a um amigo que pensasse isso?<textarea class="campo" name="alternativa" rows="3" maxlength="1500" placeholder="Ex.: Você está cansado, e mesmo assim começou">${esc(f.alternativa)}</textarea></label>
      <p>Um pensamento não é um fato. Escrever ajuda a olhar para ele com mais distância.</p>
      <div class="rodape"><button class="botao">Salvar</button></div></form>`;
    return;
  }
  const r = f.repete, rot = f.categoria === 'rotina', foco = document.activeElement?.closest('dialog') && document.activeElement.id;
  const tipos = [...(rot ? [] : [['nunca', 'Não repete']]), ['diaria', 'Por dia'], ['semanal', 'Por semana'], ['mensal', 'Por mês'], ...(rot ? [['nunca', 'Só um dia, sem repetir']] : [])], umDia = rot && r.tipo === 'nunca';
  const c = {
    tipo: `<label class="rotulo">Repetição<select class="campo" id="f-tipo" name="tipo">${opcoes(tipos, r.tipo)}</select></label>`,
    dias: r.tipo === 'semanal' ? `<div class="dias" role="group" aria-label="Dias da semana">${LETRAS.map((l, k) => `<button type="button" id="ds-${k}" data-a="ds" data-id="${k}" aria-label="${DIAS[k]}" aria-pressed="${r.dias.includes(k)}">${l}</button>`).join('')}</div>` : '',
    doMes: r.tipo === 'mensal' ? `<label class="rotulo">Dia do mês<select class="campo" id="f-dia" name="dia">${opcoes(Array.from({ length: 31 }, (_, k) => [k + 1, k === 30 ? '31 (último dia)' : k + 1]), r.dia)}</select></label>` : '',
    cada: r.tipo === 'diaria' ? `<label class="rotulo">Frequência<select class="campo" id="f-cada" name="cada">${opcoes(Array.from({ length: 30 }, (_, k) => [k + 1, k ? `A cada ${k + 1} dias` : 'Todo dia']), r.cada)}</select></label>`
      : r.tipo === 'semanal' ? `<label class="rotulo">Frequência<select class="campo" id="f-cada" name="cada">${opcoes([1, 2, 3, 4].map((k) => [k, k > 1 ? `A cada ${k} semanas` : 'Toda semana']), r.cada)}</select></label>` : '',
    data: r.tipo === 'nunca' ? `<label class="rotulo">Data<input class="campo" id="f-data" name="data" type="date" value="${f.data || ''}"></label>` : `<label class="rotulo">Começa em<input class="campo" id="f-inicio" name="inicio" type="date" value="${f.inicio}"></label>`,
    hora: `<label class="rotulo">${rot ? 'Horário ideal' : 'Horário'}<input class="campo" id="f-hora" name="hora" type="time" value="${f.hora || ''}"></label>`,
    horaTrab: rot && Regras.temTrabalho(estado) ? `<label class="rotulo">Nos dias de trabalho<input class="campo" id="f-hora-trab" name="horaTrab" type="time" value="${f.horaTrab || ''}"></label>${[['No sábado', 6], ['No domingo', 0]].map(([t, w]) => [t, Regras.horaNaLista(estado, f, [0, 1, 2, 3, 4, 5, 6].map((k) => Regras.somar(hoje, k + 1)).find((d) => Regras.diaSemana(d) === w))]).filter(([, h]) => h && f.hora).map(([t, h]) => `<p class="legenda">${t}, vale a hora da sua lista: ${h}.</p>`).join('')}` : '',
    lembrete: `<div data-lembrete${f.hora || f.horaTrab || f.depois || Regras.coposDe(f) ? '' : ' hidden'}><label class="chave"><span>Lembrar com notificação</span><input type="checkbox" role="switch" id="f-lembrete" name="lembrete"${f.lembrete ? ' checked' : ''}></label>
      <select class="campo" id="f-antes" name="antes" aria-label="Quando lembrar"${f.lembrete ? '' : ' hidden'}>${opcoes([[0, 'Na hora'], [5, '5 minutos antes'], [10, '10 minutos antes'], [30, '30 minutos antes'], [60, '1 hora antes'], [1440, '1 dia antes']], f.antes)}</select></div>`,
    cuida: rot && f.id !== Regras.DESENHO ? `<label class="rotulo">Muda no personagem<select class="campo" id="f-cuida" name="cuida">${opcoes([['', 'Automático, pelo nome'], ...Object.entries(CUIDADOS).map(([k, [t]]) => [k, t])], f.cuida || '')}</select></label>` : '',
  };
  const onde = f.hora ? Regras.periodoDaHora(f.hora) : f.periodo;
  c.periodo = rot && f.id !== Regras.DESENHO && !Regras.coposDe(f) ? `<div class="rotulo">Onde fica no dia<div class="segmento" role="group" aria-label="Onde fica no dia">${[[0, 'Manhã'], [1, 'Tarde'], [2, 'Noite'], ['', 'Livre']].map(([k, t]) => `<button type="button" id="per-${k}" data-a="quando" data-id="${k}" aria-pressed="${(onde ?? '') === k}">${t}</button>`).join('')}</div><p class="legenda" id="f-onde">${ondeTexto(onde)}</p></div>` : '';
  const avulso = !rot && ehLembrete(f) && (f.avulso || !!f.id);
  const outras = rot ? estado.itens.filter((x) => x.categoria === 'rotina' && x.id !== f.id).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) : [];
  c.depois = outras.length ? `<div class="par"><label class="rotulo">Lembrar depois de<select class="campo" id="f-depois" name="depois">${opcoes([['', 'Nenhuma'], ...outras.map((x) => [esc(x.id), esc(x.nome)])], f.depois?.de || '')}</select></label>
    <label class="rotulo" id="f-depois-tempo"${f.depois ? '' : ' hidden'}>Quanto tempo depois<select class="campo" name="depoisMin">${opcoes([15, 30, 60, 90, 120, 150, 180, 240, 300, 360].map((n) => [n, minutosTexto(n)]), f.depois?.min || 180)}</select></label></div>` : '';
  c.opcional = rot && f.id !== Regras.DESENHO ? `<div class="obriga"><label class="rotulo">Opcional<select class="campo" id="f-opcional" name="opcional">${opcoes([['', 'Não, conta sempre'], ['dias', 'Só conta em alguns dias'], ['folga', 'Opcional nas folgas'], ['sim', 'Sempre opcional']], f.opcional === true ? 'sim' : f.opcional || '')}</select></label>${f.opcional === 'dias' ? `<p class="legenda">Obrigatória em</p><div class="dias" role="group" aria-label="Dias em que é obrigatória">${LETRAS.map((l, k) => `<button type="button" id="do-${k}" data-a="diaObriga" data-id="${k}" aria-label="${DIAS[k]}" aria-pressed="${(f.obriga || []).includes(k)}">${l}</button>`).join('')}</div><p class="legenda">Bônus de ${Regras.XP.bonus} XP se fizer em</p><div class="dias" role="group" aria-label="Dias com bônus">${LETRAS.map((l, k) => `<button type="button" id="db-${k}" data-a="diaBonus" data-id="${k}" aria-label="${DIAS[k]}" aria-pressed="${Regras.temBonus(f, Regras.somar('2026-12-20', k))}"${(f.obriga || []).includes(k) ? ' disabled' : ''}>${l}</button>`).join('')}</div>` : ''}<p class="legenda">Quando é opcional, não fazer não tira XP nem mexe no personagem.</p></div>` : '';
  c.passa = rot && f.id !== Regras.DESENHO ? `<label class="rotulo">Se não fizer no período<select class="campo" name="passa">${opcoes([['', 'Automático: refeição não passa'], ['sim', 'Passa para o próximo'], ['nao', 'Não passa, conta como não feita']], f.passa === undefined ? '' : f.passa ? 'sim' : 'nao')}</select></label>` : '';
  c.copos = rot && (Regras.coposDe(f) || f.copos !== undefined || Regras.tema(f) === 'agua') ? `<label class="rotulo">Dividir em garrafas de ${Regras.COPO} ml<select class="campo" name="copos">${opcoes([['', 'Automático, pelo nome'], [0, 'Não dividir'], ...[2, 3, 4, 5, 6, 7, 8].map((n) => [n, `${n} garrafas, ${String((n * Regras.COPO) / 1000).replace('.', ',')} L`])], f.copos ?? '')}</select></label>` : '';
  c.minimo = rot && Regras.paginasDe(f) ? `<label class="rotulo">Mínimo de páginas por dia<input class="campo" type="number" inputmode="numeric" name="minimo" min="1" max="${Regras.paginasDe(f)}" value="${Regras.minimoDe(f)}"></label>` : '';
  c.soTrab = rot && f.id !== Regras.DESENHO && Regras.temTrabalho(estado) ? `<label class="chave"><span>Só nos dias de trabalho<small>Na folga e no feriado, não aparece nem conta</small></span><input type="checkbox" role="switch" name="soTrab"${f.soTrab ? ' checked' : ''}></label>` : '';
  const antes = r.tipo === 'nunca' ? [] : estado.itens.filter((x) => x.categoria === 'tarefa' && x.repete.tipo === 'nunca' && x.id !== f.id && (x.id === f.espera || !Regras.feito(estado, x, x.data))).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  c.espera = antes.length ? `<label class="rotulo">Só começa depois de<select class="campo" id="f-espera" name="espera">${opcoes([['', 'Nenhuma tarefa'], ...antes.map((x) => [esc(x.id), esc(x.nome)])], f.espera || '')}</select></label>` : '';
  c.segue = rot && !Regras.paginasDe(f) ? `<label class="chave"><span>Seguir meus checks<small>O horário parte do que você faz e anda 10 min por vez até o ideal</small></span><input type="checkbox" role="switch" name="segue"${f.fixa ? '' : ' checked'}></label>` : '';
  c.soCasa = rot && f.id !== Regras.DESENHO ? `<label class="chave"><span>Só dá para fazer em casa<small>Se à noite você disser que está fora, não conta</small></span><input type="checkbox" role="switch" name="soCasa"${Regras.precisaCasa(f) ? ' checked' : ''}></label>` : '';
  const nomeTipo = rot ? 'rotina' : avulso ? 'lembrete' : 'tarefa';
  // O essencial fica à vista; o resto espera em "Mais opções".
  const [vista, resto] = avulso ? [`<div><div class="par">${c.data.replace('>Data<', '>Avisar no dia<')}${c.hora.replace('>Horário<', '>Às<')}</div><p class="legenda">Opcional. Em branco, ele só fica guardado na lista.</p></div>`, c.tipo + campoArea(f) + c.lembrete] : rot ? [c.periodo + c.minimo + c.tipo + (umDia ? c.data : '') + c.dias + c.doMes + (!umDia && c.horaTrab ? `<div><div class="par">${c.hora}${c.horaTrab}</div><p class="legenda">Deixe o segundo vazio para usar o mesmo horário todo dia.</p></div>` : c.hora), c.cada + (umDia ? '' : c.data) + campoArea(f) + c.cuida + c.copos + c.depois + c.espera + c.passa + c.opcional + c.segue + c.soTrab + c.soCasa + c.lembrete]
    : [`<div class="par">${c.data}${c.hora}</div>`, c.tipo + c.dias + c.doMes + c.cada + c.espera + campoArea(f) + c.lembrete];
  folha.innerHTML = `<form data-f="salvar">${cabeca((f.id ? 'Editar ' : avulso ? 'Novo ' : 'Nova ') + nomeTipo, f.id && 'Apagar ' + nomeTipo)}
    ${f.id ? '' : `<div class="segmento">${Object.entries(TIPOS).map(([k, t]) => `<button type="button" id="cat-${k}" data-a="categoria" data-id="${k}" aria-pressed="${k === nomeTipo}">${t}</button>`).join('')}</div>`}
    <label class="rotulo">Nome<input class="campo" id="f-nome" name="nome" maxlength="120" required autocomplete="off" enterkeyhint="done" value="${esc(f.nome)}" placeholder="${rot ? 'Ex.: Alongar 10 minutos' : avulso ? 'Ex.: Comprar desodorante' : 'Ex.: Pagar a internet'}"></label>
    ${f.id && pausada(f) ? `<button type="button" class="botao leve" data-a="retomar">Pausada até ${dataCurta(pausada(f).ate)}. Voltar agora</button>` : ''}
    ${f.id ? feitaNaFicha(f) : ''}
    ${vista}
    ${f.id && rot && f.id !== Regras.DESENHO && !Regras.coposDe(f) && !Regras.paginasDe(f) ? `<button type="button" class="trocar" data-a="menorDaFolha">${f.menor ? `Por enquanto: ${esc(f.menor.texto)}` : 'Usar uma versão menor por enquanto'}</button>` : ''}
    <details class="mais"${maisAberto ? ' open' : ''}><summary>Mais opções</summary><div>${resto}</div></details>
    ${!f.id && retomado ? `<button type="button" class="botao risco" data-a="descartar">Descartar rascunho</button>` : ''}
    <div class="rodape"><p class="erro" id="f-erro" role="alert"></p><button class="botao">Salvar</button></div></form>`;
  if (foco) document.getElementById(foco)?.focus();
}
/** Na ficha de algo já feito no dia aberto, a hora em que foi feito, com o caminho para corrigir. */
function feitaNaFicha(f) {
  const i = dados.registros[f.id]; if (aba !== 'hoje' || !i || Regras.coposDe(i) || Regras.paginasDe(i) || !Regras.feito(estado, i, dia)) return '';
  const as = Regras.marcadaAs(estado, i, dia);
  return `<button type="button" class="botao leve" data-a="horaDaFicha">${as ? `Feita às ${as}. Mudar a hora` : 'Feita. Dizer a hora'}</button>`;
}
const ondeTexto = (p) => (p === undefined ? 'O app põe onde você costuma fazer.' : `Aparece na aba ${PERIODOS[p][0]}, mesmo sem horário.`);
/** Passa o que está nos campos para o rascunho. */
function lerFolha() {
  const d = new FormData(folha.querySelector('form')), f = rascunho;
  if (f.tipo === 'mes') return;
  if (f.tipo === 'pdf') { if (d.has('nome')) f.nome = d.get('nome').trim(); return; }
  if (f.tipo === 'falar') {
    if (d.has('texto')) f.texto = d.get('texto');
    if (f.itens) f.itens = f.itens.map((x, k) => (x.acao ? { ...x, alvo: d.get('v-alvo-' + k) ?? x.alvo, hora: d.get('v-hora-' + k)?.slice(0, 5) ?? x.hora, data: d.get('v-data-' + k) ?? x.data, ate: d.get('v-ate-' + k) ?? x.ate, vale: d.get('v-vale-' + k) ?? x.vale, n: d.has('v-n-' + k) ? Math.min(999, Math.max(0, Math.round(+d.get('v-n-' + k)) || 0)) : x.n, periodo: d.has('v-per-' + k) ? +d.get('v-per-' + k) : x.periodo } : { ...x, nome: d.get('v-nome-' + k).trim(), tipo: d.get('v-tipo-' + k), hora: (d.get('v-hora-' + k) ?? x.hora).slice(0, 5), ...(d.has('v-fez-' + k) ? { feito: { ...x.feito, hora: d.get('v-fez-' + k).slice(0, 5), semHora: !d.get('v-fez-' + k) } } : {}), data: d.get('v-data-' + k) ?? x.data, periodo: d.has('v-per-' + k) ? (d.get('v-per-' + k) === '' ? undefined : +d.get('v-per-' + k)) : x.periodo }));
    return;
  }
  if (d.has('area')) f.area = d.get('area');
  if (d.has('espera')) { if (d.get('espera')) f.espera = d.get('espera'); else delete f.espera; }
  if (d.has('copos')) { if (d.get('copos') === '') delete f.copos; else f.copos = +d.get('copos'); }
  if (d.has('passa')) { if (d.get('passa')) f.passa = d.get('passa') === 'sim'; else delete f.passa; }
  if (d.has('depois')) { if (d.get('depois')) f.depois = { de: d.get('depois'), min: +d.get('depoisMin') || 180 }; else delete f.depois; }
  if (d.has('cuida')) {
    if (d.get('opcional')) f.opcional = d.get('opcional') === 'sim' || d.get('opcional'); else delete f.opcional;
    if (f.opcional === 'dias') { f.obriga ??= [1, 3, 5]; f.bonus ??= []; } else { delete f.obriga; delete f.bonus; }
    if (folha.querySelector('[name=soTrab]')) { if (d.has('soTrab')) f.soTrab = true; else delete f.soTrab; }
    if (+d.get('minimo') > 0) f.minimo = Math.round(+d.get('minimo'));
    f.cuida = d.get('cuida');
    // Só guarda a escolha quando ela muda: enquanto isso, o app decide pelo tema.
    if (d.has('soCasa') !== Regras.precisaCasa(f)) f.soCasa = d.has('soCasa');
  }
  if (f.tipo === 'meta') { f.texto = d.get('nome').trim(); return; }
  if (f.tipo === 'hora') { f.h = d.get('h').slice(0, 5) || f.h; if (folha.querySelector('[name=segue]')) f.segue = d.has('segue'); return; }
  if (f.tipo === 'menor') { f.texto = d.get('texto').trim(); return; }
  if (f.tipo === 'paginas') { f.n = Math.min(999, Math.max(0, Math.round(+d.get('pag')) || 0)); return; }
  if (f.tipo === 'minutos') { f.min = Math.min(180, Math.max(1, Math.round(+d.get('min')) || f.min)); return; }
  if (folha.querySelector('[name=segue]') && d.has('segue') === !!f.fixa) f.fixa = !d.has('segue');
  if (f.tipo === 'compromisso') { f.onde = d.get('onde') || ''; f.antes = +d.get('antes') || 60; f.min = Math.min(720, Math.max(0, Math.round(+d.get('min')) || 0)); f.fixo = d.has('fixo'); return; }
  if (f.tipo === 'trabalho') {
    const n = (x) => Math.min(300, Math.max(0, Math.round(+d.get(x)) || 0));
    f.dias = d.getAll('dia').map(Number).sort(); f.entra = d.get('entra').slice(0, 5); f.sai = d.get('sai').slice(0, 5);
    f.casaDe = d.get('casaDe').slice(0, 5); f.casaAte = d.get('casaAte').slice(0, 5);
    f.rotas = f.rotas.map((r, k) => ({ ...r, nome: d.get('nome-' + k).trim(), min: n('min-' + k), pe: n('pe-' + k), preferida: d.get('preferida') === String(k), chuva: d.has('chuva-' + k) })); f.cidade = d.get('cidade').trim();
    return;
  }
  if (DE_PASSOS.includes(f.tipo)) {
    if (f.tipo === 'noiteDom') f.comeca = d.get('comeca').slice(0, 5) || f.comeca;
    if (f.tipo.startsWith('noite')) { f.dorme = d.get('dorme').slice(0, 5) || f.dorme; f.estica = d.get('estica') || ''; }
    else { f.acorda = d.get('acorda').slice(0, 5) || f.acorda; if (d.has('antes')) f.antes = +d.get('antes'); f.tolera = +d.get('tolera') || 0; }
    f.passos = f.passos.map((p, k) => ({ ...p, nome: d.get('p-nome-' + k).trim(), min: Math.min(180, Math.max(0, Math.round(+d.get('p-min-' + k)) || 0)), ligado: d.has('p-liga-' + k), sePrecisar: d.has('p-se-' + k) }));
    return;
  }
  if (f.tipo === 'registro') { if (d.has('emCasa')) f.emCasa = d.get('emCasa'); f.notas = Object.fromEntries(Object.keys(Regras.MEDIDAS).filter((k) => d.has(k)).map((k) => [k, +d.get(k)])); f.texto = d.get('texto').trim(); return; }
  if (f.tipo === 'diario') { f.pensamento = d.get('pensamento').trim(); f.alternativa = d.get('alternativa').trim(); return; }
  f.nome = d.get('nome').trim();
  f.repete = { ...f.repete, tipo: d.get('tipo'), cada: +(d.get('cada') || 1), dia: +(d.get('dia') || f.repete.dia || 1) };
  if (d.has('data')) f.data = d.get('data');
  if (d.get('inicio')) f.inicio = d.get('inicio');
  if (f.categoria === 'rotina' && f.repete.tipo === 'nunca') { f.data ||= dia < hoje ? hoje : dia; f.inicio = f.data; }
  if (d.has('horaTrab')) f.horaTrab = d.get('horaTrab').slice(0, 5);
  f.hora = (d.get('hora') || '').slice(0, 5); f.lembrete = d.has('lembrete'); f.antes = +d.get('antes');
  if (f.hora && f.periodo !== undefined) f.periodo = Regras.periodoDaHora(f.hora);
}

/** Lembrete com hora e sem dia vale para a próxima vez que der essa hora; com dia e sem hora, avisa às 9h. */
function completarLembrete(i) {
  if (!ehLembrete(i)) { delete i.avulso; return i; }
  i.avulso = true;
  if (i.hora && !i.data) i.data = i.hora > horaAgora() ? hoje : Regras.somar(hoje, 1);
  else if (i.data && !i.hora) i.hora = '09:00';
  return i;
}
/** Depois de criar: abre o período em que a rotina caiu e diz onde ela está. */
function mostrarOnde(id) {
  const i = estado.porId.get(id); if (!i) return 'Salvo.';
  if (i.categoria !== 'rotina') return ehLembrete(i) ? `"${i.nome}" está nos lembretes${i.data ? `, com aviso ${quando(i.data)} às ${i.hora}` : ''}.` : 'Salvo.';
  const x = Regras.doDia(estado, dia).find((y) => y.id === id);
  if (!x) { const d = Regras.proximaOcorrencia(i, hoje); return d ? `"${i.nome}" ${i.repete.tipo === 'nunca' ? `fica para ${quando(d)}` : `começa ${quando(d)}`}.` : `"${i.nome}" está na aba Rotina.`; }
  const p = Regras.noPeriodo(estado, x, dia, hoje, horaAgora()).em;
  if (aba === 'hoje') { periodo = p; desenhar(); }
  return `"${i.nome}" está em ${PERIODOS[p][0]}.`;
}

let relogioAviso = 0, desfazer = null;
/** `extra` = [ação, id, texto]: um segundo botão no aviso. */
function avisar(t, volta, rotulo = 'Desfazer', extra = null) {
  desfazer = volta || null;
  $('#aviso').classList.toggle('com-extra', !!extra);
  $('#aviso').innerHTML = `<span>${esc(t)}</span>${extra ? `<button type="button" data-a="${extra[0]}" data-id="${esc(extra[1])}"${extra[3] ? ` data-lista="${extra[3]}"` : ''}>${extra[2]}</button>` : ''}${volta ? `<button type="button" data-a="desfazer">${rotulo}</button>` : '<span></span>'}`;
  $('#aviso').classList.add('on');
  clearTimeout(relogioAviso); relogioAviso = setTimeout(() => $('#aviso').classList.remove('on'), extra ? 9000 : volta ? 6000 : 3500);
}

// ---------- ações ----------
async function tentar(f) {
  ocupado = true; desenhar();
  try { await f(); } catch (e) { avisar(e.message); }
  ocupado = false; desenhar();
}
/** "Presto barba, desodorante": um lembrete para cada. "Comprar a, b" repete o verbo. */
function criarLembretes(texto) {
  const l = Voz.dividir(texto.replace(/\s+e\s+/gi, ' \u0001 ')).map((n) => n.replace(/ \u0001 /g, ' e ')), compra = /^comprar\s/i.test(l[0] || '');
  return l.map((n, k) => ({ ...novoItem('lembrete'), id: novoId('i'), nome: (compra && k && !/^comprar\s/i.test(n) ? 'Comprar ' + n[0].toLowerCase() + n.slice(1) : n).slice(0, 120) }));
}

// ---------- falar: a voz vira texto, o texto vira rotina, tarefa, lembrete ou meta ----------
let escuta = null;
const SEM_VOZ = 'O microfone não abriu por aqui. Toque no texto e use o microfone do teclado: funciona igual.';
const abrirFalar = () => abrirFolha(guardados.falar || { id: 'falar', tipo: 'falar', texto: '', itens: null }, !!guardados.falar);
const botaoFalar = () => `<button type="button" class="botao microfone" data-a="ouvir" aria-pressed="${!!escuta}">${svg('voz')}<span>${escuta ? 'Ouvindo. Toque para parar' : 'Falar'}</span></button>`;
function folhaFalar(f) {
  if (f.resposta) return `<form data-f="falar">${cabeca(esc(f.resposta.titulo))}${f.resposta.grupos.map(([t, l]) => `<div class="entendido">${t ? `<b>${esc(t)}</b>` : ''}<ul class="resposta">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('') || `<p>${esc(f.resposta.vazio)}</p>`}
    <div class="rodape"><button type="button" class="botao" data-a="falarDeNovo">Pedir outra coisa</button></div></form>`;
  if (!f.itens) return `<form data-f="falar">${cabeca('O que você precisa?')}
    ${botaoFalar()}
    <label class="rotulo">Ou escreva do seu jeito<textarea class="campo" id="fala" name="texto" rows="4" maxlength="1000" placeholder="Ex.: banhei das 11 às 11:15. Comprar desodorante. O que falta hoje?">${esc(f.texto)}</textarea></label>
    <p class="legenda" id="fala-aviso" role="status">${esc(f.aviso || 'Crie, marque como feito, mude, apague ou pergunte. Se você fez algo que ainda não existe, eu crio e marco.')}</p>
    <div class="rodape"><button class="botao">Continuar</button></div></form>`;
  const campo = (k, x, umDia = x.tipo === 'hoje', soHoje = (x.feito?.data || x.data || hoje) === hoje ? 'Só hoje' : 'Só um dia') => `<div class="par${x.tipo === 'rotina' ? '' : ' alta'}"><label class="rotulo">Tipo<select class="campo" name="v-tipo-${k}">${opcoes([['hoje', soHoje], ...Object.entries(TIPOS).filter(([t]) => !x.feito || t !== 'lembrete'), ['meta', 'Meta de hoje']], x.tipo)}</select></label>
    ${x.tipo === 'rotina' || umDia ? `<label class="rotulo">Onde fica<select class="campo" name="v-per-${k}">${opcoes([...PERIODOS.map(([t], p) => [p, t]), ...(umDia ? [] : [['', 'Livre']])], x.periodo ?? '')}</select></label>` : ''}${x.tipo === 'rotina' || x.tipo === 'meta' || x.feito || x.repete.tipo !== 'nunca' ? '' : `<label class="rotulo">${x.tipo === 'lembrete' ? 'Avisar no dia' : 'Data'}<input class="campo" type="date" name="v-data-${k}" value="${x.data}"></label>`}
    ${x.tipo === 'meta' || (x.feito && x.tipo !== 'rotina') ? '' : `<label class="rotulo">${x.tipo === 'rotina' ? 'Horário ideal' : 'Horário'}<input class="campo" type="time" name="v-hora-${k}" value="${x.hora}"></label>`}
    ${x.feito && x.tipo !== 'meta' ? `<label class="rotulo">${x.feito.data === hoje ? 'Feito às' : `Feito ${quando(x.feito.data)}, às`}<input class="campo" type="time" name="v-fez-${k}" value="${x.feito.hora || (x.feito.data === hoje && !x.feito.semHora ? horaAgora() : '')}"></label>` : ''}</div>`;
  return `<form data-f="falar">${cabeca(f.itens.length === 1 ? 'Entendi assim' : `Entendi ${f.itens.length} coisas`)}
    ${f.itens.map((x, k) => x.acao ? cartaoComando(x, k) : `<div class="entendido"><div class="nome"><input class="campo" name="v-nome-${k}" maxlength="120" required autocomplete="off" aria-label="Nome" value="${esc(x.nome)}"><button type="button" data-a="tirarFalado" data-id="${k}" aria-label="Tirar ${esc(x.nome)}">${svg('fechar')}</button></div>${campo(k, x)}${x.tipo === 'hoje' ? '<p class="legenda">Fica só nesse dia, na lista do período. Não vira rotina e não tira XP se não der.</p>' : ''}${x.repete.tipo !== 'nunca' && x.tipo !== 'meta' ? `<p class="legenda">${repeticao(x)}${x.tipo === 'rotina' && Regras.ehExercicio(x.nome) ? '. Obrigatória na segunda, quarta e sexta, na hora do treino da manhã. Opcional nos outros dias, com bônus na terça e na quinta' : ''}</p>` : ''}</div>`).join('')}
    <div class="rodape"><p class="erro" id="f-erro" role="alert"></p><div class="par"><button type="button" class="botao leve" data-a="falarDeNovo">Voltar</button><button class="botao">${f.troca !== undefined ? 'Salvar' : f.itens.some((x) => x.acao) ? 'Confirmar' : f.itens.length === 1 ? 'Criar' : 'Criar ' + f.itens.length}</button></div></div></form>`;
}
/** A rotina, ou a tarefa em aberto, que já é essa coisa com outro nome. */
const jaExiste = (nome, menos = '') => estado.itens.filter((i) => i.id !== menos && Regras.mesmaCoisa(i.nome, nome) && (i.repete.tipo !== 'nunca' || (i.categoria === 'tarefa' && !Regras.feito(estado, i, i.data)))).sort((a, b) => (b.categoria === 'rotina') - (a.categoria === 'rotina'))[0];
/** O pedido de criar algo que já está no app vira marcar ou mudar o que existe. Criar mesmo assim fica como opção. */
function semRepetir(x) {
  if (x.acao && !x.novo) return x;
  const n = x.acao ? x.novo : x; if (n.tipo === 'meta') return x;
  n.nome = Regras.nomePadrao(n.nome);
  if (/ de novo$/.test(n.nome) || (x.acao && x.alvo && x.alvo !== 'novo')) return x;
  const i = jaExiste(n.nome); if (!i) return x;
  const base = { dito: n.nome, alvo: i.id, opcoes: [i.id], novo: n }, f = n.feito, rot = i.categoria === 'rotina';
  if (f) return { ...base, acao: 'feito', data: f.data, hora: f.hora || '', ini: f.ini || '' };
  if (n.hora && (n.tipo === 'rotina' || (n.tipo === 'hoje' && n.data === hoje && !Regras.feito(estado, i, hoje) && Regras.ocorre(i, hoje))) && rot) return { ...base, acao: 'mudar', hora: n.hora, data: '', vale: n.tipo === 'hoje' ? 'hoje' : n.soTrab ? 'trab' : 'todo' };
  if (n.tipo === 'rotina' && rot && n.periodo !== undefined && n.periodo !== periodoDaRotina(i) && !Regras.ehExercicio(i.nome)) return { ...base, acao: 'mudar', hora: '', data: '', periodo: n.periodo, vale: 'todo' };
  // Hoje ela já foi feita: querer de novo é uma vez a mais. Tarefa com data nova também é outra.
  if ((n.tipo === 'hoje' && (n.data !== hoje || Regras.feito(estado, i, hoje) || !Regras.ocorre(i, hoje))) || (n.tipo !== 'rotina' && n.tipo !== 'hoje' && n.data && n.data !== i.data)) return x;
  return { ...base, acao: 'jaTem' };
}
function entenderFala() {
  const f = rascunho, { pergunta, registro, pensamento, itens: l = [] } = Voz.pedir(f.texto, hoje, horaAgora(), alvosDaVoz());
  if (pergunta) { f.resposta = responder(pergunta); f.texto = f.aviso = ''; desenharFolha(); folha.scrollTop = 0; return; }
  if (registro) return abrirRegistroFalado(registro);
  if (pensamento) { guardarRascunho('falar'); const m = momentoAgora(), g = guardados[chaveTexto('diario', hoje, m)] || novoTexto('diario', hoje, m); abrirFolha({ ...g, pensamento: [g.pensamento, pensamento].filter(Boolean).join(' ').slice(0, 1500) }, true); return; }
  if (!l.length) { f.aviso = f.texto.trim() ? 'Não entendi. Tente algo como "comprar desodorante" ou "já tomei banho".' : 'Fale ou escreva o que você precisa.'; return desenharFolha(); }
  // Tudo passa pela conferência: a pessoa vê o que foi entendido e confirma.
  f.aviso = ''; f.itens = l.map(semRepetir); desenharFolha(); folha.scrollTop = 0;
}
/** "Registro da tarde: ansiedade 6": abre o registro do momento já marcado, para conferir e salvar. */
function abrirRegistroFalado({ momento, texto }) {
  guardarRascunho('falar'); folha.close();
  const m = momento || momentoAgora(), f = guardados[chaveTexto('registro', hoje, m)] || novoTexto('registro', hoje, m);
  textoLido = textoSalvo('registro', hoje, m)?.texto || '';
  abrirFolha(f, true);
  if (texto) entenderRegistro(texto, f.texto.trim());
}
/** Registro do dia: marca as notas e o "em casa" que foram ditos. Pela voz, o que acabou de ser dito vale; no texto escrito, só preenche o que está em branco.
 *  Devolve se marcou algo. Nada é salvo aqui: a pessoa confere e salva. */
let textoLido = '';
function entenderRegistro(falado, antes = '') {
  lerFolha(); const f = rascunho, voz = falado !== undefined, r = Voz.registro(voz ? falado : f.texto), marcou = [];
  for (const [k, t] of Object.entries(Regras.MEDIDAS)) if (k in r.notas && (voz || Regras.notaDe(f, k) === null)) { f.notas[k] = r.notas[k]; marcou.push(`${t} ${r.notas[k]}`); }
  if (f.momento === 'noite' && r.emCasa && (voz || !f.emCasa)) { f.emCasa = r.emCasa; marcou.push({ sim: 'em casa', volto: 'volta hoje', fora: 'vai dormir fora' }[r.emCasa]); }
  if (voz) f.texto = [antes, r.texto].filter(Boolean).join(/[.!?]$/.test(antes) ? ' ' : '. ').slice(0, 1500);
  textoLido = f.texto;
  if (voz || marcou.length) { desenharFolha(); folha.scrollTop = 0; $('#fala-aviso').textContent = marcou.length ? `Marquei: ${marcou.join(', ')}. Confira e salve.` : 'Anotado. Confira e salve. Para marcar as escalas, diga o número: "ansiedade 4".'; }
  return marcou.length > 0;
}
/** Trocar o tipo na conferência acerta a repetição. */
function trocarTipo(k) {
  lerFolha(); const x = rascunho.itens[k];
  if (x.tipo === 'hoje') { x.repete = { ...x.repete, tipo: 'nunca' }; x.data = x.feito?.data || x.data || hoje; x.periodo ??= x.hora ? Regras.periodoDaHora(x.hora) : periodoAberto(); }
  else if (x.tipo === 'rotina') { if (x.repete.tipo === 'nunca') x.repete = { ...x.repete, tipo: 'diaria', cada: 1 }; x.periodo ??= x.hora ? Regras.periodoDaHora(x.hora) : periodoAberto(); }
  else if (x.tipo === 'lembrete' || x.feito) { x.repete = { ...x.repete, tipo: 'nunca' }; if (x.feito) x.data = x.feito.data; }
  desenharFolha(); folha.querySelector(`[name=v-tipo-${k}]`).focus();
}
/** O que impede o pedido, ou ''. Ao ajustar, as metas que ele já tinha criado não contam. */
function erroDoPedido(itens, f) {
  const l = itens.filter((x) => !x.acao), erro = itens.filter((x) => x.acao).map(erroDoComando).find(Boolean);
  if (erro) return erro;
  if (l.some((x) => x.feito && x.feito.data === hoje && x.feito.hora > horaAgora())) return 'Essa hora ainda não chegou.';
  const metas = l.filter((x) => x.tipo === 'meta').length, livres = 3 - Regras.metasDoDia(estado, hoje).length + (f.troca || 0);
  return metas <= livres ? '' : livres > 0 ? `Cabem só mais ${livres === 1 ? '1 meta' : livres + ' metas'} hoje.` : 'Você já tem 3 metas hoje. Troque o tipo ou tire esta.';
}
function criarFalados() {
  // "Criar" escolhido na lista de um comando vira um item novo, já feito.
  const itens = rascunho.itens.map((x) => (x.alvo === 'novo' && !x.novo.feito ? x.novo : x.alvo === 'novo' ? { ...x.novo, feito: { ...x.novo.feito, hora: x.hora || '', ini: eHora(x.ini) && x.ini < x.hora ? x.ini : '' } } : x)), erro = erroDoPedido(itens, rascunho);
  if (erro) { $('#f-erro').textContent = erro; return; }
  fazerPedido(itens, rascunho);
}
/** O último pedido que criou algo, para "Ajustar": os itens, o texto e como voltar atrás. */
let ultimoPedido = null;
/** O registro de que o item novo já foi feito. */
function marcaDoNovo(i, { data, hora, ini, semHora }) {
  const as = hora || (data === hoje && !semHora ? horaAgora() : ''), copos = Regras.coposDe(i), paginas = Regras.paginasDe(i);
  return { id: Regras.idFeito(i.id, data), tipo: 'feito', item: i.id, data, feito: true, em: hoje, as, ini: eHora(ini) && ini < as ? ini : '', ...(copos ? { copos: Array(copos).fill(as) } : {}), ...(paginas ? { paginas } : {}) };
}
function fazerPedido(itens, f) {
  const cmds = itens.filter((x) => x.acao), l = itens.filter((x) => !x.acao);
  guardarRascunho('falar'); folha.close();
  if (f.troca !== undefined) ultimoPedido?.volta?.(); // ajustar: sai o que tinha sido criado, entra o corrigido
  ultimoPedido = null;
  const novos = l.map((x) => {
    if (x.tipo === 'meta') return { id: novoId('m'), tipo: 'meta', data: hoje, texto: x.nome, feita: !!x.feito, criada: Date.now() };
    if (x.tipo === 'hoje') {
      const d = x.feito?.data || x.data || hoje, h = x.feito ? '' : x.hora, i = { ...novoItem('rotina'), id: novoId('i'), nome: x.nome, hora: h, data: d, inicio: d, repete: { tipo: 'nunca', cada: 1, dias: [], dia: 1 } };
      if (h) i.periodo = Regras.periodoDaHora(h); else if (x.periodo === undefined) delete i.periodo; else i.periodo = x.periodo;
      return i;
    }
    const i = { ...novoItem(x.tipo), id: novoId('i'), inicio: x.feito && x.feito.data < hoje ? x.feito.data : hoje, nome: x.nome, hora: x.feito && x.tipo !== 'rotina' ? '' : x.hora, data: x.tipo === 'rotina' ? '' : x.data, repete: { ...x.repete } };
    if (x.tipo === 'rotina') { if (x.periodo === undefined && !x.hora) delete i.periodo; else i.periodo = x.hora ? Regras.periodoDaHora(x.hora) : x.periodo; if (x.soTrab) i.soTrab = true; if (Regras.ehExercicio(x.nome)) Object.assign(i, { opcional: 'dias', obriga: [1, 3, 5], bonus: [2, 4], fixa: true }); }
    else if (x.tipo === 'tarefa' && x.hora && !x.data && x.repete.tipo === 'nunca') i.data = x.hora > horaAgora() ? hoje : Regras.somar(hoje, 1);
    return completarLembrete(i);
  });
  const marcas = novos.flatMap((i, k) => (l[k].feito && i.tipo === 'item' ? [marcaDoNovo(i, l[k].feito)] : []));
  const guarda = (volta) => { if (novos.length) ultimoPedido = { itens, texto: f.texto, volta, metas: novos.filter((i) => i.tipo === 'meta').length }; return volta; }, ajustar = novos.length ? ['ajustarPedido', '', 'Ajustar'] : null;
  if (cmds.length || l.some((x) => x.feito)) return executar(cmds, novos, marcas, guarda, ajustar);
  const volta = guarda(gravar(...novos)), semAviso = novos.some((i) => i.hora) && !(inscricao && dados.enviada), um = novos.length === 1 && novos[0].tipo === 'item';
  const onde = um ? mostrarOnde(novos[0].id) : novos.length === 1 ? 'Entrou nas metas de hoje.' : `${novos.length} itens criados.`;
  avisar(onde + (semAviso ? ' Para receber o aviso, ligue as notificações em Ajustes.' : ''), volta, 'Desfazer', ajustar);
}
// ---------- comandos por voz: usam os mesmos registros do toque ----------
const NA_HORA = ['feito', 'desfazer', 'paginas', 'copos', 'menosCopo', 'chegar'];
/** Tudo em que a pessoa pode mexer falando. `cita` = rotinas que o passo da lista marca junto. */
function alvosDaVoz() {
  const unica = (i) => i.repete.tipo === 'nunca', feito = (i) => Regras.feito(estado, i, unica(i) ? i.data : hoje), rotinas = estado.itens.filter((i) => i.categoria === 'rotina');
  const l = estado.itens.filter((i) => !(unica(i) && feito(i) && dados.registros[Regras.idFeito(i.id, i.data)]?.em !== hoje))
    .map((i) => ({ id: i.id, nome: i.nome, tipo: tipoDe(i), item: true, fez: feito(i), hora: Regras.horaBase(estado, i, hoje), periodo: i.periodo, copos: Regras.coposDe(i), paginas: Regras.paginasDe(i), pausada: !!pausada(i) }));
  for (const m of Regras.metasDoDia(estado, hoje)) l.push({ id: m.id, nome: m.texto, tipo: 'meta', fez: !!m.feita });
  for (const [x, p] of [[Regras.manhaDoDia(estado, hoje), 0], [Regras.noiteDoDia(estado, hoje), 2]]) for (const s of x?.passos || []) if (!s.ligado)
    l.push({ id: s.id, nome: s.nome, tipo: 'passo', fez: !!s.marca && s.marca !== '-', periodo: p, cita: rotinas.filter((i) => !Regras.coposDe(i) && !Regras.paginasDe(i) && (i.periodo ?? p) === p && Regras.citaRotina(s.nome, i.nome)).map((i) => i.id) });
  for (const [per, x] of Object.entries(Regras.dentesDoDia(estado, hoje) || {})) if (x?.extra) l.push({ id: 'dentes:' + per, nome: 'Escovar os dentes', tipo: 'dentes', fez: !!x.marca, periodo: per === 'manha' ? 0 : 2 });
  return l;
}
const NOME_ACAO = { feito: 'Marcar como feito', desfazer: 'Desmarcar', paginas: 'Anotar páginas', copos: 'Somar garrafas', menosCopo: 'Tirar garrafas', chegar: 'Marcar a chegada', mudar: 'Mudar', pausar: 'Pausar', retomar: 'Voltar à rotina', apagar: 'Apagar', jaTem: 'Já está no app' };
const serveNoComando = (x, a) => (x.acao === 'mudar' || x.acao === 'jaTem' ? a.item : x.acao === 'pausar' ? a.tipo === 'rotina' : x.acao === 'retomar' ? a.pausada : x.acao === 'apagar' ? a.item || a.tipo === 'meta' : x.acao === 'paginas' ? a.paginas : /[cC]opo/.test(x.acao) ? a.copos : !a.paginas);
function cartaoComando(x, k) {
  const todos = alvosDaVoz().filter((a) => a.id === x.alvo || serveNoComando(x, a)), ordem = [...new Set([x.alvo, ...x.opcoes])].map((id) => todos.find((a) => a.id === id)).filter(Boolean), resto = todos.filter((a) => !ordem.includes(a)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const nome = (a) => esc(a.nome) + (a.item || a.tipo === 'meta' ? '' : a.periodo === 0 ? ', de manhã' : ', à noite'), a = todos.find((y) => y.id === x.alvo), campo = (t, n, tipo, v) => `<label class="rotulo">${t}<input class="campo" type="${tipo}" name="v-${n}-${k}" value="${v}"></label>`;
  const campos = x.acao === 'mudar' ? [x.periodo !== undefined ? `<label class="rotulo">Passa para<select class="campo" name="v-per-${k}">${opcoes(PERIODOS.map(([t], p) => [p, t]), x.periodo)}</select></label>` : '', x.data ? campo('Novo dia', 'data', 'date', x.data) : '', x.hora ? campo('Novo horário', 'hora', 'time', x.hora) : '',
    x.hora && (!a || a.tipo === 'rotina') ? `<label class="rotulo">Vale para<select class="campo" name="v-vale-${k}">${opcoes([['hoje', 'Só hoje'], ['todo', 'Sempre'], ...(Regras.temTrabalho(estado) ? [['trab', 'Dias de trabalho'], ['folga', 'Folgas']] : [])], x.vale)}</select></label>` : ''].join('')
    : x.acao === 'pausar' ? campo('Até', 'ate', 'date', x.ate) : x.acao === 'paginas' ? campo('Quantas páginas', 'n', 'number', x.n || Regras.minimoDe(dados.registros[x.alvo] || {nome: '', categoria: ''}) || '') : x.acao === 'feito' && (x.hora || x.futura) ? campo('Terminou às', 'hora', 'time', x.futura ? horaAgora() : x.hora) : '';
  return `<div class="entendido"><div class="nome"><b>${NOME_ACAO[x.acao]}</b><button type="button" data-a="tirarFalado" data-id="${k}" aria-label="Tirar: ${NOME_ACAO[x.acao]}">${svg('fechar')}</button></div>
    ${x.acao === 'chegar' ? '' : `<select class="campo" name="v-alvo-${k}" aria-label="O quê">${opcoes([...(x.alvo ? [] : [['', 'Escolha qual é']]), ...(x.novo ? [['novo', `Criar outra: ${esc(x.novo.nome)}`]] : []), ...[...ordem, ...resto].map((y) => [esc(y.id), nome(y)])], x.alvo)}</select>`}
    ${campos ? `<div class="par">${campos}</div>` : ''}${!x.alvo ? `<p class="legenda">${x.opcoes.length ? 'Achei mais de um parecido com' : 'Não achei'} "${esc(x.dito)}".${x.novo ? ' Escolha ou crie.' : ''}</p>` : ''}</div>`;
}
function erroDoComando(x) {
  if (x.acao === 'chegar') return '';
  if (!x.alvo) return 'Escolha qual é, ou tire do pedido.';
  const i = dados.registros[x.alvo];
  if (x.acao === 'paginas' && !x.n) return 'Diga quantas páginas.';
  if (x.acao === 'pausar' && !(x.ate >= hoje)) return 'Escolha até que dia pausar.';
  if (x.acao === 'feito' && x.hora > horaAgora() && (x.data || hoje) === hoje) return 'Essa hora ainda não chegou.';
  if (x.acao !== 'mudar') return '';
  if (x.data && i.repete.tipo !== 'nunca') return `"${i.nome}" se repete, então não muda de dia. Mude o horário ou pause.`;
  if (x.periodo !== undefined && i.categoria !== 'rotina') return `"${i.nome}" não é rotina. Dê um horário.`;
  return '';
}
/** Monta os registros de um comando em `m` e devolve a frase do que mudou; '' em `mudou` = já estava assim. */
function montarComando(x, m, alvos) {
  const pega = (id) => m.get(id) ?? dados.registros[id], poe = (r) => m.set(r.id, r), agora = horaAgora(), data = x.data || hoje, a = alvos.find((y) => y.id === x.alvo), i = pega(x.alvo), nome = a?.nome;
  const diario = (d) => m.get('d:' + d) ?? doDiario(d), as = x.hora || (data === hoje ? agora : ''), ini = eHora(x.ini) && x.ini < as ? x.ini : '', quandoFoi = ini ? `, das ${ini} às ${as}` : x.hora ? `, às ${as}` : data < hoje ? `, ${quando(data)}` : '';
  const check = (id, d, feito, mais = {}) => { const k = Regras.idFeito(id, d); poe({ ...pega(k), id: k, tipo: 'feito', item: id, data: d, feito, em: hoje, as: feito ? as : '', ini: feito ? ini : '', apagado: false, ...mais }); };
  if (x.acao === 'jaTem') return { nada: true, frase: `"${nome}" já está no app` };
  if (x.acao === 'chegar') { poe({ ...diario(hoje), chegou: x.hora || agora, emCasa: 'sim' }); return { frase: `Chegada marcada às ${x.hora || agora}` }; }
  if (x.acao === 'feito' || x.acao === 'desfazer') {
    const on = x.acao === 'feito', nada = a.fez === on && !x.hora;
    const diz = { nada, frase: nada ? `"${nome}" já estava ${on ? 'marcado' : 'sem marcar'}` : on ? `"${nome}" feito${quandoFoi}` : `"${nome}" desmarcado` };
    if (a.tipo === 'meta') { if (!nada) poe({ ...i, feita: on }); return diz; }
    if (a.tipo === 'passo' || a.tipo === 'dentes') {
      if (nada) return diz;
      const d = diario(data); poe({ ...d, passos: { ...d.passos, [x.alvo]: on ? as || 'ok' : '' }, ...(ini || d.inicios?.[x.alvo] ? { inicios: { ...d.inicios, [x.alvo]: ini ? { de: ini, ate: as } : '' } } : {}) });
      for (const id of a.cita || []) check(id, data, on);
      return diz;
    }
    const unica = i.repete.tipo === 'nunca', d = unica ? i.data : Regras.ocorre(estado.porId.get(i.id), data) ? data : (on && Regras.atrasada(estado, i, hoje)) || data;
    if ((unica ? a.fez : Regras.feito(estado, i, d)) === on && !x.hora) return { ...diz, nada: true, frase: `"${nome}" já estava ${on ? 'marcado' : 'sem marcar'}` };
    check(i.id, d, on, a.copos ? { copos: on ? [...Regras.coposDoDia(estado, i, d), ...Array(a.copos).fill(as)].slice(0, a.copos) : [] } : {});
    // Corrigir a hora do que já está feito junto com um passo vale para a linha inteira.
    const li = on && x.hora && Regras.linhasDoDia(estado, d, hoje, agora).find((y) => y.passo && y.ok && y.itens.some((z) => z.id === i.id));
    if (li) { for (const z of li.itens) if (z.id !== i.id) check(z.id, d, true); if (passoFeito(li.passo)) { const y = diario(d); poe({ ...y, passos: { ...y.passos, [li.passo.id]: as } }); } }
    return { frase: on ? `"${nome}" feito${quandoFoi}` : `"${nome}" desmarcado` };
  }
  if (x.acao === 'paginas') {
    const n = x.n + (x.mais ? pega(Regras.idFeito(i.id, data))?.paginas || 0 : 0), min = Regras.minimoDe(i);
    check(i.id, data, n >= min, { paginas: n, as, ini });
    return { frase: `${n} ${n === 1 ? 'página' : 'páginas'}${quandoFoi}${n >= Regras.paginasDe(i) ? '. Ideal batido' : n < min ? `. Faltam ${min - n} para o mínimo` : ''}` };
  }
  if (/[cC]opo/.test(x.acao)) {
    const antes = pega(Regras.idFeito(i.id, data))?.copos || [], l = x.acao === 'copos' ? [...antes, ...Array(x.n).fill(as)].slice(0, Math.max(a.copos, antes.length)) : antes.slice(0, Math.max(0, antes.length - x.n)), pronto = l.length >= a.copos;
    check(i.id, data, pronto, { copos: l, de: a.copos, as: pronto ? l.at(-1) : '', ini: '' });
    return { frase: pronto ? 'Meta de água batida' : `Água: ${l.length} de ${a.copos} garrafas` };
  }
  if (x.acao === 'apagar') { poe({ ...i, apagado: true }); return { frase: `"${nome}" apagado` }; }
  if (x.acao === 'pausar') { const de = Regras.feito(estado, i, hoje) ? Regras.somar(hoje, 1) : hoje, ate = x.ate < de ? de : x.ate; poe({ ...i, pausas: [...(i.pausas || []), { de, ate }] }); return { frase: `"${nome}" pausada até ${dataCurta(ate)}` }; }
  if (x.acao === 'retomar') { const ontem = Regras.somar(hoje, -1); poe({ ...i, pausas: (i.pausas || []).map((p) => (p.ate >= hoje ? { ...p, ate: ontem } : p)).filter((p) => p.de <= p.ate) }); return { frase: `"${nome}" de volta` }; }
  // mudar
  const novo = { ...i }, h = x.hora, unica = i.repete.tipo === 'nunca';
  if (x.periodo !== undefined) { novo.periodo = x.periodo; if (i.hora && Regras.periodoDaHora(i.hora) !== x.periodo) Object.assign(novo, { hora: '', horaEm: hoje }); if (i.horaTrab && Regras.periodoDaHora(i.horaTrab) !== x.periodo) Object.assign(novo, { horaTrab: '', horaTrabEm: hoje }); poe(novo); return { frase: `"${nome}" passou para ${PERIODOS[x.periodo][2]}` }; }
  if (unica) {
    const d = x.data || i.data || (h > agora ? hoje : Regras.somar(hoje, 1));
    if (i.data && i.data <= hoje && d > i.data) { novo.adiada = (i.adiada || 0) + 1; novo.primeira = i.primeira || i.data; }
    Object.assign(novo, { data: d, hora: h || i.hora }, h && !i.hora ? { lembrete: true } : {}); completarLembrete(novo); poe(novo);
    return { frase: `"${nome}" ficou para ${quando(novo.data)}${novo.hora ? `, às ${novo.hora}` : ''}` };
  }
  const rot = i.categoria === 'rotina', vale = rot ? x.vale : 'todo', trabHoje = Regras.trabalha(estado, hoje);
  if (vale !== 'hoje') {
    if (!i.hora && !i.horaTrab) novo.lembrete = true;
    if (vale === 'trab') Object.assign(novo, { horaTrab: h, horaTrabEm: hoje });
    else { Object.assign(novo, { hora: h, horaEm: hoje }); if (vale === 'todo' && i.horaTrab) Object.assign(novo, { horaTrab: h, horaTrabEm: hoje }); else if (vale === 'folga' && !i.horaTrab && i.hora) Object.assign(novo, { horaTrab: i.hora, horaTrabEm: i.horaEm || '' }); }
    if (novo.periodo !== undefined && vale === 'todo') novo.periodo = Regras.periodoDaHora(h);
    poe(novo);
  }
  if (vale === 'hoje' || (rot && (vale === 'todo' || (vale === 'trab') === trabHoje))) { const d = diario(hoje); poe({ ...d, horas: { ...d.horas, [i.id]: h } }); }
  return { frase: `"${nome}" às ${h}${vale === 'hoje' ? ', só hoje' : vale === 'trab' ? ' nos dias de trabalho' : vale === 'folga' ? ' nas folgas' : ''}` };
}
/** Faz os comandos e cria o que for novo em uma gravação só: um Desfazer volta tudo. */
function executar(cmds, novos, marcas = [], guarda = (v) => v, ajustar = null) {
  const m = new Map(), alvos = alvosDaVoz(), l = cmds.map((x) => montarComando(x, m, alvos)), regs = [...m.values(), ...novos, ...marcas];
  /** "todo dia", ou, para o exercício, "seg, qua e sex, às 05:40; opcional nos outros dias". */
  const comoRepete = (i) => { const d = Regras.emParte(i) && [1, 2, 3, 4, 5, 6, 7].map((k) => Regras.somar(hoje, k)).find((x) => Regras.trabalha(estado, x) && !Regras.opcionalEm(estado, i, x)), h = d && Regras.horaPrevista(estado, i, d); return i.opcional === 'dias' ? `${diasDe(i.obriga)}${h ? `, às ${h}` : ''}; opcional nos outros dias${diasBonus(i)}` : i.opcional === 'folga' ? `${h ? `${h} nos dias de trabalho, ` : ''}opcional nas folgas` : repeticao(i).toLowerCase(); };
  const fez = (i) => { const r = marcas.find((x) => x.item === i.id), q = r && (r.ini ? `, das ${r.ini} às ${r.as}` : r.as ? `, às ${r.as}` : ''); return r ? (i.categoria === 'rotina' ? `"${i.nome}" entrou na rotina (${comoRepete(i)}) e já está feito${q}` : `Tarefa "${i.nome}" criada e feita${q}`) : `"${i.nome || i.texto}" criado${i.feita ? ' e feito' : ''}`; };
  if (novos.length) l.push(...(novos.length === 1 ? [{ frase: fez(novos[0]) }] : [{ frase: `${novos.length} itens criados${marcas.length === novos.length ? ' e marcados' : ''}` }]));
  const frase = l.length > 3 ? `${l.filter((x) => !x.nada).length} coisas prontas.` : l.map((x) => x.frase + '.').join(' ');
  if (!regs.length) return avisar(frase);
  comXp(() => guarda(gravar(...regs)), (xp, volta) => avisar(`${frase} ${xp}`.trim(), volta, 'Desfazer', ajustar));
}
/** A resposta de uma pergunta: { titulo, grupos: [[nome, linhas]], vazio }. */
function responder({ sobre, data, periodo: per, id }) {
  const feito = (i, d) => Regras.feito(estado, i, d), nome = (i) => i.nome + (i.hora ? `, ${i.hora}` : ''), abertos = lembretesAbertos();
  if (sobre === 'compras') return { titulo: 'Para comprar', grupos: [['', abertos.filter((i) => /^comprar\b/i.test(i.nome)).map((i) => i.nome.replace(/^comprar\s+/i, '').replace(/^./, (c) => c.toUpperCase()))]].filter(([, l]) => l.length), vazio: 'Nada na lista de compras.' };
  if (sobre === 'lembretes') return { titulo: 'Lembretes', grupos: [['', abertos.map((i) => i.nome + (i.data ? `, ${quando(i.data)} às ${i.hora}` : ''))]].filter(([, l]) => l.length), vazio: 'Nenhum lembrete guardado.' };
  if (sobre === 'hora') { const i = id && estado.porId.get(id), d = i && Regras.ocorre(i, hoje) && !feito(i, hoje) ? hoje : i && Regras.proximaOcorrencia(i, Regras.somar(hoje, 1)), h = i && d && (Regras.horaDe(estado, i, d) || Regras.horaPrevista(estado, i, d)); return { titulo: i ? i.nome : 'Não achei', grupos: i ? [['', [h ? `${quando(d).replace(/^./, (c) => c.toUpperCase())}, às ${h}` : 'Sem horário marcado']]] : [], vazio: 'Não achei essa rotina. Tente com o nome que está no app.' }; }
  if (sobre === 'agua') { const i = estado.itens.find((x) => Regras.coposDe(x)), n = i && Regras.coposDoDia(estado, i, data).length, t = i && Regras.coposDe(i); return { titulo: 'Água', grupos: i ? [['', [`${n} de ${t} garrafas`, n >= t ? 'Meta batida' : `Faltam ${t - n}`]]] : [], vazio: 'A água ainda não está na sua rotina.' }; }
  if (sobre === 'paginas') { const i = estado.itens.find((x) => Regras.paginasDe(x)), n = i && Regras.paginasDoDia(estado, i, data); return { titulo: 'Leitura', grupos: i ? [['', [`${n} ${n === 1 ? 'página' : 'páginas'} ${quando(data)}`, n >= Regras.minimoDe(i) ? 'Mínimo batido' : `Faltam ${Regras.minimoDe(i) - n} para o mínimo`]]] : [], vazio: 'A leitura ainda não está na sua rotina.' }; }
  const l = Regras.doDia(estado, data).filter((i) => !feito(i, data) && !Regras.naoConta(estado, i, data)).sort(porHora), onde = (i) => (data === hoje ? Regras.noPeriodo(estado, i, data, hoje, horaAgora()) : { em: i.hora ? Regras.periodoDaHora(i.hora) : i.periodo ?? Regras.periodoPeloNome(i.nome) ?? 0 });
  const rotinas = l.filter((i) => i.categoria === 'rotina').map((i) => [i, onde(i)]).filter(([, o]) => !o.perdida), listas = [Regras.manhaDoDia(estado, data), null, Regras.noiteDoDia(estado, data)];
  // Da lista da manhã ou da noite entra o que nenhuma rotina já disse. A manhã que passou não volta.
  const passos = (p) => (data === hoje && p === 0 && horaAgora() >= '12:00' ? [] : (listas[p]?.passos || []).filter((s) => !s.marca && !s.ligado && !rotinas.some(([i, o]) => o.em === p && Regras.citaRotina(s.nome, i.nome))).map((s) => s.nome));
  const grupos = [0, 1, 2].filter((p) => per === undefined || p === per).map((p) => [PERIODOS[p][0], [...rotinas.filter(([, o]) => o.em === p).map(([i]) => nome(i)), ...passos(p)]]);
  if (per === undefined) {
    if (data === hoje) grupos.unshift(['Atrasadas', estado.itens.filter((i) => Regras.atrasada(estado, i, hoje) && !l.some((y) => y.id === i.id)).map((i) => i.nome)]);
    grupos.push(['Compromissos', Regras.compromissos(estado, data).filter((c) => !c.h || data !== hoje || c.h > horaAgora()).map((c) => c.t + (c.h ? `, ${c.h}` : ''))], ['Tarefas', l.filter((i) => i.categoria === 'tarefa').map(nome)], ['Metas', Regras.metasDoDia(estado, data).filter((m) => !m.feita).map((m) => m.texto)]);
  }
  return { titulo: data === hoje ? 'Falta hoje' : quando(data), grupos: grupos.filter(([, x]) => x.length), vazio: data === hoje ? 'Nada pendente. O resto do dia é seu.' : 'Nada marcado para esse dia.' };
}
/** "Das 11:00 às 11:15", quando a pessoa disse o começo e a hora do check não mudou depois. */
const faixaDoPasso = (p, d) => { const x = estado.diario.get(d)?.inicios?.[p.id]; return x && x.ate === p.marca ? `Das ${x.de} às ${x.ate}` : ''; };
/** Para de ouvir. `descarta` = fechou ou já vai usar o texto: não interpreta de novo. */
function pararEscuta(descarta) { if (!escuta) return; if (descarta) { const r = escuta.r; escuta.fim(); try { r.abort(); } catch {} } else try { escuta.r.stop(); } catch { escuta.fim(); } }
function ouvir() {
  if (escuta) return pararEscuta();
  lerFolha(); const f = rascunho, Reconhece = window.SpeechRecognition || window.webkitSpeechRecognition;
  const diario = f.tipo === 'registro';
  const dizer = (t) => { if (!diario) f.aviso = t; if (folha.open && rascunho === f && !f.itens) { $('#fala-aviso').textContent = t; } };
  if (!Reconhece) return dizer(SEM_VOZ);
  const r = new Reconhece(), antes = f.texto.trim(); let relogio = 0, ouviu = '', motivo = '';
  const botao = (t) => { const b = folha.querySelector('[data-a=ouvir]'); if (b) { b.setAttribute('aria-pressed', !!escuta); b.querySelector('span').textContent = t; } };
  const espera = (ms, t) => { clearTimeout(relogio); relogio = setTimeout(() => { motivo = t; pararEscuta(); setTimeout(() => { if (escuta?.r === r) { escuta.fim(); dizer(t || SEM_VOZ); } }, 1500); }, ms); };
  escuta = { r, fim() { clearTimeout(relogio); escuta = null; botao('Falar'); } };
  Object.assign(r, { lang: 'pt-BR', interimResults: true, continuous: true });
  r.onstart = () => { botao('Ouvindo. Toque para parar'); dizer('Pode falar. Eu paro sozinho quando você terminar.'); espera(9000, 'Não ouvi nada. Tente de novo ou use o microfone do teclado.'); };
  r.onresult = (e) => {
    if (escuta?.r !== r) return;
    const t = [...e.results].map((x) => x[0].transcript.trim()).join(' ').trim(); if (!t) return;
    ouviu = t; f.texto = (antes ? antes + (/[.!?]$/.test(antes) ? ' ' : '. ') : '') + t; const c = $('#fala'); c.value = f.texto; c.scrollTop = c.scrollHeight;
    espera(diario ? 7000 : 3000, ''); // contar o dia tem pausas maiores que fazer um pedido
  };
  r.onerror = (e) => { if (escuta?.r === r) motivo = e.error === 'no-speech' ? 'Não ouvi nada. Tente de novo.' : e.error === 'aborted' ? motivo : SEM_VOZ; };
  r.onend = () => { if (escuta?.r !== r) return; escuta.fim(); if (ouviu) { if (folha.open && rascunho === f) diario ? entenderRegistro(ouviu, antes) : entenderFala(); } else dizer(motivo || SEM_VOZ); };
  botao('Abrindo o microfone'); espera(15000, SEM_VOZ);
  try { r.start(); } catch { escuta.fim(); dizer(SEM_VOZ); }
}

/** Guarda nos ajustes que esta sugestão já foi respondida. */
function dispensar(s) {
  const d = Object.fromEntries(Object.entries(estado.ajustes.dispensadas || {}).filter(([, x]) => x > Regras.somar(hoje, -14)));
  return { ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', dispensadas: { ...d, [s.id]: hoje } };
}
/** Faz a mudança e conta quanto XP ela rendeu. */
/** Um passo que cita uma rotina do dia marca a rotina também, para não pedir duas vezes. */
function iguaisNaRotina(ids, as = '') {
  const nomes = DE_PASSOS.flatMap((q) => (estado.ajustes[q]?.passos || []).filter((p) => ids.includes(p.id)).map((p) => [p.nome, q.startsWith('manha') ? 0 : 2]));
  return Regras.doDia(estado, dia).filter((i) => i.categoria === 'rotina' && !Regras.coposDe(i) && !Regras.paginasDe(i) && nomes.some(([n, p]) => Regras.citaRotina(n, i.nome) && (i.periodo ?? p) === p) && !Regras.feito(estado, i, dia))
    .map((i) => ({ id: Regras.idFeito(i.id, dia), tipo: 'feito', item: i.id, data: dia, feito: true, em: hoje, as: eHora(as) ? as : '' }));
}
const desenhoFeito = (feito) => ({ id: Regras.idFeito(Regras.DESENHO, dia), tipo: 'feito', item: Regras.DESENHO, data: dia, feito, em: hoje, as: dia === hoje ? horaAgora() : '' });
function moverPasso(k, para) {
  lerFolha(); const l = rascunho.passos; [l[k], l[k + para]] = [l[k + para], l[k]]; desenharFolha();
  folha.querySelector(`[data-a=${para < 0 ? 'subirPasso' : 'descerPasso'}][data-id="${k + para}"]:not(:disabled)`)?.focus();
}
function comXp(mudar, contar) {
  const a = Regras.jogo(estado, hoje), volta = mudar(), b = Regras.jogo(estado, hoje), ganho = b.xp - a.xp;
  contar(b.nivel > a.nivel ? `+${ganho} XP. Você chegou ao nível ${b.nivel}: ${b.titulo}!` : ganho > 0 ? `+${ganho} XP` : '', volta);
}
function mudarCopos(id, data, mais) {
  const i = dados.registros[id], total = Regras.coposDe(i), antes = Regras.coposDoDia(estado, i, data), l = mais > 0 ? [...antes, data === hoje ? horaAgora() : ''] : antes.slice(0, -1), pronto = l.length >= total;
  comXp(() => gravar({ id: Regras.idFeito(id, data), tipo: 'feito', item: id, data, feito: pronto, em: hoje, as: pronto ? l.at(-1) : '', copos: l, de: total }), (xp, volta) => {
    const prox = !pronto && data === hoje && proximaAgua(i);
    avisar(pronto ? `Meta de água batida! ${xp}` : `${litros(l.length)} de ${litros(total)}.${xp ? ` ${xp}.` : ''}${prox ? ` Próxima às ${prox}.` : ''}`, mais > 0 ? volta : null);
  });
}
/** O que passa a ter hora por causa deste check. */
function seguintes(id) {
  const l = Regras.doDia(estado, hoje).filter((i) => Regras.origemDe(estado, i, hoje)?.id === id && !Regras.feito(estado, i, hoje) && i.hora > horaAgora());
  return l.length ? ` ${l.map((i) => `${i.nome} às ${i.hora}`).join(', ')}.` : '';
}
/** O próximo dia do mesmo tipo, trabalho ou folga, em que a rotina acontece. */
const proximoIgual = (i) => i.categoria === 'rotina' && [1, 2, 3, 4, 5, 6, 7].map((k) => Regras.somar(hoje, k)).find((d) => Regras.ocorre(i, d) && Regras.trabalha(estado, d) === Regras.trabalha(estado, hoje));
const mudouPara = (nova, antes, ideal) => (ideal && nova === ideal ? ` Você chegou ao horário ideal, ${ideal}!` : ideal && antes > nova && nova > ideal ? ` Próxima vez às ${nova}, mais perto do ideal.` : ` Pelos seus checks, agora é às ${nova}.`);
const abrirMenor = (i) => abrirFolha({ id: 'n:' + i.id, tipo: 'menor', item: i.id, nome: i.nome, texto: i.menor?.texto || '', volta: !!i.menor });
const ACOES = {
  ajustarHora(id) {
    $('#aviso').classList.remove('on');
    const i = dados.registros[id], feito = Regras.feito(estado, i, dia), d = new Date(), agora = `${dois(d.getHours())}:${dois(Math.floor(d.getMinutes() / 5) * 5)}`;
    abrirFolha({ id: 'h:' + id, tipo: 'hora', item: id, data: dia, nome: i.nome, feito, segue: !i.fixa, h: (feito && Regras.marcadaAs(estado, i, dia)) || Regras.horaDe(estado, i, dia) || Regras.horaPrevista(estado, i, dia) || agora });
  },
  horaDentes(per) { const m = doDiario(dia).passos['dentes:' + per]; abrirFolha({ id: 'h:dentes:' + per, tipo: 'hora', passo: 'dentes:' + per, data: dia, nome: 'Escovar os dentes', feito: true, h: eHora(m) ? m : per === 'manha' ? '07:00' : '22:00' }); },
  ajustarPasso(id, b) {
    $('#aviso').classList.remove('on');
    const lista = b.dataset.lista, p = (lista.startsWith('manha') ? Regras.manhaDoDia : Regras.noiteDoDia)(estado, dia).passos.find((x) => x.id === id);
    if (passoFeito(p)) return abrirFolha({ id: 'h:' + id, tipo: 'hora', passo: id, desenho: p.ligado === 'desenho', data: dia, nome: p.nome, feito: true, itens: Regras.linhasDoDia(estado, dia, hoje, horaAgora()).find((x) => x.passo?.id === id)?.itens.map((i) => i.id), h: eHora(p.marca) ? p.marca : p.em });
    abrirFolha({ id: 'p:' + id, tipo: 'minutos', lista, passo: id, nome: p.nome, min: estado.ajustes[lista].passos.find((x) => x.id === id).min });
  },
  somar(n) {
    lerFolha(); const f = rascunho;
    if (f.tipo === 'paginas') { f.n = Math.min(999, Math.max(0, f.n + +n)); folha.querySelector('[name=pag]').value = f.n; return; }
    if (f.tipo === 'minutos') { f.min = Math.min(180, Math.max(1, f.min + +n)); folha.querySelector('[name=min]').value = f.min; $('#m-conta').innerHTML = contaDaLista(listaComMinutos(f)); return; }
    const m = (minutosDe(f.h) + +n + 1440) % 1440; f.h = `${dois(Math.floor(m / 60))}:${dois(m % 60)}`; folha.querySelector('[name=h]').value = f.h;
  },
  usarMinutos(n) { lerFolha(); rascunho.min = +n; desenharFolha(); },
  opcoesPassos() { lerFolha(); maisPassos = !maisPassos; desenharFolha(); folha.querySelector('[data-a=opcoesPassos]').focus({ preventScroll: true }); },
  dentes(per) {
    const d = doDiario(dia), k = 'dentes:' + per, tinha = !!d.passos?.[k];
    comXp(() => gravar({ ...d, passos: { ...d.passos, [k]: tinha ? '' : dia === hoje ? horaAgora() : 'ok' } }), (xp) => { if (!tinha && xp) avisar(xp); });
  },
  aba(id) { aba = id; semanaRel = 0; if (id === 'hoje') { dia = hoje; periodo = null; } desenhar(); scrollTo(0, 0); if (id !== 'ajustes') sincronizar(); },
  dia(id) { dia = id; periodo = null; desenhar(); },
  periodo(id) { periodo = +id; desenhar(); },
  feito(id, b) {
    const data = b.dataset.dia, k = Regras.idFeito(id, data), i = dados.registros[id];
    const on = !estado.feitos.has(k), prox = proximoIgual(i), antes = prox && Regras.horaPlano(estado, i, prox)[0];
    comXp(() => gravar({ id: k, tipo: 'feito', item: id, data, feito: on, em: hoje, as: data === hoje ? horaAgora() : '' }), (xp, volta) => {
      // Some da lista ao concluir (atrasada ou aba Tarefas): oferece desfazer.
      const some = id !== Regras.DESENHO;
      const nova = on && prox && Regras.horaPlano(estado, i, prox)[0], mudou = (nova && nova !== antes ? mudouPara(nova, antes, Regras.horaBase(estado, i, prox)) : '') + (on && data === hoje ? seguintes(id) : '') + (on ? estado.itens.filter((x) => x.espera === id && x.repete.tipo !== 'nunca').map((x) => ` "${x.nome}" começa agora.`).join('') : '');
      if (on && (xp || some)) avisar((some ? `"${i.nome}" concluída. ` : '') + xp + (xp && mudou && !xp.endsWith('!') ? '.' : '') + mudou, some ? volta : null, 'Desfazer', data === dia && !Regras.coposDe(i) && !Regras.paginasDe(i) ? ['ajustarHora', id, 'Fiz em outra hora'] : null);
    });
  },
  anotar(id, b) {
    const i = dados.registros[id], data = b.dataset.dia;
    if (data > hoje) return avisar('Esse dia ainda não chegou.');
    abrirFolha({ id: 'g:' + id, tipo: 'paginas', item: id, data, nome: i.nome, n: Regras.paginasDoDia(estado, i, data) || Regras.minimoDe(i) });
  },
  copo(id, b) { mudarCopos(id, b.dataset.dia, 1); },
  menosCopo(id, b) { mudarCopos(id, b.dataset.dia, -1); },
  meta(id) { const m = dados.registros[id]; comXp(() => gravar({ ...m, feita: !m.feita }), (xp) => !m.feita && xp && avisar(xp)); },
  trazer(id) {
    const m = dados.registros[id];
    gravar({ ...m, levada: true }, { id: novoId('m'), tipo: 'meta', data: hoje, texto: m.texto, feita: false, criada: Date.now() });
  },
  novo(id) { abrirNovo(id); },
  ouvir() { ouvir(); },
  ajustarPedido() { $('#aviso').classList.remove('on'); const p = ultimoPedido; if (p) abrirFolha({ id: 'falar', tipo: 'falar', texto: p.texto, itens: p.itens, troca: p.metas }); },
  falarDeNovo() { rascunho.itens = null; delete rascunho.resposta; desenharFolha(); $('#fala').focus(); },
  tirarFalado(k) { lerFolha(); rascunho.itens.splice(+k, 1); if (!rascunho.itens.length) rascunho.itens = null; desenharFolha(); },
  quando(id) {
    lerFolha(); const f = rascunho;
    if (id === '') { delete f.periodo; f.hora = ''; } else { f.periodo = +id; if (f.hora && Regras.periodoDaHora(f.hora) !== f.periodo) f.hora = ''; }
    desenharFolha();
  },
  descartar() { guardarRascunho('novo'); folha.close(); avisar('Rascunho descartado.'); },
  registrar(id, b) { const d = b?.dataset.dia || dia, [x, m] = id ? [d, id] : periodoSugerido('registro', d); abrirTexto('registro', x, m, b?.dataset.chave); },
  periodoDoTexto(m) { trocarQuando(rascunho.data, m); folha.querySelector(`[data-a=periodoDoTexto][data-id="${m}"]`)?.focus({ preventScroll: true }); },
  cinco(id) {
    if (Regras.metasDoDia(estado, hoje).length >= 3) return avisar('Você já tem 3 metas hoje. Troque uma por esta, se fizer sentido.');
    avisar('Entrou nas metas de hoje.', gravar({ id: novoId('m'), tipo: 'meta', data: hoje, texto: ('5 minutos de: ' + dados.registros[id].nome).slice(0, 120), area: dados.registros[id].area || 'vida', feita: false, criada: Date.now() }));
  },
  trabalho() {
    const t = estado.ajustes.trabalho || { dias: [1, 2, 3, 4, 5], entra: '09:00', sai: '18:00', rotas: [] };
    abrirFolha(guardados.trabalho || { id: 'trabalho', tipo: 'trabalho', dias: t.dias, entra: t.entra, sai: t.sai, casaDe: t.casaDe || '', casaAte: t.casaAte || '', cidade: t.lugar?.cidade || '', rotas: t.rotas.length ? t.rotas : [{ id: novoId('r'), nome: '', min: 0, pe: 0, preferida: true }] }, !!guardados.trabalho);
  },
  manhaTrab() {
    const m = estado.ajustes.manhaTrab, novo = (nome, min) => ({ id: novoId('p'), nome, min, ligado: true, sePrecisar: false });
    abrirFolha(guardados.manhaTrab || { id: 'manhaTrab', tipo: 'manhaTrab', acorda: m?.acorda || '06:00', tolera: m?.tolera || 0, passos: m?.passos || [novo('Levantar', 10), novo('Tomar banho e me vestir', 25), novo('Tomar café da manhã', 15), novo('Escovar os dentes', 5), novo('Pegar as coisas e sair', 5)] }, !!guardados.manhaTrab);
  },
  noiteTrab() {
    const n = estado.ajustes.noiteTrab, novo = (nome, min) => ({ id: novoId('p'), nome, min, ligado: true, sePrecisar: false });
    abrirFolha(guardados.noiteTrab || { id: 'noiteTrab', tipo: 'noiteTrab', dorme: n?.dorme || '22:30', estica: n?.estica || '', passos: n?.passos || [novo('Tomar banho', 20), novo('Jantar', 30), novo('Desenhar', 20), novo('Registro da noite', 5), novo('Escovar os dentes', 5)] }, !!guardados.noiteTrab);
  },
  manhaSab() {
    const m = estado.ajustes.manhaSab, novo = (nome, min) => ({ id: novoId('p'), nome, min, ligado: true, sePrecisar: false });
    abrirFolha(guardados.manhaSab || { id: 'manhaSab', tipo: 'manhaSab', acorda: m?.acorda || '08:00', antes: m?.antes ?? 60, passos: m?.passos || [novo('Levantar', 5), novo('Arrumar a cama', 5), novo('Tomar banho', 20), novo('Tomar café da manhã', 30), novo('Escovar os dentes', 5), novo('Desenhar', 60)] }, !!guardados.manhaSab);
  },
  noiteDom() {
    // Começa igual à noite de trabalho, que a pessoa já conhece.
    const n = estado.ajustes.noiteDom, t = estado.ajustes.noiteTrab, novo = (nome, min) => ({ id: novoId('p'), nome, min, ligado: true, sePrecisar: false });
    const copia = (t?.passos || [novo('Tomar banho', 20), novo('Jantar', 30), novo('Desenhar', 20), novo('Registro da noite', 5), novo('Escovar os dentes', 5)]).map((p) => ({ ...p, id: novoId('p'), era: p.id }));
    abrirFolha(guardados.noiteDom || { id: 'noiteDom', tipo: 'noiteDom', comeca: n?.comeca || '20:00', dorme: n?.dorme || t?.dorme || '22:30', estica: n ? n.estica || '' : copia.find((p) => t?.estica && p.era === t.estica)?.id || '', passos: n?.passos || copia.map(({ era, ...p }) => p) }, !!guardados.noiteDom);
  },
  compromisso(t) {
    const x = Regras.compromissos(estado, dia).find((c) => c.t === t), i = Regras.interpretar(estado, x), k = 'c:' + Regras.chaveDe(t) + ':' + dia, dito = estado.ajustes.compromissos?.[Regras.chaveDe(t)];
    const min = x.h && x.f ? (minutosDe(x.f) - minutosDe(x.h) + 1440) % 1440 : 0;
    abrirFolha(guardados[k] || { id: k, tipo: 'compromisso', nome: t, data: dia, h: x.h, min, onde: i.onde, antes: i.antes, por: i.por, fixo: !!dito?.fixo, eraFixo: !!dito?.fixo }, !!guardados[k]);
  },
  semCompromisso() {
    const { id, nome, data } = rascunho, k = Regras.chaveDe(nome), c = estado.ajustes.compromissos[k];
    guardarRascunho(id); folha.close();
    avisar(`Sem "${nome}" em ${dataCurta(data)}.`, gravar({ ...estado.ajustes, compromissos: { ...estado.ajustes.compromissos, [k]: { ...c, fixo: { ...c.fixo, sem: [...(c.fixo.sem || []).filter((d) => d >= hoje), data] } } } }));
  },
  maisPasso() { lerFolha(); rascunho.passos.push({ id: novoId('p'), nome: '', min: 10, ligado: true, sePrecisar: false }); desenharFolha(); folha.querySelector(`[name=p-nome-${rascunho.passos.length - 1}]`).focus(); },
  tirarPasso(k) { lerFolha(); rascunho.passos.splice(+k, 1); desenharFolha(); },
  subirPasso(k) { moverPasso(+k, -1); },
  descerPasso(k) { moverPasso(+k, 1); },
  usarReal(k) { lerFolha(); const p = rascunho.passos[k]; p.min = Regras.temposReais(estado, hoje, rascunho.tipo)[p.id].min; desenharFolha(); },
  passo(id) {
    const d = doDiario(dia), m = Regras.manhaDoDia(estado, dia), p = m.passos.find((x) => x.id === id), agora = horaAgora(), tinha = p.marca && p.marca !== '-';
    // A hora só serve de medida enquanto a pessoa está em casa se arrumando; marcado depois, vale só como feito.
    const hora = dia === hoje && !d.saiu && agora < m.entra ? agora : 'ok';
    comXp(() => (p.ligado ? gravar(desenhoFeito(!tinha)) : gravar({ ...d, passos: { ...d.passos, [id]: tinha ? '' : hora } }, ...(tinha ? [] : iguaisNaRotina([id], hora)))), (xp) => { if (!tinha && xp) avisar(xp); });
  },
  /** O check de um passo na lista do dia. Marca e desmarca junto a rotina que é a mesma coisa. */
  linha(id) {
    const x = Regras.linhasDoDia(estado, dia, hoje, horaAgora()).find((y) => y.passo?.id === id); if (!x) return;
    const d = doDiario(dia), agora = horaAgora(), manha = x.qual.startsWith('manha'), m = manha ? Regras.manhaDoDia(estado, dia) : Regras.noiteDoDia(estado, dia), on = !x.ok, i = x.itens[0];
    // A hora só mede o ritmo enquanto a manhã ou a noite acontece; marcado depois, vale só como feito.
    const hora = dia === hoje && (manha ? !d.saiu && agora < m.entra : agora >= m.sai) ? agora : 'ok', as = eHora(hora) || x.de !== null ? agora : '';
    comXp(() => gravar({ ...d, passos: { ...d.passos, [id]: on ? hora : '' } }, ...x.itens.filter((y) => Regras.feito(estado, y, dia) !== on).map((y) => ({ id: Regras.idFeito(y.id, dia), tipo: 'feito', item: y.id, data: dia, feito: on, em: hoje, as: on ? as : '' }))),
      (xp, volta) => on && avisar(`"${i && x.itens.length === 1 ? i.nome : x.passo.nome}" concluída. ${xp}`.trim(), volta, 'Desfazer', dia === hoje ? (eHora(hora) ? ['ajustarPasso', id, 'Fiz em outra hora', x.qual] : i ? ['ajustarHora', i.id, 'Fiz em outra hora'] : null) : null));
  },
  chegar() {
    const d = doDiario(dia), chegou = d.chegou ? '' : horaAgora();
    // Quem chegou está em casa: responde a pergunta da noite. Desmarcar devolve a pergunta, se ela ainda não foi respondida.
    gravar({ ...d, chegou, emCasa: chegou ? 'sim' : d.momentos?.noite ? d.emCasa || '' : '' });
    if (chegou) { const n = Regras.noiteDoDia(estado, dia, chegou); avisar(n?.passos[0] ? `Chegada marcada. Comece por: ${n.passos[0].nome}.` : 'Chegada marcada.'); }
  },
  passoNoite(id) {
    const n = Regras.noiteDoDia(estado, dia), p = n.passos.find((x) => x.id === id), d = doDiario(dia), tinha = p.marca && p.marca !== '-', agora = horaAgora();
    if (p.ligado === 'registro') return ACOES.registrar('noite');
    const hora = dia === hoje && agora >= n.sai ? agora : 'ok';
    comXp(() => (p.ligado === 'desenho' ? gravar(desenhoFeito(!tinha)) : gravar({ ...d, passos: { ...d.passos, [id]: tinha ? '' : hora } }, ...(tinha ? [] : iguaisNaRotina([id], hora)))), (xp) => { if (!tinha && xp) avisar(xp); });
  },
  noitePronta() {
    const d = doDiario(dia), falta = Regras.noiteDoDia(estado, dia).passos.filter((p) => !p.marca), comuns = falta.filter((p) => !p.ligado).map((p) => p.id);
    comXp(() => gravar({ ...d, passos: { ...d.passos, ...Object.fromEntries(comuns.map((id) => [id, 'ok'])) } }, ...(falta.some((p) => p.ligado === 'desenho') ? [desenhoFeito(true)] : []), ...iguaisNaRotina(comuns)),
      (xp, volta) => avisar((falta.some((p) => p.ligado === 'registro') ? 'Falta só o registro. ' : 'Noite pronta. ') + xp, volta));
  },
  pularPasso(id) { const d = doDiario(dia); gravar({ ...d, passos: { ...d.passos, [id]: d.passos?.[id] === '-' ? '' : '-' } }); },
  manhaPronta() {
    const d = doDiario(dia), abertos = Regras.manhaDoDia(estado, dia).passos.filter((p) => !p.marca), falta = abertos.filter((p) => !p.ligado).map((p) => p.id);
    comXp(() => gravar({ ...d, passos: { ...d.passos, ...Object.fromEntries(falta.map((id) => [id, 'ok'])) } }, ...(falta.length < abertos.length ? [desenhoFeito(true)] : []), ...iguaisNaRotina(falta)), (xp, volta) => avisar('Manhã pronta. ' + xp, volta));
  },
  caminho() { lerFolha(); rascunho.rotas.push({ id: novoId('r'), nome: '', min: 0, pe: 0, preferida: false }); desenharFolha(); folha.querySelector(`[name=nome-${rascunho.rotas.length - 1}]`).focus(); },
  lerAgenda() { atualizarAgenda(true); },
  tirarAgenda(k) {
    const links = linksDaAgenda().filter((_, n) => n !== +k);
    avisar('Calendário removido. Se quiser, desligue o Calendário Público no iPhone.', gravar({ ...estado.ajustes, agenda: links.length ? { links } : null }));
  },
  manter(id) {
    const s = Regras.sugestoes(estado, hoje).find((x) => x.tipo === 'encaixe' && x.item.id === id);
    if (s) avisar('Fica como está. Volto nisso em duas semanas.', gravar(dispensar(s)));
  },
  encaixar(id) {
    const s = Regras.sugestoes(estado, hoje).find((x) => x.tipo === 'encaixe' && x.item.id === id);
    if (s) avisar('Pronto. Nas folgas nada muda.', gravar({ ...dados.registros[id], ...s.mudanca }));
  },
  expediente() { const d = doDiario(dia); avisar('Dia ajustado.', gravar({ ...d, expediente: !Regras.trabalha(estado, dia) })); },
  sair() {
    const d = doDiario(dia), saiu = d.saiu ? '' : horaAgora(), x = Regras.expediente(estado, dia);
    gravar({ ...d, saiu, rota: d.rota || (saiu && x?.rota?.id) || '' });
    if (saiu) avisar('Saída marcada. Bom caminho.');
  },
  rota(id) { const d = doDiario(dia); gravar({ ...d, rota: d.rota === id ? '' : id }); },
  trava(id) { const d = doDiario(dia), t = d.travas || []; gravar({ ...d, travas: t.includes(id) ? t.filter((x) => x !== id) : [...t, id] }); },
  // O rascunho leva só os dois textos: o resto do dia vem sempre do que está salvo.
  pensamento(id, b) { const d = b?.dataset.dia || dia, [x, m] = id ? [d, id] : periodoSugerido('diario', d); abrirTexto('diario', x, m, b?.dataset.chave); },
  tema(t) { if ((estado.ajustes.tema || '') !== t) gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', tema: t }); },
  mes() { abrirFolha({ id: 'mes', tipo: 'mes', mes: dia.slice(0, 7) }); },
  mudarMes(n) { const [a, m] = rascunho.mes.split('-').map(Number); rascunho.mes = new Date(Date.UTC(a, m - 1 + +n, 1)).toISOString().slice(0, 7); rascunho.sel = null; desenharFolha(); folha.querySelector(`[data-a=mudarMes][data-id="${n}"]`)?.focus(); },
  verDia(id) { rascunho.sel = id; desenharFolha(); folha.querySelector(`.mes [data-id="${id}"]`)?.focus({ preventScroll: true }); folha.querySelector('.resumo-mes')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  irDia(id) { folha.close(); aba = 'hoje'; dia = id; periodo = null; desenhar(); scrollTo(0, 0); },
  exportarPdf() { abrirFolha({ id: 'pdf', tipo: 'pdf', nome: estado.ajustes.nome || '', pedeNome: !estado.ajustes.nome }); if (estado.ajustes.nome) montarPdf(); },
  nomePdf() { rascunho = { ...rascunho, pronto: false, pedeNome: true, nome: estado.ajustes.nome || '' }; desenharFolha(); },
  async enviarPdf() {
    const a = pdfPronto?.arquivo; if (!a) return;
    if (navigator.canShare?.({ files: [a] })) {
      try { await navigator.share({ files: [a] }); } catch (e) { if (e.name !== 'AbortError') avisar('Não abriu o Compartilhar. Toque de novo.'); }
      return;
    }
    const l = document.createElement('a'), u = URL.createObjectURL(a); l.href = u; l.download = a.name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  },
  maisDiario() { diasNoDiario += 30; desenhar(); },
  semana(id) { semanaRel = Math.max(0, semanaRel + +id); desenhar(); },
  aceitar(id) {
    const s = acharSugestao(id); if (!s) return desenhar();
    const i = dados.registros[s.item.id];
    if (s.tipo === 'menor') return abrirMenor(i);
    if (!s.mudanca) return abrirFolha(i); // a pessoa escreve a nova versão; a sugestão sai quando os números mudarem
    const volta = gravar({ ...i, ...s.mudanca }, dispensar(s));
    avisar('Rotina ajustada.', volta);
  },
  dispensar(id) { avisar('Volto nisso em duas semanas.', gravar(dispensar({ id }))); },
  diminuir(id) { const s = acharSugestao(id); if (s) abrirMenor(dados.registros[s.item.id]); },
  outraHora(id) { const s = acharSugestao(id); if (!s) return; dia = hoje; gravar(dispensar(s)); ACOES.ajustarHora(s.item.id); },
  pausar(id) {
    const s = acharSugestao(id); if (!s) return;
    const i = dados.registros[s.item.id], de = Regras.feito(estado, i, hoje) ? Regras.somar(hoje, 1) : hoje, ate = Regras.somar(de, 6);
    avisar(`Pausada até ${dataCurta(ate)}. Nesses dias não conta.`, gravar({ ...i, pausas: [...(i.pausas || []), { de, ate }] }, dispensar(s)));
  },
  retomar() {
    const i = dados.registros[rascunho.id], ontem = Regras.somar(hoje, -1);
    guardarRascunho(i.id); folha.close();
    avisar('De volta à rotina.', gravar({ ...i, pausas: i.pausas.map((p) => (p.ate >= hoje ? { ...p, ate: ontem } : p)).filter((p) => p.de <= p.ate) }));
  },
  horaDaFicha() { const { id } = rascunho; fecharFolha(); ACOES.ajustarHora(id); },
  menorDe(id) { abrirMenor(dados.registros[id]); },
  menorDaFolha() { const i = dados.registros[rascunho.id]; folha.close(); abrirMenor(i); },
  idealDeVolta() { const i = dados.registros[rascunho.item]; folha.close(); avisar('De volta ao ideal.', gravar({ ...i, menor: null })); },
  editar(id) { abrirFolha(guardados[id] || { data: '', inicio: hoje, antes: 0, ...dados.registros[id] }, !!guardados[id]); },
  'editar-meta'(id) { abrirFolha(guardados[id] || dados.registros[id], !!guardados[id]); },
  fechar() { fecharFolha(); },
  categoria(id) {
    lerFolha(); const f = rascunho; if (tipoDe(f) === id && !!f.avulso === (id === 'lembrete')) return;
    f.categoria = id === 'rotina' ? 'rotina' : 'tarefa'; f.repete.tipo = id === 'rotina' ? (f.repete.tipo === 'nunca' ? 'diaria' : f.repete.tipo) : 'nunca';
    delete f.avulso; delete f.periodo;
    if (id === 'rotina') f.periodo = f.hora ? Regras.periodoDaHora(f.hora) : periodoAberto();
    if (id === 'lembrete') { f.avulso = true; f.data = ''; } else if (!f.data) f.data = dia < hoje ? hoje : dia;
    desenharFolha();
  },
  ds(id) { lerFolha(); const r = rascunho.repete; r.dias = r.dias.includes(+id) ? r.dias.filter((x) => x !== +id) : [...r.dias, +id]; desenharFolha(); },
  diaBonus(id) { lerFolha(); const f = rascunho; f.bonus = f.bonus.includes(+id) ? f.bonus.filter((x) => x !== +id) : [...f.bonus, +id].sort(); desenharFolha(); },
  diaObriga(id) { lerFolha(); const f = rascunho; f.obriga = f.obriga.includes(+id) ? f.obriga.filter((x) => x !== +id) : [...f.obriga, +id].sort(); desenharFolha(); },
  apagar() {
    const volta = gravar({ ...dados.registros[rascunho.id], apagado: true }); guardarRascunho(rascunho.id); folha.close();
    avisar(rascunho.tipo === 'meta' ? 'Meta apagada.' : 'Apagado.', volta);
  },
  desfazer() { desfazer?.(); $('#aviso').classList.remove('on'); },
  ligar() { tentar(ligarNotificacoes); },
  desligar() { tentar(desligarNotificacoes); },
  testar() { tentar(async () => { await chamar('testar'); avisar('Teste enviado. Chega em alguns segundos.'); }); },
  conectar() { conectar(); },
};
// Com data, hora ou lista em uso, o primeiro toque fora só fecha o seletor, e não a folha.
let seletorEmUso = false;
document.addEventListener('pointerdown', () => { seletorEmUso = !!document.activeElement?.matches('#folha :is(input[type=date], input[type=time], select)'); }, true);
document.addEventListener('click', (e) => {
  if (e.target === folha) { if (seletorEmUso) document.activeElement?.blur(); else fecharFolha(); return; }
  if (e.target.closest('#falar')) { abrirFalar(); if (!rascunho.itens && !rascunho.resposta) ouvir(); return; }
  if (e.target.closest('#novo')) return abrirNovo(aba === 'tarefas' ? 'tarefa' : 'rotina');
  const b = e.target.closest('[data-a]');
  if (b) ACOES[b.dataset.a](b.dataset.id, b);
});
document.addEventListener('input', (e) => {
  if (folha.open && rascunho?.tipo === 'minutos') { if (+e.target.value) { lerFolha(); $('#m-conta').innerHTML = contaDaLista(listaComMinutos(rascunho)); } return; }
  if (folha.open && DE_PASSOS.includes(rascunho?.tipo)) {
    lerFolha(); $('#m-conta').innerHTML = contaDaFolha();
    const s = folha.querySelector('[name=estica]'); if (s && e.target !== s) s.innerHTML = opcoesEstica(rascunho);
    $('#m-sono').textContent = sonoDaFolha(rascunho); return;
  }
  if (e.target.id === 'busca') { busca = e.target.value; $('#achados').innerHTML = listaTarefas(); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name?.startsWith('v-tipo-')) return trocarTipo(+t.name.slice(7));
  if (t.name?.startsWith('p-liga-')) t.closest('.passo').classList.toggle('desligado', !t.checked);
  if (t.dataset.aviso) {
    const k = t.dataset.aviso, atual = estado.ajustes[k] || { ligado: false, hora: AVISOS[k]?.[2] };
    if (t.type === 'time' && !t.value && !t.dataset.campo) { t.value = atual.hora; return; } // o de trabalho vazio volta para o automático
    gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', [k]: t.type === 'time' ? { ...atual, [t.dataset.campo || 'hora']: t.value.slice(0, 5) } : { ...atual, ligado: t.checked } });
  } else if (t.name === 'onde') $('#f-antes-comp').hidden = t.value !== 'fora';
  else if (t.id === 'f-dia-texto') { trocarQuando(t.value, rascunho.momento); $('#f-dia-texto').focus({ preventScroll: true }); }
  else if (t.id === 'f-tipo' || t.id === 'f-opcional') { lerFolha(); desenharFolha(); }
  if (t.id === 'f-hora' && t.value && $('#f-onde')) {
    // Só troca a marca: refazer a folha fecharia o seletor de hora do aparelho.
    const p = Regras.periodoDaHora(t.value); for (const b of folha.querySelectorAll('[data-a=quando]')) b.setAttribute('aria-pressed', b.dataset.id === String(p));
    $('#f-onde').textContent = ondeTexto(p);
  }
  if (t.id === 'f-hora' || t.id === 'f-hora-trab') folha.querySelector('[data-lembrete]').hidden = !($('#f-hora').value || $('#f-hora-trab')?.value || $('#f-depois')?.value);
  else if (t.id === 'f-depois') { $('#f-depois-tempo').hidden = !t.value; folha.querySelector('[data-lembrete]').hidden = !(t.value || $('#f-hora').value || $('#f-hora-trab')?.value); }
  else if (t.id === 'f-lembrete') $('#f-antes').hidden = !t.checked;
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, qual = f.dataset.f;
  if (qual === 'meta') {
    const texto = f.texto.value.trim(); if (!texto) return f.texto.focus();
    f.texto.value = '';
    gravar({ id: novoId('m'), tipo: 'meta', data: dia, texto, feita: false, criada: Date.now() });
  } else if (qual === 'lembrete') {
    const l = criarLembretes(f.texto.value); if (!l.length) return f.texto.focus();
    f.texto.value = ''; avisar(l.length === 1 ? 'Lembrete guardado.' : `${l.length} lembretes guardados.`, gravar(...l));
  } else if (qual === 'falar') {
    lerFolha(); pararEscuta(true); if (rascunho.itens) criarFalados(); else entenderFala();
  } else if (qual === 'salvar-meta') {
    lerFolha(); if (!rascunho.texto) return;
    guardarRascunho(rascunho.id); gravar(rascunho); folha.close();
  } else if (qual === 'salvar-trabalho') {
    lerFolha(); const { dias, entra, sai, casaDe, casaAte } = rascunho, rotas = rascunho.rotas.filter((r) => r.nome);
    const erro = sai <= entra ? 'A saída precisa ser depois da entrada.' : [casaDe, casaAte].some((h) => h && h < sai) ? 'A chegada em casa precisa ser depois da saída.' : casaDe && casaAte && casaAte < casaDe ? 'Na chegada em casa, o segundo horário precisa ser depois do primeiro.' : rotas.some((r) => r.min && r.pe > r.min) ? 'O tempo a pé não pode passar do total.' : '';
    if (erro) { $('#f-erro').textContent = erro; return; }
    const { cidade } = rascunho; let lugar = estado.ajustes.trabalho?.lugar;
    if (!cidade) lugar = null;
    else if (cidade !== lugar?.cidade) {
      const b = f.querySelector('.rodape .botao'); b.disabled = true; $('#f-erro').textContent = '';
      try { lugar = await acharCidade(cidade); } catch { lugar = undefined; }
      b.disabled = false;
      if (!folha.open || !f.isConnected) return;
      if (!lugar) { $('#f-erro').textContent = lugar === null ? 'Não achei essa cidade. Confira o nome.' : 'Não consegui buscar a cidade agora. Tente de novo ou apague a cidade para salvar sem ela.'; return; }
    }
    guardarRascunho('trabalho'); gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', trabalho: { dias, entra, sai, casaDe, casaAte, rotas, lugar } });
    folha.close(); avisar('Horários salvos.'); atualizarClima(); feriadosEm = 0; atualizarFeriados();
  } else if (qual === 'salvar-hora') {
    lerFolha(); const { item: id, passo, itens: juntos, desenho, data, h, feito, segue } = rascunho, i = dados.registros[id], d = doDiario(data), sempre = e.submitter?.value === 'sempre';
    folha.close();
    if (feito) {
      const k = Regras.idFeito(desenho ? Regras.DESENHO : id, data);
      return avisar('Hora corrigida.', gravar(...(juntos || []).map((x) => dados.registros[Regras.idFeito(x, data)]).filter((r) => r?.feito).map((r) => ({ ...r, as: h })), passo && !desenho ? { ...d, passos: { ...d.passos, [passo]: h } } : { ...dados.registros[k], as: h, ini: dados.registros[k].ini < h ? dados.registros[k].ini : '' }));
    }
    if (i.repete.tipo === 'nunca') return avisar('Horário salvo.', gravar({ ...i, hora: h }));
    const muda = { ...i, ...(i.categoria === 'rotina' && !segue !== !!i.fixa ? { fixa: !segue } : {}), ...(i.hora || i.horaTrab ? {} : { lembrete: true }) };
    // Salvar sem trocar a hora não transforma o horário de agora no ideal.
    if (sempre && !(i.categoria === 'rotina' && Regras.horaBase(estado, i, data) && h === Regras.horaDe(estado, i, data))) {
      // Trabalho e folga têm horas separadas: mudar uma não mexe na outra.
      if (Regras.trabalha(estado, data)) Object.assign(muda, { horaTrab: h, horaTrabEm: hoje });
      else Object.assign(muda, { hora: h, horaEm: hoje }, Regras.temTrabalho(estado) && !i.horaTrab && i.hora ? { horaTrab: i.hora, horaTrabEm: i.horaEm || '' } : {});
    }
    avisar(sempre ? `Pronto, às ${h}.` : `Às ${h}, só ${data === hoje ? 'hoje' : 'neste dia'}.`, gravar(muda, { ...d, horas: { ...d.horas, [id]: h } }));
  } else if (qual === 'salvar-paginas') {
    lerFolha(); const { item: id, data, n } = rascunho, i = dados.registros[id], k = Regras.idFeito(id, data), min = Regras.minimoDe(i), feito = n >= min;
    folha.close();
    comXp(() => gravar({ id: k, tipo: 'feito', item: id, data, feito, em: hoje, as: n ? dados.registros[k]?.as || (data === hoje ? horaAgora() : '') : '', paginas: n, de: min }), (xp, volta) =>
      avisar(!n ? 'Anotação zerada.' : `${n} ${n === 1 ? 'página' : 'páginas'}. ${feito ? (n >= Regras.paginasDe(i) ? 'Ideal batido! ' : '') + xp : `Faltam ${min - n} para o mínimo.`}`.trim(), volta));
  } else if (qual === 'salvar-menor') {
    lerFolha(); const { item: id, texto } = rascunho; if (!texto) return;
    folha.close(); avisar('Combinado. O ideal continua guardado.', gravar({ ...dados.registros[id], menor: { texto, desde: hoje } }, dispensar({ id: 'menor:' + id })));
  } else if (qual === 'salvar-minutos') {
    lerFolha(); const f = rascunho, { tipo, ...lista } = listaComMinutos(f);
    folha.close(); avisar(`"${f.nome}": ${f.min} min.`, gravar({ ...estado.ajustes, [f.lista]: lista }));
  } else if (qual === 'salvar-passos') {
    lerFolha(); const { tipo } = rascunho, velha = estado.ajustes[tipo], antes = new Map((velha?.passos || []).map((p) => [p.id, p])), l = rascunho.passos.filter((p) => p.nome);
    const erro = !l.some((p) => p.ligado) ? 'Deixe pelo menos um passo ligado.' : l.some((p) => !p.min) ? 'Diga quantos minutos cada passo leva.' : '';
    if (erro) { $('#f-erro').textContent = erro; return; }
    // Um passo novo, ou religado, começa a contar hoje.
    // Lista criada depois da hora de começar só vale a partir de amanhã, para o dia não nascer perdido.
    const comeco = rascunho.acorda || rascunho.comeca, desde = !velha && comeco && horaAgora() > comeco ? Regras.somar(hoje, 1) : hoje;
    const passos = l.map((p) => ({ ...p, desde: antes.get(p.id)?.ligado && p.ligado ? antes.get(p.id).desde : desde }));
    const horas = tipo === 'manhaSab' ? { acorda: rascunho.acorda, antes: rascunho.antes } : tipo.startsWith('noite') ? { ...(tipo === 'noiteDom' ? { comeca: rascunho.comeca } : {}), dorme: rascunho.dorme, estica: passos.some((p) => p.id === rascunho.estica && p.ligado) ? rascunho.estica : '' } : { acorda: rascunho.acorda, tolera: rascunho.tolera };
    guardarRascunho(tipo); gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', [tipo]: { ...horas, desde: velha?.desde || desde, passos } });
    folha.close(); avisar({ manhaTrab: 'Manhã salva.', noiteTrab: 'Noite salva.', manhaSab: 'Manhã de sábado salva.', noiteDom: 'Noite de domingo salva.' }[tipo]);
  } else if (qual === 'salvar-compromisso') {
    lerFolha(); const { id, nome, onde, antes, min, h, data, fixo } = rascunho, chave = Regras.chaveDe(nome), velho = estado.ajustes.compromissos?.[chave]?.fixo, semana = Regras.diaSemana(data);
    if (!onde) { $('#f-erro').textContent = 'Escolha uma das três opções.'; return; }
    guardarRascunho(id); gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', compromissos: { ...estado.ajustes.compromissos, [chave]: { onde, ...(onde === 'fora' ? { antes } : {}), ...(min ? { min } : {}), ...(fixo && h ? { fixo: { ...(velho?.dia === semana ? velho : { desde: hoje }), nome, dia: semana, h } } : {}) } } });
    folha.close(); avisar({ casa: 'Entendido: em casa, sem hora de sair.', fora: `Entendido: fora de casa, ${minutosTexto(antes)} para chegar.`, lembrete: 'Entendido: não ocupa o seu tempo.' }[onde]);
  } else if (qual === 'salvar-registro') {
    pararEscuta(true); lerFolha(); if (rascunho.texto !== textoLido && entenderRegistro()) return; // marcou algo agora: mostra antes de salvar
    const r = rascunho, noite = r.momento === 'noite', vazio = textoVazio(r), ja = jaNoLugar(r), mudou = mudouDeLugar(r);
    if (vazio && !(noite && r.emCasa)) { $('#f-erro').textContent = 'Marque ou escreva pelo menos uma coisa.'; return; }
    const d = doDiario(r.data), momentos = { ...d.momentos }, muda = [];
    if (mudou && r.de.data === r.data) delete momentos[r.de.momento];
    if (mudou && r.de.data !== r.data) { const o = doDiario(r.de.data), resto = { ...o.momentos }; delete resto[r.de.momento]; muda.push({ ...o, momentos: resto }); }
    if (!vazio) momentos[r.momento] = { notas: { ...ja?.notas, ...r.notas }, texto: juntarTextos(ja?.texto, r.texto), as: r.data === hoje ? horaAgora() : '' };
    guardarRascunho(r.id); if (ja) guardarRascunho(chaveTexto('registro', r.data, r.momento));
    const volta = gravar(...muda, { ...d, ...(noite ? { emCasa: r.emCasa || '' } : {}), ...(vazio && !mudou ? {} : { momentos }) });
    const cedo = r.momento === 'noite' && r.data === hoje && Regras.manhaDoDia(estado, Regras.somar(hoje, 1));
    folha.close(); avisar(nomeDoTexto('registro', r.momento) + ' guardado.' + (!noite ? '' : r.emCasa === 'fora' ? ' O que só dá para fazer em casa não conta hoje à noite nem amanhã cedo.' : r.emCasa === 'volto' ? ' O que só dá para fazer em casa não conta hoje à noite.' : '') + (cedo && !cedo.fora ? ` Amanhã você levanta às ${cedo.acorda}.` : ''), mudou || ja ? volta : null);
  } else if (qual === 'nome-pdf') {
    lerFolha(); const nome = rascunho.nome.replace(/\s+/g, ' '); if (!nome) return;
    gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', nome }); rascunho = { ...rascunho, pedeNome: false }; montarPdf();
  } else if (qual === 'salvar-pensamento') {
    lerFolha(); const f = rascunho, m = f.momento || 'dia', ja = f.momento ? jaNoLugar(f) : null, d = doDiario(f.data), p = { ...pensamentosDe(d) }, muda = [];
    if (mudouDeLugar(f)) { if (f.de.data === f.data) delete p[f.de.momento]; else { const o = doDiario(f.de.data), resto = { ...pensamentosDe(o) }; delete resto[f.de.momento]; muda.push(comPensamentos(o, resto)); } }
    if (textoVazio(f)) delete p[m]; else p[m] = { pensamento: juntarTextos(ja?.pensamento, f.pensamento), alternativa: juntarTextos(ja?.alternativa, f.alternativa) };
    guardarRascunho(f.id); if (ja) guardarRascunho(chaveTexto('diario', f.data, m));
    folha.close(); avisar(nomeDoTexto('diario', f.momento) + ' guardado. Fica em Nível, no Diário.', gravar(...muda, comPensamentos(d, p)));
  } else if (qual === 'salvar') {
    lerFolha(); const i = rascunho;
    const erro = !i.nome ? 'Dê um nome.' : i.repete.tipo === 'semanal' && !i.repete.dias.length ? 'Escolha pelo menos um dia da semana.'
      : i.repete.tipo === 'nunca' && i.hora && !i.data && !ehLembrete(i) ? 'Para usar horário, escolha também a data.' : '';
    if (erro) { $('#f-erro').textContent = erro; return; }
    const novo = !i.id, igual = novo && (i.categoria === 'rotina' || !ehLembrete(i)) && i.repete.tipo !== 'nunca' && jaExiste(i.nome);
    if (igual && i.repetida !== i.nome) { i.repetida = i.nome; $('#f-erro').textContent = `Você já tem "${igual.nome}". Para criar outra mesmo assim, toque em Salvar de novo.`; return; }
    delete i.repetida; if (novo && i.categoria === 'rotina') i.nome = Regras.nomePadrao(i.nome);
    guardarRascunho(i.id || 'novo');
    // Empurrar a data conta como adiamento, e o prazo original continua valendo no relatório.
    const velho = dados.registros[i.id];
    if (velho?.data && velho.data <= hoje && i.data > velho.data && i.repete.tipo === 'nunca') { i.adiada = (velho.adiada || 0) + 1; i.primeira = velho.primeira || velho.data; }
    const s = aba === 'relatorio' && listaSugestoes.find((x) => x.item.id === i.id);
    // Hora escolhida à mão recomeça o aprendizado.
    if ((velho?.hora || '') !== (i.hora || '')) i.horaEm = hoje;
    if (velho && Regras.paginasDe(i) && Regras.minimoDe(velho) !== Regras.minimoDe(i)) i.minimoEm = hoje;
    if ((velho?.horaTrab || '') !== (i.horaTrab || '')) i.horaTrabEm = hoje;
    completarLembrete(i);
    const id = i.id || novoId('i'); gravar({ ...i, id }, ...(s ? [dispensar(s)] : [])); folha.close();
    const onde = novo && mostrarOnde(id);
    const semAviso = (i.hora || i.horaTrab || i.depois || Regras.coposDe(i)) && i.lembrete && !(inscricao && dados.enviada);
    if (novo || semAviso) avisar(semAviso ? 'Salvo. Para receber o lembrete, ligue as notificações em Ajustes.' : onde);
  } else if (qual === 'agenda') {
    const novos = Regras.linksAgenda(f.link.value), ja = linksDaAgenda(), links = Regras.linksAgenda([...ja, ...novos]);
    const erro = !novos.length ? 'Esse não parece um link público do iCloud. Ele começa com webcal:// e tem icloud.com/published.' : links.length === ja.length ? 'Esse calendário já está conectado.' : '';
    if (erro) { $('#erro-agenda').textContent = erro; return; }
    f.link.blur(); gravar({ ...estado.ajustes, id: 'ajustes', tipo: 'ajustes', agenda: { links } });
  } else if (qual === 'link') {
    const link = acharLink(f.link.value.trim());
    if (!link) { $('#erro-link').textContent = 'Esse não parece ser o seu link. Copie o endereço inteiro.'; return; }
    recusado = ''; dados.link = link; history.replaceState(null, '', '#' + link); conectar();
  }
});

/** Salvou e fechou na hora: manda o que falta sem depender da página aberta. Repetir o envio não faz mal. */
function despedir() {
  if (!API || !dados.chave || !dados.pendentes.length) return;
  const mudancas = dados.pendentes.slice(0, 100).map((id) => dados.registros[id]);
  fetch(API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao: 'sincronizar', chave: dados.chave, desde: dados.desde, mudancas }) }).catch(() => {});
}
addEventListener('pagehide', despedir);

/** Ao voltar para o app: vira o dia se passou da meia-noite e busca mudanças. */
function acordar() {
  if (document.hidden) return despedir();
  const agora = chaveHoje();
  if (agora !== hoje) { if (dia === hoje) dia = agora; hoje = agora; desenhar(true); }
  else if (aba === 'hoje' && dia === hoje && momentoDaTela() !== seguindo) { if (momentoDaTela()[0] !== seguindo[0]) periodo = null; desenhar(true); }
  conectar(); sincronizar(); atualizarClima(); atualizarFeriados();
}
document.addEventListener('visibilitychange', acordar);
folha.addEventListener('cancel', (e) => { e.preventDefault(); fecharFolha(); });
document.addEventListener('toggle', (e) => { if (e.target.className === 'mais') maisAberto = e.target.open; }, true);
// O teclado do celular cobre a página sem avisar o layout: sobe a folha para o Salvar continuar à vista.
const teclado = () => document.documentElement.style.setProperty('--teclado', Math.max(0, Math.round(innerHeight - visualViewport.height - visualViewport.offsetTop)) + 'px');
for (const ev of ['resize', 'scroll']) window.visualViewport?.addEventListener(ev, teclado);
addEventListener('online', acordar);
setInterval(() => document.hidden || acordar(), 60000);

if (!API) semear();
guardar(); desenhar(); conectar(); sincronizar(); atualizarClima(); atualizarFeriados(); iniciarServico(); carregarFontes();
