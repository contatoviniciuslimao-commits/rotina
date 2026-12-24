// O relatório da semana em PDF, feito no próprio aparelho: as páginas são desenhadas e viram o arquivo aqui, sem enviar nada para fora.
const Pdf = (() => {
  const L = 794, A = 1123, X = 61, Y = 50, FIM = A - 72, W = L - 2 * X, ESCALA = 2.5; // A4 em pontos de tela
  const TINTA = '#171817', FRACA = '#555555', LINHA = '#dfdfdf', CLARO = '#f2f2f2', MEIO = '#e6e6e6', BARRA = '#4a4a4a';
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const MOMENTO = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };
  const mes = (d) => MES[+d.slice(5, 7) - 1], ds = (n) => n + (n === 1 ? ' dia' : ' dias'), n1 = (x) => (x === null ? '–' : x.toFixed(1).replace('.', ','));
  const periodo = (r) => `${+r.inicio.slice(8)}${mes(r.inicio) === mes(r.fim) ? '' : ' de ' + mes(r.inicio)} a ${+r.fim.slice(8)} de ${mes(r.fim)} de ${r.fim.slice(0, 4)}`;

  /** Um caderno de páginas A4. Cada texto desenhado também fica guardado, para o PDF permitir buscar e copiar. */
  function caderno() {
    const paginas = []; let c, textos;
    const fonte = (t, forte) => { c.font = `${forte ? 500 : 400} ${t}px Texto, -apple-system, system-ui, Roboto, sans-serif`; };
    const o = {
      paginas,
      nova() {
        const tela = document.createElement('canvas'); tela.width = L * ESCALA; tela.height = A * ESCALA;
        c = tela.getContext('2d'); c.scale(ESCALA, ESCALA); c.fillStyle = '#fff'; c.fillRect(0, 0, L, A); c.textBaseline = 'alphabetic';
        textos = []; paginas.push({ tela, textos });
      },
      abrir(k) { c = paginas[k].tela.getContext('2d'); textos = paginas[k].textos; },
      largura(s, t, forte) { fonte(t, forte); return c.measureText(s).width; },
      /** y é a linha de base. `ate` corta com reticências; `fim` alinha pela direita. */
      texto(s, x, y, { t = 14, forte = false, cor = TINTA, fim = false, ate = 0 } = {}) {
        s = String(s); fonte(t, forte);
        if (ate && c.measureText(s).width > ate) { while (s && c.measureText(s + '…').width > ate) s = s.slice(0, -1); s = s.trimEnd() + '…'; }
        const w = c.measureText(s).width, x0 = fim ? x - w : x; c.fillStyle = cor; c.fillText(s, x0, y);
        if (s.trim()) { c.font = `${t}px Helvetica, Arial, sans-serif`; textos.push({ s, x: x0, y, t, z: (100 * w) / (c.measureText(s).width || 1) }); }
      },
      caixa(x, y, w, h, cor, r = 0) { c.fillStyle = cor; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); },
      /** Desenha só dentro de uma caixa arredondada. */
      dentro(x, y, w, h, r, f) { c.save(); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.clip(); f(); c.restore(); },
      /** Quebra um texto em linhas que cabem em `w`, respeitando as quebras da pessoa. */
      quebrar(s, w, t = 14) {
        fonte(t); const l = [];
        for (const par of String(s).trim().split(/\n+/)) {
          let atual = '';
          for (let p of par.split(/\s+/).filter(Boolean)) {
            if (atual && c.measureText(atual + ' ' + p).width > w) { l.push(atual); atual = ''; }
            while (c.measureText(p).width > w) { let k = p.length; while (k > 1 && c.measureText(p.slice(0, k)).width > w) k--; l.push(p.slice(0, k)); p = p.slice(k); }
            atual = atual ? atual + ' ' + p : p;
          }
          if (atual) l.push(atual);
        }
        return l;
      },
    };
    return o;
  }

  /** As contas são as mesmas da tela Semana. */
  function desenhar({ estado, hoje, fim, nome, travas }) {
    const r = Regras.relatorio(estado, fim), p = Regras.procrastinacao(estado, hoje), K = Object.entries(Regras.MEDIDAS), d = caderno();
    const semana = Array.from({ length: 7 }, (_, k) => Regras.somar(r.inicio, k)), momento = (dia, m) => estado.diario.get(dia)?.momentos?.[m];
    d.nova();
    let y = Y + 10;
    d.texto('Relatório da semana', X, y, { t: 11.5, cor: FRACA }); y += 37;
    if (nome) { d.texto(nome, X, y, { t: 33, forte: true, ate: W }); y += 32; }
    d.texto(periodo(r), X, y, { t: 21, forte: true }); y += 24;

    // Os números da semana
    const uma = (W - 4 * 8) / 5.25, quadros = [...K.map(([k, t]) => [t, n1(r.escalas[k].media), r.escalas[k].antes === null ? '' : 'antes ' + n1(r.escalas[k].antes)]), ['Rotina e tarefas', `${r.feitos} de ${r.total}`, r.antes.total ? `antes ${r.antes.feitos} de ${r.antes.total}` : '']];
    quadros.forEach(([t, v, a], k) => {
      const x = X + k * (uma + 8), w = k === 4 ? uma * 1.25 : uma, preto = k === 4;
      d.dentro(x, y, w, 96, 12, () => { d.caixa(x, y, w, 96, preto ? TINTA : MEIO); d.caixa(x, y, w, 4, BARRA); });
      d.texto(t, x + 14, y + 27, { t: 11.5, cor: preto ? '#d5d5d5' : FRACA }); d.texto(v, x + 14, y + 56, { t: 27, forte: true, cor: preto ? '#f2f2f2' : TINTA, ate: w - 24 }); d.texto(a, x + 14, y + 79, { t: 11.5, cor: preto ? '#d5d5d5' : FRACA });
    });
    y += 96 + 44;

    // Como me senti
    d.texto('Como me senti', X, y, { t: 18.5, forte: true }); y += 20;
    d.texto('Nota de 0 (nada) a 10 (o máximo). Quanto maior a barra, mais forte.', X, y, { t: 11.5, cor: FRACA }); y += 36;
    const col = (W - 96) / 4, regua = (forte) => d.caixa(X, y + 10, W, forte ? 1.5 : 1, forte ? TINTA : LINHA);
    const linha = (t, valor) => {
      d.texto(t, X, y);
      K.forEach(([k], j) => {
        const v = valor(k), x = X + 96 + j * col, w = col - 28 - (j === 3 ? 0 : 22);
        if (v == null) return d.texto('sem registro', x, y, { t: 11.5, cor: FRACA });
        const n = Math.round(v); d.texto(n, x, y, { forte: true });
        d.dentro(x + 28, y - 10, w, 10, 5, () => { d.caixa(x + 28, y - 10, w, 10, '#e2e2e2'); if (n) d.caixa(x + 28, y - 10, (w * n) / 10, 10, BARRA); });
      });
      regua(); y += 31;
    };
    d.texto('Por dia', X, y, { forte: true }); K.forEach(([, t], j) => d.texto(t, X + 96 + j * col, y, { forte: true })); regua(true); y += 31;
    for (const dia of semana) linha(DIAS[Regras.diaSemana(dia)], (k) => estado.diario.get(dia)?.medias[k]);
    y += 10; d.texto('Por período, na semana', X, y, { forte: true }); regua(true); y += 31;
    for (const m of Regras.MOMENTOS) linha(MOMENTO[m], (k) => r.escalas[k].por[m]);

    // Rotina e adiamentos, lado a lado
    const itens = (l) => (l.length ? l.map((x) => [x.item.nome, `${x.feitos} de ${x.total}`]) : [['Nada nesta semana', '']]);
    const blocos = [['Rotina', [['Funcionou', itens(r.funcionou)], ['Travou', itens(r.travou)], ...(r.travas[0] ? [['O que mais atrapalhou', [[travas[r.travas[0][0]] || r.travas[0][0], ds(r.travas[0][1])]]]] : [])]],
      ['Adiamentos', [['Últimas quatro semanas', [p.noPrazo + p.comAtraso ? ['Tarefas feitas no prazo', `${p.noPrazo} de ${p.noPrazo + p.comAtraso}`] : ['Nenhuma tarefa com data terminada', '']]], ...(p.paradas.length ? [['Paradas há', p.paradas.slice(0, 3).map((x) => [x.item.nome, ds(x.dias)])]] : [])]]];
    const altura = Math.max(...blocos.map(([, g]) => 50 + g.reduce((s, [, l]) => s + 26 + l.length * 24, 0))), meia = (W - 12) / 2;
    if (y + altura > FIM + 14) { d.nova(); y = Y; } else y -= 8;
    blocos.forEach(([t, grupos], k) => {
      const x = X + k * (meia + 12); let z = y + 31;
      d.caixa(x, y, meia, altura, CLARO, 12); d.texto(t, x + 18, z, { t: 18.5, forte: true }); z += 30;
      for (const [g, l] of grupos) { d.texto(g, x + 18, z, { t: 11.5, cor: FRACA }); z += 21; for (const [a, b] of l) { d.texto(b, x + meia - 18, z, { forte: true, fim: true }); d.texto(a, x + 18, z, { ate: meia - 48 - (b ? d.largura(b, 14, true) : 0) }); z += 24; } z += 5; }
    });

    // O que escrevi: um dia por bloco. Bloco que não cabe na página inteira continua na seguinte.
    const temPensamento = semana.some((dia) => { const x = estado.diario.get(dia); return x?.pensamento || x?.alternativa; });
    const cA = X + 112, wA = temPensamento ? 250 : W - 112 - 16, cB = X + 396, wB = W - 396 - 16;
    const linhas = (partes, w) => partes.filter(([, s]) => s && String(s).trim()).flatMap(([t, s], k) => [{ s: t, t: 11.5, cor: FRACA, h: 19, antes: k ? 8 : 0 }, ...d.quebrar(s, w).map((q) => ({ s: q, t: 14, h: 20, antes: 0 }))]);
    const alto = (l) => l.reduce((s, q) => s + q.h + q.antes, 0);
    const escritos = semana.map((dia) => { const x = estado.diario.get(dia); return [dia, linhas(Regras.MOMENTOS.map((m) => [MOMENTO[m], momento(dia, m)?.texto]), wA), linhas(x?.pensamentos ? [...Regras.MOMENTOS, 'dia'].filter((m) => x.pensamentos[m]).flatMap((m) => [[m === 'dia' ? 'Pensamento' : 'Pensamento, ' + MOMENTO[m].toLowerCase(), x.pensamentos[m].pensamento], ['O que diria a um amigo', x.pensamentos[m].alternativa]]) : [['Pensamento', x?.pensamento], ['O que diria a um amigo', x?.alternativa]], wB)]; }).filter(([, a, b]) => a.length + b.length);
    if (escritos.length) {
      d.nova(); y = Y + 14; d.texto('O que escrevi', X, y, { t: 18.5, forte: true }); y += 18;
      for (let [dia, a, b] of escritos) {
        let segue = false; const todo = Math.max(alto(a), alto(b), 40) + 22;
        if (y + todo > FIM && (todo <= FIM - Y || y + 120 > FIM)) { d.nova(); y = Y; }
        do {
          const cabe = FIM - y - 22, pega = (l) => { let h = 0, k = 0; while (k < l.length && h + l[k].h + l[k].antes <= cabe) { h += l[k].h + l[k].antes; k++; } if (k && k < l.length && l[k - 1].t < 14) k--; return [l.slice(0, k), l.slice(k)]; };
          const [a1, a2] = pega(a), [b1, b2] = pega(b), h = Math.max(alto(a1), alto(b1), 40) + 22, topo = y;
          d.dentro(X, topo, W, h, 12, () => { d.caixa(X, topo, W, h, CLARO); if (temPensamento) d.caixa(cB - 16, topo, W, h, MEIO); d.caixa(X, topo, 7, h, BARRA); });
          d.texto(DIAS[Regras.diaSemana(dia)], X + 20, topo + 26, { t: 16, forte: true }); d.texto(segue ? 'continuação' : `${+dia.slice(8)} de ${mes(dia).slice(0, 3)}.`, X + 20, topo + 44, { t: 11.5, cor: FRACA });
          for (const [l, x] of [[a1, cA], [b1, cB]]) { let z = topo + 11; for (const q of l) { z += q.antes + q.h; d.texto(q.s, x, z - 5, q); } }
          y = topo + h + 9; a = a2; b = b2; segue = true;
          if (a.length + b.length) { d.nova(); y = Y; }
        } while (a.length + b.length);
      }
    }
    d.paginas.forEach((_, k) => { d.abrir(k); d.texto(nome ? `${nome}, ${periodo(r)}` : periodo(r), X, A - 38, { t: 10.5, cor: FRACA, ate: W - 80 }); d.texto(`${k + 1} de ${d.paginas.length}`, L - X, A - 38, { t: 10.5, cor: FRACA, fim: true }); });
    return { paginas: d.paginas, periodo: periodo(r), arquivo: `Relatorio da semana ${r.inicio} a ${r.fim}.pdf` };
  }

  // Letras fora do alfabeto do PDF simples (emoji, por exemplo) aparecem na página; só a cópia do texto fica com "?".
  const EXTRA = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97 };
  const hex = (s) => '<' + [...s].map((x) => (EXTRA[x] || (x.charCodeAt(0) < 256 && x.length === 1 ? x.charCodeAt(0) : 63)).toString(16).padStart(2, '0')).join('') + '>';
  /** Junta as páginas em um arquivo PDF. `imagens` são os JPEG em bytes. */
  function montar(paginas, imagens, titulo) {
    const P = 72 / 96, n = (x) => x.toFixed(2), cod = new TextEncoder(), partes = [], onde = []; let tam = 0;
    const poe = (x) => { const b = typeof x === 'string' ? cod.encode(x) : x; partes.push(b); tam += b.length; }, obj = (k, ...x) => { onde[k] = tam; poe(`${k} 0 obj\n`); x.forEach(poe); poe('\nendobj\n'); };
    poe('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>');
    obj(2, `<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.map((_, k) => `${5 + k * 3} 0 R`).join(' ')}] >>`);
    obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    obj(4, `<< /Title ${hex(titulo)} >>`);
    paginas.forEach(({ tela, textos }, k) => {
      const c = `q ${n(L * P)} 0 0 ${n(A * P)} 0 0 cm /I Do Q\nBT 3 Tr\n${textos.map((t) => `/F ${n(t.t * P)} Tf ${n(t.z)} Tz 1 0 0 1 ${n(t.x * P)} ${n((A - t.y) * P)} Tm ${hex(t.s)} Tj`).join('\n')}\nET`;
      obj(5 + k * 3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(L * P)} ${n(A * P)}] /Resources << /Font << /F 3 0 R >> /XObject << /I ${6 + k * 3} 0 R >> >> /Contents ${7 + k * 3} 0 R >>`);
      obj(6 + k * 3, `<< /Type /XObject /Subtype /Image /Width ${tela.width} /Height ${tela.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imagens[k].length} >>\nstream\n`, imagens[k], '\nendstream');
      obj(7 + k * 3, `<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
    });
    const xref = tam, total = onde.length;
    poe(`xref\n0 ${total}\n0000000000 65535 f \n${onde.slice(1).map((x) => String(x).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${total} /Root 1 0 R /Info 4 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(partes, { type: 'application/pdf' });
  }
  /** { arquivo: File, previas: endereços das páginas em imagem, periodo } */
  async function relatorio(o) {
    await Promise.all(['400 14px Texto', '500 14px Texto'].map((f) => document.fonts.load(f).catch(() => {})));
    const { paginas, periodo: quando, arquivo } = desenhar(o), imagens = [], previas = [];
    for (const { tela } of paginas) {
      const b = await new Promise((ok, erro) => tela.toBlob((x) => (x ? ok(x) : erro(new Error('A página não pôde ser desenhada.'))), 'image/jpeg', 0.92));
      imagens.push(new Uint8Array(await b.arrayBuffer())); previas.push(URL.createObjectURL(b));
    }
    const blob = montar(paginas, imagens, 'Relatório da semana, ' + quando);
    for (const { tela } of paginas) tela.width = tela.height = 0; // devolve a memória do iPhone
    return { arquivo: new File([blob], arquivo, { type: 'application/pdf' }), previas, periodo: quando };
  }
  return { relatorio };
})();
