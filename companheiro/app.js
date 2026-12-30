{
const CHAVE = 'companheiro-leitura-v2', ANTIGA = 'companheiro-leitura-v1', RASC = 'companheiro-leitura-rascunho';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- dados ---------- */
let persiste = true, S;
function valido(d) { return d && d.v === 1 && Array.isArray(d.obras) && Array.isArray(d.notas); }
try { S = JSON.parse(localStorage.getItem(CHAVE)); } catch { persiste = false; }
if (!valido(S)) { // a primeira versão trazia obras de exemplo: traz só o que a pessoa cadastrou
  let a; try { a = JSON.parse(localStorage.getItem(ANTIGA)); } catch {}
  S = vazio();
  if (valido(a)) { S.nome = a.nome || ''; S.convites = a.convites === 'pedir' ? 'pedir' : 'sempre'; S.obras = a.obras.filter(o => !o.demo); S.notas = a.notas.filter(n => S.obras.some(o => o.id === n.obra)); }
}
// campos que não existiam nas versões anteriores
function completa(d) { d.foto ||= ''; d.pastas ||= []; d.obras.forEach(o => o.pastas ||= []); return d; }
completa(S);
const pasta = id => S.pastas.find(p => p.id === id);
const obrasDa = id => S.obras.filter(o => o.pastas.includes(id)).sort((a, b) => b.mexido - a.mexido);
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); persiste = true; return true; }
  catch { persiste = false; return false; }
}
salvar();
const obra = id => S.obras.find(o => o.id === id);
const notasDe = id => S.notas.filter(n => n.obra === id).sort((a, b) => a.em - b.em);
const lendo = () => S.obras.filter(o => o.status === 'lendo').sort((a, b) => b.mexido - a.mexido);

/* ---------- textos ---------- */
const un = o => UNIDADES[o.unidade] || UNIDADES.livre;
function parteNome(o, n, curto) {
  if (!n) return '';
  if (o.unidade === 'porcento') return n + '%';
  const u = un(o)[0], U = u[0].toUpperCase() + u.slice(1);
  return `${U} ${n}` + (!curto && o.partes[n - 1] ? `, ${o.partes[n - 1]}` : '');
}
function onde(o) {
  if (o.status === 'concluido') return 'Leitura concluída';
  if (!o.atual) return o.status === 'quero' ? 'Ainda não começou' : 'No começo';
  if (o.unidade === 'porcento') return `${o.atual}% lido`;
  if (o.unidade === 'livre') return `${o.atual} ${o.atual === 1 ? 'trecho registrado' : 'trechos registrados'}`;
  return parteNome(o, o.atual, true) + (o.total ? ` de ${o.total}` : '');
}
const pct = o => o.unidade === 'porcento' ? o.atual : o.total ? Math.min(100, Math.round(o.atual / o.total * 100)) : null;
const barra = o => pct(o) === null ? '' : `<div class="barra" role="img" aria-label="${pct(o)}% da leitura"><i style="width:${pct(o)}%"></i></div>`;
function data(t, longo) {
  const d = new Date(t), h = new Date(), z = x => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const dias = Math.round((z(h) - z(d)) / 864e5);
  if (dias === 0) return 'Hoje'; if (dias === 1) return 'Ontem';
  const s = d.toLocaleDateString('pt-BR', { weekday: longo && dias < 7 ? 'long' : undefined, day: 'numeric', month: 'long', year: d.getFullYear() !== h.getFullYear() ? 'numeric' : undefined });
  return s[0].toUpperCase() + s.slice(1);
}

/* ---------- ícones e capas ---------- */
const P = {
  casa: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', livros: '<path d="M4 4h5v16H4zM9 4h5v16H9zM14.5 5.5l4-1 3 15-4 1z"/>',
  diario: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 3v18M12 8h4M12 12h4"/>', trilha: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', volta: '<path d="M15 5l-7 7 7 7"/>', seta: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M5 12.5 10 17l9-10"/>',
  aberto: '<path d="M12 6.5C10 4.8 7 4.5 3 5v13.5c4-.5 7-.2 9 1.5 2-1.7 5-2 9-1.5V5c-4-.5-7-.2-9 1.5zM12 6.5V20"/>', balao: '<path d="M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5"/>', quadros: '<path d="M4 4h16v16H4zM4 11l16-2M12 10l1 10"/>', biblia: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12.500 7v8M9.500 10h6"/>',
  pasta: '<path d="M3 6h7l2 2.500h9V19H3z"/>',
  pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const LOGO = '<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M20 7C15 2 8 1 1 2v26c7-1 14 0 19 5z" fill="var(--vinho)"/><path d="M20 7c5-5 12-6 19-5v26c-7-1-14 0-19 5z" fill="var(--vinho)" opacity=".78"/><path d="M28 3.500v14l3.500-3 3.500 3V2.300z" fill="var(--ouro)"/></svg>';
const LIVRO = `<svg class="livro" viewBox="0 0 320 250" aria-hidden="true"><defs><linearGradient id="pe" x1="0" x2="1"><stop offset="0" stop-color="#fff8ea"/><stop offset=".75" stop-color="#f8e6c8"/><stop offset="1" stop-color="#cfa877"/></linearGradient><linearGradient id="pd" x1="0" x2="1"><stop offset="0" stop-color="#cfa877"/><stop offset=".22" stop-color="#fbecd2"/><stop offset="1" stop-color="#fffaf0"/></linearGradient><linearGradient id="fi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6cf72"/><stop offset="1" stop-color="#c98a24"/></linearGradient></defs>
<g transform="rotate(-9 160 130)"><path d="M8 68 156 96l8 6 8-6L314 60l4 134-146 26h-16L4 202z" fill="#8f1d35"/><path d="M4 202l152 18h16l146-26v7l-146 27h-16L4 209z" fill="#4e0a1a"/>
<path d="M18 60c50-10 106 2 142 32v120C122 190 68 184 16 194z" fill="#d9b98a"/><path d="M304 52c-52-8-106 8-140 40v120c36-24 90-34 142-26z" fill="#d9b98a"/><path d="M21 52c50-10 104 4 139 36v116C122 180 70 176 19 187z" fill="#ecd3aa"/><path d="M301 44c-50-8-104 10-137 44v116c36-26 88-36 139-27z" fill="#ecd3aa"/>
<path d="M25 44c50-10 102 6 135 40v112C124 172 72 168 23 179z" fill="url(#pe)"/><path d="M297 36c-48-8-101 12-133 48v112c36-28 86-38 135-28z" fill="url(#pd)"/>
<g fill="none" stroke="#a07a55" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M44 66c32-4 62 4 90 20M44 84c32-4 62 4 90 20M44 102c32-4 62 4 90 20M44 120c32-4 62 4 90 20M44 138c18-2 34 0 50 5"/></g>
<g stroke-linecap="round"><circle cx="252" cy="78" r="14" fill="#e9b04a" opacity=".85"/><path d="M186 142c18-24 32-34 44-30s22 6 48-10v44c-34-2-62 4-92 20z" fill="#b9566a" opacity=".5"/><path d="M186 156c26-18 52-24 92-20v14c-34-2-62 4-92 20z" fill="#8f1d35" opacity=".6"/><path d="M208 142v-28" stroke="#5b2a22" stroke-width="4"/><circle cx="208" cy="104" r="15" fill="#6f1329" opacity=".85"/><circle cx="198" cy="112" r="9" fill="#8f1d35" opacity=".85"/></g>
<path d="M160 84c6 60 0 100 8 132l12 30-15-6-12 12c-4-50 2-100-2-172z" fill="url(#fi)"/></g>
<g fill="#e9b04a"><path d="M40 20c8-10 18-10 24-4-6 8-14 10-24 4z"/><path d="M250 14c4-10 13-13 20-9-3 9-10 13-20 9z" opacity=".75"/><path d="M118 34c2-8 9-11 15-8-2 8-8 11-15 8z" opacity=".55"/></g></svg>`;
const CORES = [['#6f1329', '#e9b04a', '#fff1df', 'Vinho'], ['#22252e', '#b9bfcc', '#f4f4f6', 'Grafite'], ['#0f6b7a', '#ffc75f', '#fff6dc', 'Mar'], ['#264a87', '#a9cdf0', '#f0f7ff', 'Azul'], ['#e9b949', '#fff1c4', '#43270a', 'Ouro'], ['#c65a3c', '#ffd2b8', '#fff4ec', 'Barro'], ['#5a3d84', '#cbb2ea', '#f6efff', 'Violeta']];
const ARTES = {
  arcos: (b, c) => `<g fill="none" stroke="${b}" stroke-width="13"><path d="M34 300V200a42 42 0 0 1 84 0v100"/><path d="M82 300V200a42 42 0 0 1 84 0v100" stroke="${c}" opacity=".85"/><path d="M58 300V160a42 42 0 0 1 84 0v140" opacity=".55"/><path d="M10 300v-60a42 42 0 0 1 84 0v60" stroke="${c}" opacity=".35"/></g>`,
  corredor: (b, c) => `<path d="M0 300V120h200v180z" fill="${b}" opacity=".18"/><path d="M30 300V140h140v160z" fill="${b}" opacity=".28"/><path d="M58 300V160h84v140z" fill="${b}" opacity=".45"/><path d="M80 300V180h40v120z" fill="${c}"/><path d="M80 300 20 300 80 262zM120 300h60l-60-38z" fill="${c}" opacity=".25"/><circle cx="100" cy="226" r="6" fill="#16181e"/><path d="M92 270c0-30 2-36 8-36s8 6 8 36z" fill="#16181e"/>`,
  mar: (b, c) => `<circle cx="138" cy="158" r="40" fill="${b}"/><path d="M0 200c30-14 50 12 82 0s50-12 78 0 28 4 40 0v100H0z" fill="${c}" opacity=".3"/><path d="M0 226c30-14 50 12 82 0s50-12 78 0 28 4 40 0v74H0z" fill="${c}" opacity=".35"/><path d="M52 206h52l-10 16H62zM78 204v-34l22 32z" fill="${c}"/>`,
  ressaca: (b, c) => `<g fill="none" stroke="${b}" stroke-width="7"><path d="M-10 210c40-74 180-74 220 0"/><path d="M-10 210c40 60 180 60 220 0"/><path d="M-10 236c40 66 180 66 220 0" opacity=".6"/><path d="M-10 262c40 66 180 66 220 0" opacity=".35"/></g><circle cx="100" cy="206" r="31" fill="${b}"/><circle cx="100" cy="206" r="14" fill="#14284d"/><circle cx="109" cy="197" r="5" fill="${c}"/>`,
  luz: (b, c) => `<g stroke="${b}" stroke-width="9">${[-70, -45, -20, 0, 20, 45, 70].map(a => `<path d="M100 235V110" transform="rotate(${a} 100 235)"/>`).join('')}</g><path d="M0 300v-46c60-26 140-26 200 0v46z" fill="${c}" opacity=".85"/><circle cx="100" cy="235" r="24" fill="${b}"/>`,
  lua: (b, c) => `<path d="M126 128a52 52 0 1 0 30 84 44 44 0 1 1-30-84z" fill="${b}"/><path d="M0 300v-36l40-22 34 20 40-34 86 44v28z" fill="${c}" opacity=".28"/><g fill="${c}"><circle cx="46" cy="140" r="3"/><circle cx="168" cy="130" r="3"/><circle cx="160" cy="176" r="2"/></g>`,
  folhas: (b, c) => `<path d="M100 300c0-60 4-110 0-160" stroke="${c}" stroke-width="5" fill="none"/>${[[150, 1], [180, -1], [212, 1], [244, -1]].map(([y, s]) => `<path d="M100 ${y + 26}c${s * 14}-34 ${s * 40}-40 ${s * 66}-36-6 26-32 42-${0} 36z" fill="${b}" ${s < 0 ? 'opacity=".7"' : ''}/>`).join('')}`,
  quadros: (b, c) => `<g stroke="${c}" stroke-width="5"><path d="M26 134h84v66H26z" fill="${b}"/><path d="M120 134h56v66h-56z" fill="${b}" fill-opacity=".45"/><path d="M26 210h48v62H26z" fill="${b}" fill-opacity=".45"/><path d="M84 210h92v62H84z" fill="${b}"/></g>`,
};
// a folha da esquerda precisa de curvas próprias; desenhada por espelho
ARTES.folhas = (b, c) => { const f = 'M0 0C10-30 36-42 66-36 60-8 34 6 0 0z'; return `<path d="M100 300V140" stroke="${c}" stroke-width="5"/>${[[176, 1], [206, -1], [236, 1], [266, -1]].map(([y, s]) => `<path d="${f}" transform="translate(100 ${y}) scale(${s} 1)" fill="${b}" opacity="${s < 0 ? .7 : 1}"/>`).join('')}`; };
function capa(o) {
  const [a, b, c] = CORES[o.capa.cor] || CORES[0];
  if (o.capa.img) return `<span class="capa" style="--c1:${a};--c3:${c}"><img alt="" src="${esc(o.capa.img)}"></span>`;
  return `<span class="capa ${o.titulo.length > 22 ? 'longa' : ''}" aria-hidden="true" style="--c1:${a};--c3:${c}"><svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice">${(ARTES[o.capa.arte] || ARTES.lua)(b, c)}</svg><b>${esc(o.titulo.slice(0, 60))}</b></span>`;
}

/* ---------- perguntas ---------- */
function perguntas(o, parte) {
  const r = [], add = (l, origem) => l.forEach(([q, tipo]) => r.push({ q, tipo, origem }));
  const temas = String(o.temas || '').split(',').map(t => t.trim()).filter(Boolean);
  const nome = parte && o.partes[parte - 1];
  if (nome) add([[`Esta parte se chama “${nome}”. Depois de ler, o que esse nome passou a significar?`, 'interpretacao']], 'Com base no que você informou');
  add(temas.map(t => [`Você contou que a obra trata de ${t}. Como isso apareceu no que acabou de ler?`, 'interpretacao']), 'Com base no que você informou');
  add(POR_TIPO[o.tipo] || [], `Pergunta para ${{ 'HQ': 'HQs', 'Mangá': 'mangás', 'Bíblia ou estudo religioso': 'estudo religioso', 'Acadêmico ou técnico': 'textos técnicos', 'Ensaio ou biografia': 'ensaios e biografias' }[o.tipo] || 'este formato'}`);
  add(UNIVERSAIS, 'Pergunta universal, serve para qualquer leitura');
  // o que já foi respondido nesta obra vai para o fim
  const ja = new Set(S.notas.filter(n => n.obra === o.id && n.p).map(n => n.p));
  return [...r.filter(x => !ja.has(x.q)), ...r.filter(x => ja.has(x.q))];
}

/* ---------- telas ---------- */
const notaHTML = (n, comObra = true) => {
  const o = obra(n.obra), loc = [o && comObra ? o.titulo : '', o ? parteNome(o, n.parte) : '', n.local].filter(Boolean).join(' · ');
  return `<button class="nota ${n.tipo === 'frase' ? 'frase' : ''}" data-a="nota" data-id="${esc(n.id)}"><span class="k">${NOTAS[n.tipo] || 'Nota'}</span>${n.p ? `<span class="q">${esc(n.p)}</span>` : ''}<span class="t">${esc(n.texto)}</span><span class="o">${esc(loc)}</span></button>`;
};
const linha = (o, extra) => `<li><a class="linha claro" href="#obra-${esc(o.id)}">${capa(o)}<span><b style="font:600 17px/1.25 var(--serif)">${esc(o.titulo)}</b><br><span class="soft small">${esc(extra || onde(o))}</span>${extra ? '' : barra(o)}</span>${ic('seta')}</a></li>`;
const rosto = () => S.foto ? `<img alt="" src="${esc(S.foto)}">` : S.nome ? esc(S.nome[0].toUpperCase()) : ic('pessoa');
const quantas = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const prateleira = l => `<div class="estante">${l.map(o => `<a href="#obra-${esc(o.id)}">${capa(o)}<span class="n">${esc(o.titulo)}</span><span class="soft small">${esc(o.tipo)} · ${esc(onde(o))}</span></a>`).join('')}</div>`;
const cartaoPasta = p => { const l = obrasDa(p.id); return `<a class="pasta" href="#pasta-${esc(p.id)}"><span class="leque">${l.slice(0, 3).map(capa).join('') || ic('pasta')}</span><b>${esc(p.nome)}</b><span class="soft small">${quantas(l.length, 'obra', 'obras')}</span></a>`; };
let giro = 0;

const T = {
  inicio() {
    const l = lendo(), o = l[0], h = new Date().getHours();
    const oi = (h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + (S.nome ? `, ${esc(S.nome)}` : '');
    const antigas = S.notas.filter(n => Date.now() - n.em > 3 * 864e5 && obra(n.obra)), m = antigas[new Date().getDate() % (antigas.length || 1)];
    const quero = S.obras.filter(x => x.status === 'quero'), pausa = S.obras.filter(x => x.status === 'pausado');
    let q = '';
    if (o) { const ps = perguntas(o, o.atual), p = ps[giro % ps.length];
      q = `<section class="sec"><div class="pergunta"><p class="origem">${esc(p.origem)}</p><p class="q">${esc(p.q)}</p><div class="acoes"><button class="btn" data-a="responder" data-id="${esc(o.id)}" data-i="${giro % ps.length}">Escrever</button><button class="btn txt" style="color:inherit" data-a="girar">Outra pergunta</button></div></div></section>`; }
    const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    return `<div class="wrap"><div class="top"><div class="logo">${LOGO}<span>Companheiro<br>de leitura</span></div><a class="avatar" href="#perfil" aria-label="Perfil">${rosto()}</a></div>
      ${o ? `<section class="cartaz lendo"><div><p class="pilula">Você está lendo</p><h1>${esc(o.titulo)}</h1><p class="soft">${esc(o.autor)}</p><p style="margin-top:10px">${esc(onde(o))}</p><button class="btn claro-b" data-a="progresso" data-id="${esc(o.id)}">Avancei na leitura</button></div><a href="#obra-${esc(o.id)}" aria-label="Abrir ${esc(o.titulo)}">${capa(o)}</a></section>`
        : `<section class="cartaz"><div><p class="pilula">${oi}</p><h1>${S.obras.length ? 'Qual será a próxima leitura?' : 'O que você está lendo?'}</h1><p class="soft">Compreenda, questione e leve algo com você depois de fechar o livro.</p><button class="btn claro-b" data-a="nova">Cadastrar uma obra</button></div>${LIVRO}</section>`}
    ${modoApp && !instalado && !S.bemvindo ? `<section class="sec"><div class="aviso"><p><b>Vai usar no celular?</b> Adicione à tela inicial antes de começar. Assim suas anotações já nascem no aplicativo instalado.</p><div class="acoes"><a class="btn leve" href="#perfil">Ver como</a><button class="btn txt" data-a="entendi">Agora não</button></div></div></section>` : ''}
    <div class="colunas"><div>${q}
    ${!S.obras.length ? `<section class="sec"><h2>Comece por aqui</h2><div class="blocos">${[['Livro', 'aberto', 'Livro'], ['HQ', 'balao', 'HQ'], ['Mangá', 'quadros', 'Mangá'], ['Bíblia ou estudo religioso', 'biblia', 'Bíblia']].map(([t, i, n]) => `<button data-a="nova" data-tipo="${t}">${ic(i)}${n}</button>`).join('')}</div></section>` : ''}
    ${m ? `<section class="sec"><h2>Um pensamento seu para reler</h2>${notaHTML(m)}<p class="soft small" style="margin-top:8px">${data(m.em)}</p></section>` : ''}</div><div>
    ${!S.obras.length ? `<section class="sec"><h2>Como funciona</h2><ol class="passos"><li>${ic('livros')}<p><b>Cadastre o que está lendo</b><br>E conte, se quiser, o que espera da leitura.</p></li><li>${ic('diario')}<p><b>Registre quando avançar</b><br>Você recebe uma pergunta. Responda, troque ou pule.</p></li><li>${ic('trilha')}<p><b>Veja o que mudou</b><br>No fim, compare suas impressões de antes e depois.</p></li></ol></section>` : ''}
    ${l.length > 1 || pausa.length ? `<section class="sec"><h2>Continue lendo</h2><ul class="linhas">${l.slice(1).map(x => linha(x)).join('')}${pausa.map(x => linha(x, `Em pausa, sem pressa. ${onde(x)}`)).join('')}</ul></section>` : ''}
    ${quero.length ? `<section class="sec"><h2>À sua espera</h2><ul class="linhas">${quero.slice(0, 3).map(x => linha(x, x.autor || 'Quero ler')).join('')}</ul></section>` : ''}</div></div></div>`;
  },

  biblioteca() {
    const f = F.status, t = limpo(F.busca), n = k => S.obras.filter(o => o.status === k).length;
    const l = S.obras.filter(o => (!f || o.status === f) && (!t || limpo(o.titulo + ' ' + o.autor + ' ' + o.tipo + ' ' + o.genero).includes(t))).sort((a, b) => b.mexido - a.mexido);
    return `<div class="wrap"><div class="top"><h1>Minha biblioteca</h1><button class="avatar" style="display:grid" data-a="nova" aria-label="Cadastrar obra">${ic('mais')}</button></div>
    ${S.obras.length || S.pastas.length ? `<h2 class="rot">Pastas</h2><div class="pastas">${S.pastas.map(cartaoPasta).join('')}<button class="pasta" data-a="novaPasta"><span class="leque nova">${ic('mais')}</span><b>Nova pasta</b><span class="soft small">${S.pastas.length ? 'Criar outra' : 'Ex.: Lidos em 2025'}</span></button></div><h2 class="rot">Obras</h2>` : ''}
    <input type="search" id="busca-obra" data-f="busca" placeholder="Buscar por título, autor ou tipo" aria-label="Buscar na biblioteca" value="${esc(F.busca)}">
    <div class="chips" style="margin-top:14px">${[['', `Todas ${S.obras.length}`], ...Object.entries(STATUS).map(([k, v]) => [k, `${v} ${n(k)}`])].map(([k, v]) => `<button class="chip" data-a="filtro" data-k="status" data-v="${k}" aria-pressed="${f === k}">${v}</button>`).join('')}</div>
    <div id="lista" class="sec" style="margin-top:26px">${l.length ? prateleira(l)
      : `<div class="vazio"><h2>${S.obras.length ? 'Nada por aqui' : 'Sua estante está vazia'}</h2><p class="soft">${S.obras.length ? 'Nenhuma obra combina com essa busca ou esse status.' : 'Cadastre a primeira obra para começar.'}</p><button class="btn" data-a="nova">Cadastrar uma obra</button></div>`}</div></div>`;
  },

  pasta(id) {
    const p = pasta(id); if (!p) return perdido('Pasta não encontrada');
    const l = obrasDa(id), ids = new Set(l.map(o => o.id)), ns = S.notas.filter(n => ids.has(n.obra)).sort((a, b) => a.em - b.em), aba = F.aba === 'notas' ? 'notas' : 'obras';
    return `<div class="wrap"><div class="top" style="padding-bottom:4px"><a class="voltar" href="#biblioteca">${ic('volta')}Biblioteca</a><button class="btn txt" data-a="editarPasta" data-id="${esc(id)}">Editar</button></div>
    <h1 class="nome-pasta">${esc(p.nome)}</h1><p class="soft">${quantas(l.length, 'obra', 'obras')} e ${quantas(ns.length, 'anotação', 'anotações')}</p>
    <div class="abas" role="tablist">${[['obras', 'Obras'], ['notas', 'Anotações']].map(([k, v]) => `<button role="tab" aria-selected="${aba === k}" data-a="aba" data-v="${k}">${v}</button>`).join('')}</div>
    <div style="margin-top:26px">${aba === 'notas' ? (ns.map((n, i) => (i && data(ns[i - 1].em) === data(n.em) ? '' : `<h3 style="margin-top:26px;font-style:italic;font-weight:500">${data(n.em)}</h3>`) + notaHTML(n)).join('') || `<div class="vazio"><h2>Nenhuma anotação ainda</h2><p class="soft">O que você anotar nas obras desta pasta aparece aqui, em ordem cronológica.</p></div>`)
      : l.length ? prateleira(l) + `<div class="acoes" style="margin-top:28px"><button class="btn leve" data-a="editarPasta" data-id="${esc(id)}">Escolher obras</button><button class="btn txt" data-a="nova" data-pasta="${esc(id)}">Cadastrar uma obra aqui</button></div>`
      : `<div class="vazio"><h2>Pasta vazia</h2><p class="soft">Coloque aqui obras que já estão na biblioteca ou cadastre uma nova.</p><div class="acoes">${S.obras.length ? `<button class="btn" data-a="editarPasta" data-id="${esc(id)}">Escolher obras</button>` : ''}<button class="btn ${S.obras.length ? 'txt' : ''}" data-a="nova" data-pasta="${esc(id)}">Cadastrar uma obra aqui</button></div></div>`}</div></div>`;
  },

  diario() {
    const t = limpo(F.texto), l = S.notas.filter(n => obra(n.obra) && (!F.tipo || n.tipo === F.tipo) && (!F.obra || n.obra === F.obra) && (!t || limpo(n.texto + ' ' + n.p).includes(t))).sort((a, b) => F.obra ? a.em - b.em : b.em - a.em);
    const dias = []; l.forEach(n => { const d = data(n.em, true); if (!dias.length || dias.at(-1)[0] !== d) dias.push([d, []]); dias.at(-1)[1].push(n); });
    return `<div class="wrap" style="max-width:760px"><div class="top"><h1>Diário</h1><button class="btn" data-a="escrever">Escrever</button></div>
    <div class="dois"><select id="d-obra" data-f="obra" aria-label="Filtrar por obra"><option value="">Todas as obras</option>${S.obras.map(o => `<option value="${esc(o.id)}" ${F.obra === o.id ? 'selected' : ''}>${esc(o.titulo)}</option>`).join('')}</select><input type="search" id="busca-nota" data-f="texto" placeholder="Buscar" aria-label="Buscar no diário" value="${esc(F.texto)}"></div>
    <div class="chips" style="margin-top:12px">${[['', 'Tudo'], ...Object.entries(NOTAS_CURTAS)].map(([k, v]) => `<button class="chip" data-a="filtro" data-k="tipo" data-v="${k}" aria-pressed="${F.tipo === k}">${v}</button>`).join('')}</div>
    <div id="lista">${F.obra && l.length ? '<p class="soft small" style="margin-top:18px">Em ordem cronológica, do primeiro registro ao mais recente.</p>' : ''}${dias.map(([d, ns]) => `<section class="dia"><h2>${d}</h2>${ns.map(n => notaHTML(n)).join('')}</section>`).join('') || `<div class="vazio"><h2>Página em branco</h2><p class="soft">Guarde uma frase, uma dúvida ou uma ideia solta. Não precisa ser importante.</p><button class="btn" data-a="escrever">Escrever no diário</button></div>`}</div></div>`;
  },

  jornada() {
    const l = [...lendo(), ...S.obras.filter(o => o.status === 'pausado')], c = S.obras.filter(o => o.status === 'concluido').sort((a, b) => b.fim - a.fim);
    return `<div class="wrap"><div class="top"><h1>Jornada</h1></div><p class="soft" style="max-width:56ch">O caminho de cada leitura e o que você deixou anotado nele. Toque em um ponto para ver as anotações.</p>
    <section class="sec">${l.map(o => `<div class="trilha"><a href="#obra-${esc(o.id)}" style="color:inherit;text-decoration:none"><h2>${esc(o.titulo)}</h2><p class="soft">${o.status === 'pausado' ? 'Em pausa · ' : ''}${esc(onde(o))}</p></a>${trilha(o)}</div>`).join('') || `<div class="vazio"><h2>Nenhuma leitura em andamento</h2><button class="btn" data-a="nova">Cadastrar uma obra</button></div>`}</section>
    ${c.length ? `<section class="sec"><h2>O que mudou em você</h2>${c.map(o => `<a class="linha" href="#memoria-${esc(o.id)}">${capa(o)}<span><b style="font:600 17px/1.25 var(--serif)">${esc(o.titulo)}</b><br><span class="soft small">${o.finais ? 'Primeiras impressões e impressões finais' : 'Escreva suas impressões finais'}</span></span>${ic('seta')}</a>`).join('')}</section>` : ''}</div>`;
  },

  perfil() {
    return `<div class="wrap" style="max-width:760px"><div class="top"><h1>Perfil</h1></div><div class="grade">
    <div class="retrato"><span class="avatar">${rosto()}</span><div class="acoes"><label class="btn leve arquivo">${S.foto ? 'Trocar foto' : 'Escolher foto'}<input type="file" id="p-foto" accept="image/*"></label>${S.foto ? '<button class="btn txt" data-a="semFoto">Remover</button>' : ''}</div></div>
    <label class="c">Que nome quer ver por aqui?<input type="text" id="p-nome" maxlength="40" value="${esc(S.nome)}" placeholder="Seu nome ou apelido"></label>
    <fieldset class="c" style="border:0;margin:0;padding:0"><legend style="margin-bottom:8px">Quando registrar um avanço, quero que o aplicativo</legend><div class="chips quebra">${[['sempre', 'Ofereça uma pergunta'], ['pedir', 'Só registre em silêncio']].map(([k, v]) => `<button class="chip" data-a="convites" data-v="${k}" aria-pressed="${S.convites === k}">${v}</button>`).join('')}</div><small>As perguntas são sempre opcionais. Você pode chamá-las na página de cada obra.</small></fieldset></div>
    <section class="sec"><h2>Na tela inicial do celular</h2><p><b>iPhone:</b> abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.</p><p style="margin-top:8px"><b>Android:</b> abra no Chrome, toque no menu e em “Adicionar à tela inicial” ou “Instalar aplicativo”.</p></section>
    <section class="sec"><h2>Sobre esta versão</h2><p>É um protótipo. As perguntas são universais, por tipo de material ou baseadas no que você conta sobre a obra. Ainda não há busca de livros na internet, inteligência artificial, conta de usuário nem sincronização entre aparelhos.</p></section>
    <section class="sec"><h2>Seus dados</h2><p>${persiste ? 'Tudo fica guardado neste navegador, neste aparelho. Limpar os dados do navegador apaga suas anotações.' : '<b>Este navegador não deixou guardar dados.</b> O que você escrever some ao fechar a página. Copie seus dados antes de sair.'}</p><div class="acoes" style="margin-top:14px"><button class="btn leve" data-a="copiar">Copiar meus dados</button><button class="btn leve" data-a="restaurar">Restaurar uma cópia</button></div><div class="acoes" style="margin-top:6px"><button class="btn txt" data-a="zerar">Apagar tudo</button></div></section></div>`;
  },

  obra(id) {
    const o = obra(id); if (!o) return perdido();
    const ns = notasDe(id), ab = F.aba;
    const abas = [['leitura', 'Leitura'], ['diario', `Diário ${ns.length}`], ['sobre', 'Sobre a obra']];
    return `<div class="hero"><div class="wrap"><div class="top" style="padding-bottom:8px"><a class="voltar" href="#biblioteca">${ic('volta')}Biblioteca</a><button class="btn txt" style="color:inherit" data-a="editar" data-id="${esc(id)}">Editar</button></div>
    <div class="obra-topo">${capa(o)}<div><h1 style="font-size:28px">${esc(o.titulo)}</h1><p class="soft" style="margin-top:6px">${esc(o.autor)}</p><p style="margin-top:10px" class="small">${esc([o.tipo, o.formato].filter(Boolean).join(' · '))}</p><p style="margin-top:10px">${esc(onde(o))}</p>${barra(o)}</div></div></div></div>
    <div class="wrap"><div class="acoes" style="margin-top:20px">${o.status === 'concluido' ? `<a class="btn" href="#memoria-${esc(id)}">Ver antes e depois</a>` : o.status === 'quero' ? `<button class="btn" data-a="comecar" data-id="${esc(id)}">Começar a ler</button>` : o.status === 'lendo' ? `<button class="btn" data-a="progresso" data-id="${esc(id)}">Avancei na leitura</button>` : `<button class="btn" data-a="retomar" data-id="${esc(id)}">Retomar</button>`}<button class="btn leve" data-a="escrever" data-id="${esc(id)}">Anotar</button></div>
    <div class="abas" role="tablist">${abas.map(([k, v]) => `<button role="tab" aria-selected="${ab === k}" data-a="aba" data-v="${k}">${v}</button>`).join('')}</div>
    <div style="margin-top:26px">${ab === 'diario' ? (ns.length ? `<p class="soft small">Em ordem cronológica.</p>` + ns.map((n, i) => (i && data(ns[i - 1].em) === data(n.em) ? '' : `<h3 style="margin-top:26px;font-style:italic;font-weight:500">${data(n.em)}</h3>`) + notaHTML(n, false)).join('') : `<div class="vazio"><h2>Nenhuma anotação ainda</h2><p class="soft">Frases, dúvidas e interpretações desta obra aparecem aqui.</p></div>`)
      : ab === 'sobre' ? sobre(o) : leitura(o)}</div></div>`;
  },

  memoria(id) {
    const o = obra(id); if (!o) return perdido();
    const a = o.iniciais?.r || [], f = o.finais?.r || [], pares = [['O que você esperava', a[0], f[0]], ['Como via o tema', a[2], f[1]], ['Por que começou e o que leva', a[1], f[4]]];
    const resto = [[FINAIS[2], f[2]], [FINAIS[3], f[3]]].filter(x => x[1]), ns = notasDe(id);
    return `<div class="hero"><div class="wrap"><div class="top" style="padding-bottom:8px"><a class="voltar" href="#obra-${esc(id)}">${ic('volta')}Voltar à obra</a></div><div class="obra-topo">${capa(o)}<div><h1 style="font-size:30px">Antes e depois</h1><p class="soft" style="margin-top:8px">${esc(o.titulo)}</p>${o.inicio && o.fim ? `<p class="small" style="margin-top:10px">${data(o.inicio) === data(o.fim) ? data(o.fim) : `${data(o.inicio)} a ${data(o.fim).toLowerCase()}`}</p>` : ''}</div></div></div></div>
    <div class="wrap"><section class="sec">${pares.filter(p => p[1] || p[2]).map(([t, x, y]) => `<div class="par"><h3>${t}</h3><div class="ad"><div class="antes"><b>Antes</b>${esc(x || 'Você não respondeu no começo.')}</div><div class="depois"><b>Depois</b>${esc(y || 'Ainda sem resposta.')}</div></div></div>`).join('') || `<div class="vazio"><h2>Ainda não há impressões</h2><p class="soft">Conte como a leitura terminou para você.</p></div>`}
    ${resto.map(([q, r]) => `<div class="par"><h3>${q}</h3><p style="font:400 17px/1.6 var(--serif);max-width:62ch;white-space:pre-line">${esc(r)}</p></div>`).join('')}</section>
    <div class="acoes" style="margin-top:14px"><button class="btn ${o.finais ? 'leve' : ''}" data-a="finais" data-id="${esc(id)}">${o.finais ? 'Rever minhas respostas' : 'Escrever impressões finais'}</button></div>
    ${ns.length ? `<section class="sec"><h2>O que você anotou no caminho</h2>${ns.map(n => notaHTML(n, false)).join('')}</section>` : ''}</div>`;
  },
};
const perdido = (t = 'Obra não encontrada') => `<div class="wrap"><div class="vazio" style="padding-top:80px"><h1>${t}</h1><a class="btn" href="#biblioteca">Ir para a biblioteca</a></div></div>`;

function trilha(o) {
  const ns = notasDe(o.id), tot = o.unidade === 'porcento' ? 100 : o.total;
  if (o.unidade === 'livre' || !tot) return `<p class="soft small" style="margin-top:10px">${ns.length} ${ns.length === 1 ? 'anotação' : 'anotações'} no caminho.</p>`;
  if (tot <= 24) return `<div class="nos">${Array.from({ length: tot }, (_, i) => { const n = i + 1, k = ns.filter(x => x.parte === n).length;
    return `<button class="${n <= o.atual ? 'lido' : ''} ${n === o.atual ? 'aqui' : ''}" data-a="ponto" data-id="${esc(o.id)}" data-n="${n}" aria-label="${esc(parteNome(o, n))}, ${k} ${k === 1 ? 'anotação' : 'anotações'}"><span class="p">${n}</span>${k ? `<span>${k} ${k === 1 ? 'nota' : 'notas'}</span>` : ''}</button>`; }).join('')}</div>`;
  const pts = [...new Set(ns.map(n => n.parte).filter(Boolean))];
  return `<div class="regua claro">${barra(o)}${pts.map(p => `<button style="left:${Math.min(98, Math.max(2, p / tot * 100))}%" data-a="ponto" data-id="${esc(o.id)}" data-n="${p}" aria-label="Anotações em ${esc(parteNome(o, p))}"></button>`).join('')}</div>`;
}
const pastasDa = o => `<section class="sec"><h2>Pastas</h2><div class="chips quebra">${S.pastas.map(p => `<button class="chip" data-a="naPasta" data-id="${esc(o.id)}" data-v="${esc(p.id)}" aria-pressed="${o.pastas.includes(p.id)}">${esc(p.nome)}</button>`).join('')}<button class="chip" data-a="novaPasta" data-obra="${esc(o.id)}">${ic('mais')}Nova pasta</button></div></section>`;
function leitura(o) {
  if (o.status === 'quero') return `<p style="max-width:56ch">Quando começar, você pode registrar o que espera desta leitura. No fim, o aplicativo devolve essas respostas para você comparar.</p>${pastasDa(o)}`;
  const ps = perguntas(o, o.atual), i = giro % ps.length, p = ps[i], ini = o.iniciais?.r.some(Boolean);
  return `<div class="colunas"><div>${o.status === 'concluido' ? '' : `<div class="pergunta"><p class="origem">${esc(p.origem)}</p><p class="q">${esc(p.q)}</p><div class="acoes"><button class="btn" data-a="responder" data-id="${esc(o.id)}" data-i="${i}">Escrever</button><button class="btn txt" style="color:inherit" data-a="girar">Outra pergunta</button></div></div>`}
  <section class="sec"><h2>Caminho</h2>${trilha(o)}</section></div>
  <div><section class="sec"><h2>Primeiras impressões</h2>${ini ? `<ul class="fatos">${INICIAIS.map((q, i) => o.iniciais.r[i] ? `<li><span class="soft small">${q}</span><p style="font:400 17px/1.55 var(--serif);white-space:pre-line">${esc(o.iniciais.r[i])}</p></li>` : '').join('')}</ul>` : `<p class="soft">Você ainda não registrou o que espera desta obra.</p>`}<button class="btn txt" style="padding-inline:0" data-a="iniciais" data-id="${esc(o.id)}">${ini ? 'Editar' : 'Registrar agora'}</button></section>
  <section class="sec"><h2>Situação da leitura</h2><div class="chips quebra">${Object.entries(STATUS).map(([k, v]) => `<button class="chip" data-a="status" data-id="${esc(o.id)}" data-v="${k}" aria-pressed="${o.status === k}">${v}</button>`).join('')}</div></section>
  ${pastasDa(o)}</div></div>`;
}
function sobre(o) {
  const ficha = [['Categoria ou gênero', o.genero], ['Editora', o.editora], ['Edição, volume ou número', o.edicao], ['Idioma', o.idioma], ['Formato', o.formato]].filter(x => x[1]);
  return `<div class="colunas"><div>${ficha.length ? `<ul class="fatos">${ficha.map(([k, v]) => `<li><span class="soft small">${k}</span><br>${esc(v)}</li>`).join('')}</ul>` : ''}</div>
  <div class="aviso">${o.contexto || o.temas ? `<h2>O que você contou</h2>${o.temas ? `<p><b>Temas:</b> ${esc(o.temas)}</p>` : ''}${o.contexto ? `<p style="white-space:pre-line">${esc(o.contexto)}</p>` : ''}` : `<h2>Conte mais sobre a obra</h2><p>Com os temas ou os nomes das partes, as perguntas ficam mais próximas do que você lê.</p>`}<button class="btn leve" data-a="editar" data-id="${esc(o.id)}">${o.contexto || o.temas ? 'Editar' : 'Contar mais'}</button></div></div>`;
}

/* ---------- navegação ---------- */
const F = { status: '', busca: '', tipo: '', obra: '', texto: '', aba: 'leitura' };
const modoApp = !!$('link[rel=manifest]');
let rota = '';
function lerRota() { const h = location.hash.slice(1) || 'inicio', m = h.match(/^(obra|memoria|pasta)-(.+)$/); return m ? [m[1], m[2]] : [T[h] && !['obra', 'memoria', 'pasta'].includes(h) ? h : 'inicio']; }
function desenha(topo) {
  const [t, id] = lerRota(), v = $('#view'), nova = rota !== t + id;
  if (nova) { giro = 0; F.aba = 'leitura'; rota = t + id; }
  v.innerHTML = `<div class="${nova ? 'entra' : ''}">${T[t](id)}</div>`;
  const at = { obra: 'biblioteca', pasta: 'biblioteca', memoria: 'jornada' }[t] || t;
  $('#nav').innerHTML = `<div class="marca logo">${LOGO}<span>Companheiro<br>de leitura</span></div>` + [['inicio', 'casa', 'Início'], ['biblioteca', 'livros', 'Biblioteca'], 0, ['diario', 'diario', 'Diário'], ['jornada', 'trilha', 'Jornada'], ['perfil', 'pessoa', 'Perfil']].map(x => x ? `<a class="${x[0]}" href="#${x[0]}" ${at === x[0] ? 'aria-current="page"' : ''}>${x[0] === 'perfil' && S.foto ? `<img class="mini" alt="" src="${esc(S.foto)}">` : ic(x[1])}${x[2]}</a>` : `<button data-a="registrar"><span>${ic('mais')}</span>Registrar</button>`).join('');
  if (nova || topo) scrollTo(0, 0);
}
addEventListener('hashchange', () => { if (folha.open) folha.close(); if (Date.now() - avisoEm > 150) $('#toast').innerHTML = ''; desenha(); $('#view').focus({ preventScroll: true }); });
function ir(h) { if (location.hash === '#' + h) desenha(true); else location.hash = h; }

/* ---------- aviso rápido ---------- */
let tt, avisoEm = 0;
function avisa(msg, desfaz) {
  avisoEm = Date.now();
  // dentro de um <dialog> modal, o aviso precisa morar nele para ficar visível
  (folha.open ? folha : document.body).append($('#toast'));
  $('#toast').innerHTML = `<div><span>${esc(msg)}</span>${desfaz ? '<button>Desfazer</button>' : ''}</div>`;
  if (desfaz) $('#toast button').onclick = () => { desfaz(); $('#toast').innerHTML = ''; };
  clearTimeout(tt); tt = setTimeout(() => $('#toast').innerHTML = '', desfaz ? 7000 : 3200);
}
function guarda(msg, antes) {
  const ok = salvar(); desenha();
  avisa(ok ? msg : 'Não foi possível guardar neste navegador. Copie seus dados no Perfil.', antes && ok ? () => { S = antes; salvar(); desenha(); } : null);
}
const foto = () => structuredClone(S);

/* ---------- folhas ---------- */
const folha = $('#sheet');
let atualFolha = null; // {nome, arg} para restaurar depois de uma atualização da página
let rasc = {}; try { rasc = JSON.parse(localStorage.getItem(RASC)) || {}; } catch {}
const chaveF = () => atualFolha && atualFolha.nome + ':' + JSON.stringify(atualFolha.arg ?? '');
function guardaRasc() { try { localStorage.setItem(RASC, JSON.stringify(rasc)); } catch {} }
function limpaRasc() { delete rasc[chaveF()]; guardaRasc(); }
function abre(nome, arg) {
  const r = FOLHAS[nome](arg || {}); if (!r) return;
  atualFolha = { nome, arg: arg || {} };
  document.body.append($('#toast'));
  folha.innerHTML = `<form class="folha" novalidate autocomplete="off"><header><h2 id="sheet-t">${r.t}</h2><button type="button" class="fechar" data-a="fechar" aria-label="Fechar">${ic('x')}</button></header>${r.h}</form>`;
  const f = $('form', folha), d = rasc[chaveF()];
  if (d) for (const [i, v] of Object.entries(d)) { const e = document.getElementById(i); if (e && folha.contains(e)) { if (typeof v === 'boolean') e.checked = v; else e.value = v; } }
  f.addEventListener('input', () => {
    const o = {}; $$('input[id]:not([type=file]),textarea[id],select[id]', f).forEach(e => o[e.id] = /radio|checkbox/.test(e.type) ? e.checked : e.value);
    rasc[chaveF()] = o; guardaRasc();
  });
  f.addEventListener('submit', e => { e.preventDefault(); r.ok?.(id => (document.getElementById(id)?.value || '').trim()); });
  r.pronto?.(f);
  if (!folha.open) folha.showModal();
  folha.scrollTop = 0;
}
const fecha = () => { limpaRasc(); folha.close(); };
folha.addEventListener('close', () => {
  // rascunho de texto novo fica guardado; edição e avanço cancelados não
  if (atualFolha && (atualFolha.nome === 'progresso' || atualFolha.arg.nota || (['obra', 'pasta'].includes(atualFolha.nome) && atualFolha.arg.id))) limpaRasc();
  atualFolha = null; document.body.append($('#toast')); });
folha.addEventListener('click', e => { if (e.target === folha) folha.close(); });

const escolheObra = (id, sel) => `<label class="c">Obra<select id="${id}">${S.obras.slice().sort((a, b) => b.mexido - a.mexido).map(o => `<option value="${esc(o.id)}" ${o.id === sel ? 'selected' : ''}>${esc(o.titulo)}</option>`).join('')}</select></label>`;
const tiposNota = sel => `<label class="c">Que tipo de registro é este?<select id="n-tipo">${Object.entries(NOTAS).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
const radios = (nome, l, sel) => `<div class="chips quebra">${l.map(([k, v], i) => `<label class="chip"><input type="radio" id="${nome}-${i}" name="${nome}" value="${esc(k)}" ${k === sel ? 'checked' : ''}>${esc(v)}</label>`).join('')}</div>`;
const marcado = n => $(`input[name="${n}"]:checked`, folha)?.value;

function depoisDe(o) { // chegou ao fim? oferece a conclusão, sem impor
  if (o.status === 'lendo' && pct(o) === 100) abre('fim', { id: o.id }); else folha.close();
}

const capaNova = () => { const n = S.obras.length; return { arte: ['folhas', 'mar', 'lua', 'arcos', 'luz', 'quadros', 'ressaca', 'corredor'][n % 8], cor: [2, 5, 3, 4, 6, 0, 1][n % 7] }; };
const UNID = { 'HQ': 'edicao', 'Mangá': 'volume', 'Bíblia ou estudo religioso': 'passagem' };
const FOLHAS = {
  registrar() {
    const l = lendo();
    return { t: 'O que você quer registrar?', h: `<ul class="linhas">${l.map(o => `<li><button type="button" class="linha claro" data-a="progresso" data-id="${esc(o.id)}">${capa(o)}<span><b>Avancei em ${esc(o.titulo)}</b><br><span class="soft small">${esc(onde(o))}</span></span>${ic('seta')}</button></li>`).join('')}</ul><div class="pe">${S.obras.length ? '<button type="button" class="btn leve cheio" data-a="escrever">Escrever no diário</button>' : ''}<button type="button" class="btn leve cheio" data-a="nova">Cadastrar uma obra</button></div>` };
  },

  progresso({ id }) {
    const o = obra(id); if (!o) return;
    let sel = o.atual; const u = un(o);
    const corpo = o.unidade === 'livre' ? `<label class="c">Onde você parou?<input type="text" id="pr-local" maxlength="80" placeholder="Um título, uma cena, uma página"><small>Opcional.</small></label>`
      : o.unidade === 'porcento' ? `<label class="c"><span>Já li <output id="pr-out">${o.atual}</output>%</span><input type="range" id="pr-n" min="0" max="100" value="${o.atual}"></label>`
      : o.partes.length ? `<p class="soft">Toque na última parte que você terminou.</p><ul class="partes">${o.partes.map((p, i) => `<li><button type="button" data-p="${i + 1}" aria-pressed="${i < o.atual}"><span class="bola">${ic('ok')}</span><span>${esc(p)}</span></button></li>`).join('')}</ul>`
      : `<p class="soft" style="margin-bottom:14px">Até qual ${u[0]} você leu?</p><div class="passo"><button type="button" data-d="-1" aria-label="Diminuir">${ic('menos')}</button><input type="number" id="pr-n" inputmode="numeric" min="0" ${o.total ? `max="${o.total}"` : ''} value="${Math.min(o.atual + 1, o.total || 1e6)}" aria-label="${u[0]}"><button type="button" data-d="1" aria-label="Aumentar">${ic('mais')}</button></div>${o.total ? `<p class="soft" style="text-align:center;margin-top:8px">de ${o.total} ${u[1]}</p>` : ''}`;
    return { t: esc(o.titulo), h: `${corpo}<div class="pe"><button class="btn cheio">Registrar</button></div>`,
      pronto(f) {
        const n = $('#pr-n', f), out = $('#pr-out', f);
        if (out) { out.value = n.value; n.addEventListener('input', () => out.value = n.value); }
        $$('[data-d]', f).forEach(b => b.onclick = () => { n.value = Math.max(0, Math.min(o.total || 1e6, (+n.value || 0) + +b.dataset.d)); n.dispatchEvent(new Event('input', { bubbles: true })); });
        $$('[data-p]', f).forEach(b => b.onclick = () => { const v = +b.dataset.p; sel = sel === v ? v - 1 : v; $$('[data-p]', f).forEach(x => x.setAttribute('aria-pressed', +x.dataset.p <= sel)); });
      },
      ok(v) {
        const antes = foto(), a0 = o.atual;
        o.atual = o.unidade === 'livre' ? o.atual + 1 : o.partes.length ? sel : Math.max(0, Math.min(o.unidade === 'porcento' ? 100 : o.total || 1e6, Math.round(+v('pr-n')) || 0));
        const local = o.unidade === 'livre' ? v('pr-local') : '';
        o.mexido = Date.now(); limpaRasc(); guarda('Avanço registrado', antes);
        if (o.atual > a0 && S.convites === 'sempre') { giro = 0; abre('reflexao', { id, i: 0, parte: o.atual, local, depois: true }); }
        else depoisDe(o);
      } };
  },

  reflexao({ id, i = 0, parte, local = '', depois }) {
    const o = obra(id); if (!o) return;
    parte ??= o.atual; const ps = perguntas(o, parte), p = ps[i % ps.length];
    return { t: parte ? esc(parteNome(o, parte, true)) : 'Uma pergunta', h: `${depois ? '<p class="soft" style="margin-bottom:12px">Avanço registrado. Quer pensar um pouco sobre o que leu?</p>' : ''}<div class="pergunta"><p class="origem">${esc(p.origem)}</p><p class="q" style="margin-bottom:6px">${esc(p.q)}</p><button type="button" class="btn txt" style="color:inherit;padding-inline:0;text-decoration:underline;text-underline-offset:4px" id="outra">Outra pergunta</button></div>
      <label class="c" style="margin-top:18px">Sua resposta<textarea id="r-texto" placeholder="Escreva do seu jeito, sem certo ou errado."></textarea></label>
      <div class="pe"><button class="btn cheio">Guardar no diário</button><button type="button" class="btn txt cheio" id="livre">Escrever livremente, sem pergunta</button><button type="button" class="btn txt cheio" id="pula" style="color:inherit">Agora não</button></div>`,
      pronto(f) {
        $('#outra', f).onclick = () => { const t = $('#r-texto', f).value; limpaRasc(); abre('reflexao', { id, i: i + 1, parte, local, depois }); $('#r-texto').value = t; };
        $('#livre', f).onclick = () => { const t = $('#r-texto', f).value; limpaRasc(); abre('escrever', { obra: id, parte, local, depois }); if (t) $('#n-texto').value = t; };
        $('#pula', f).onclick = () => { limpaRasc(); depois ? depoisDe(o) : folha.close(); };
      },
      ok(v) {
        const texto = v('r-texto'); if (!texto) { $('#r-texto').focus(); return avisa('Escreva algo ou toque em “Agora não”.'); }
        const antes = foto(); S.notas.push({ id: novoId('n'), obra: id, tipo: p.tipo, parte: parte || 0, local, em: Date.now(), p: p.q, texto });
        limpaRasc(); giro = 0; if (depois) depoisDe(o); else folha.close(); guarda('Guardado no diário', antes);
      } };
  },

  escrever({ obra: oid, parte, local = '', nota, depois }) {
    if (!S.obras.length) { avisa('Cadastre uma obra primeiro.'); return; }
    const n = nota && S.notas.find(x => x.id === nota), o0 = obra(n?.obra || oid) || lendo()[0] || S.obras[0];
    const campoParte = o => o.unidade === 'livre' ? '' : `<label class="c">${o.unidade === 'porcento' ? 'Em que ponto (%)' : un(o)[0][0].toUpperCase() + un(o)[0].slice(1)}<input type="number" id="n-parte" min="0" inputmode="numeric" value="${(n ? n.parte : parte ?? o.atual) || ''}"></label>`;
    return { t: n ? 'Sua anotação' : 'Escrever no diário', h: `<div class="grade">${n?.p ? `<p style="font:italic 400 17px/1.5 var(--serif)">${esc(n.p)}</p>` : ''}
      <label class="c">Texto<textarea id="n-texto" style="min-height:170px" placeholder="Uma frase, uma dúvida, uma lembrança...">${esc(n?.texto)}</textarea></label>${tiposNota(n?.tipo || 'reflexao')}${escolheObra('n-obra', o0.id)}
      <div class="dois"><div id="cp">${campoParte(o0)}</div><label class="c">Página ou trecho<input type="text" id="n-local" maxlength="80" placeholder="Opcional" value="${esc(n ? n.local : local)}"></label></div></div>
      <div class="pe"><button class="btn cheio">Guardar</button>${n ? '<button type="button" class="btn txt cheio" id="apaga">Apagar anotação</button>' : ''}</div>`,
      pronto(f) {
        const s = $('#n-obra', f); s.addEventListener('change', () => { $('#cp', f).innerHTML = campoParte(obra(s.value)); if (s.value !== o0.id) { const e = $('#n-parte', f); if (e) e.value = obra(s.value).atual || ''; } });
        if (n) $('#apaga', f).onclick = () => { const antes = foto(); S.notas = S.notas.filter(x => x.id !== n.id); fecha(); guarda('Anotação apagada', antes); };
      },
      ok(v) {
        const texto = v('n-texto'); if (!texto) { $('#n-texto').focus(); return avisa('A página ainda está em branco.'); }
        const antes = foto(), d = { obra: v('n-obra'), tipo: v('n-tipo'), parte: Math.max(0, Math.round(+v('n-parte')) || 0), local: v('n-local'), texto };
        if (n) Object.assign(n, d); else S.notas.push({ id: novoId('n'), em: Date.now(), p: '', ...d });
        const o = obra(d.obra); limpaRasc(); if (depois && o) depoisDe(o); else folha.close(); guarda('Guardado no diário', antes);
      } };
  },

  iniciais({ id }) {
    const o = obra(id); if (!o) return;
    return { t: 'Antes de começar', h: `<p class="soft" style="margin-bottom:18px">Responda só o que quiser. No fim da leitura, você vai reencontrar estas respostas.</p><div class="grade">${INICIAIS.map((q, i) => `<label class="c">${q}<textarea id="i-${i}" style="min-height:88px">${esc(o.iniciais?.r[i])}</textarea></label>`).join('')}</div><div class="pe"><button class="btn cheio">Guardar impressões</button><button type="button" class="btn txt cheio" data-a="fechar" style="color:inherit">Agora não</button></div>`,
      ok(v) { const antes = foto(); o.iniciais = { em: o.iniciais?.em || Date.now(), r: INICIAIS.map((_, i) => v('i-' + i)) }; if (!o.iniciais.r.some(Boolean)) o.iniciais = null; fecha(); guarda('Primeiras impressões guardadas', antes); } };
  },

  fim({ id }) {
    const o = obra(id); if (!o) return;
    return { t: 'Você chegou ao fim', h: `<div style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:18px;align-items:center">${capa(o)}<p>Quer fechar <b>${esc(o.titulo)}</b> com calma? São algumas perguntas opcionais${o.iniciais ? ', ao lado do que você escreveu no começo' : ''}.</p></div><div class="pe"><button class="btn cheio">Concluir e refletir</button><button type="button" class="btn leve cheio" id="so">Só marcar como concluído</button><button type="button" class="btn txt cheio" data-a="fechar" style="color:inherit">Ainda não terminei com ele</button></div>`,
      pronto(f) { $('#so', f).onclick = () => { const antes = foto(); conclui(o); folha.close(); guarda('Leitura concluída', antes); }; },
      ok() { conclui(o); guarda('Leitura concluída'); abre('finais', { id }); } };
  },

  finais({ id }) {
    const o = obra(id); if (!o) return; const a = o.iniciais?.r || [], eco = [a[0], a[2], '', '', a[1]], rot = ['Você esperava', 'Você pensava', '', '', 'Você começou porque'];
    return { t: 'Impressões finais', h: `<p class="soft" style="margin-bottom:18px">Responda só o que fizer sentido.</p><div class="grade" style="gap:26px">${FINAIS.map((q, i) => `<div class="grade" style="gap:10px">${eco[i] ? `<div class="ad"><div class="antes" style="grid-column:1/-1;padding:14px 16px;font-size:16px"><b>${rot[i]}</b>${esc(eco[i])}</div></div>` : ''}<label class="c">${q}<textarea id="x-${i}" style="min-height:88px">${esc(o.finais?.r[i])}</textarea></label></div>`).join('')}</div><div class="pe"><button class="btn cheio">Ver antes e depois</button><button type="button" class="btn txt cheio" data-a="fechar" style="color:inherit">Agora não</button></div>`,
      ok(v) { const antes = foto(); const r = FINAIS.map((_, i) => v('x-' + i)); o.finais = r.some(Boolean) ? { em: Date.now(), r } : null; if (o.status !== 'concluido') conclui(o); fecha(); guarda('Impressões finais guardadas', antes); ir('memoria-' + id); } };
  },

  obra({ id, tipo, pasta: pid }) {
    const e = id && obra(id), o = e || { titulo: '', autor: '', tipo: tipo || 'Livro', genero: '', editora: '', edicao: '', idioma: 'Português', formato: 'Físico', unidade: UNID[tipo] || 'capitulo', total: '', partes: [], status: 'lendo', capa: capaNova(), temas: '', contexto: '', atual: 0 };
    let img = o.capa.img || '';
    const tx = (i, l, v, ph = '') => `<label class="c">${l}<input type="text" id="${i}" maxlength="140" value="${esc(v)}" placeholder="${ph}"></label>`;
    return { t: e ? 'Editar obra' : 'Nova obra', h: `<div class="grade">${tx('o-titulo', 'Título', o.titulo, 'Como está na capa')}${tx('o-autor', 'Autor', o.autor, 'Quem escreveu ou desenhou')}
      <div class="c">Tipo de material${radios('o-tipo', TIPOS.map(t => [t, t]), o.tipo)}</div>
      ${e ? '' : `<div class="c">Situação${radios('o-status', Object.entries(STATUS), o.status)}</div>`}
      <div class="dois"><label class="c">Acompanhar por<select id="o-unidade">${[['capitulo', 'Capítulos'], ['pagina', 'Páginas'], ['volume', 'Volumes'], ['edicao', 'Edições'], ['passagem', 'Passagens'], ['porcento', 'Porcentagem'], ['livre', 'Livremente']].map(([k, v]) => `<option value="${k}" ${o.unidade === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label><label class="c" id="o-tl">Quantidade total<input type="number" id="o-total" min="1" inputmode="numeric" placeholder="Se souber" value="${o.total || ''}"></label></div>
      <details id="o-dc" ${e ? '' : 'open'}><summary>Capa</summary><div class="grade" style="padding-top:8px"><div class="capas-esc" id="o-capas"></div><div class="cores" role="radiogroup" aria-label="Cor da capa">${CORES.map((c, i) => `<label style="--c1:${c[0]}" title="${c[3]}"><input type="radio" name="o-cor" id="o-cor-${i}" value="${i}" ${o.capa.cor === i ? 'checked' : ''} aria-label="${c[3]}"></label>`).join('')}</div><label class="btn leve" style="position:relative">Usar uma foto da capa<input type="file" id="o-foto" accept="image/*" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label><button type="button" class="btn txt" id="o-semfoto" ${img ? '' : 'hidden'}>Remover a foto</button></div></details>
      ${!e && S.pastas.length ? `<div class="c">Pastas<div class="chips quebra">${S.pastas.map(p => `<label class="chip"><input type="checkbox" id="o-p-${esc(p.id)}" name="o-pasta" value="${esc(p.id)}" ${p.id === pid ? 'checked' : ''}>${esc(p.nome)}</label>`).join('')}</div></div>` : ''}
      <details id="o-dd"><summary>Editora, edição, idioma e formato</summary><div class="grade" style="padding-top:8px">${tx('o-genero', 'Categoria ou gênero', o.genero)}${tx('o-editora', 'Editora', o.editora)}${tx('o-edicao', 'Edição, volume ou número', o.edicao)}${tx('o-idioma', 'Idioma', o.idioma)}<div class="c">Formato de leitura${radios('o-formato', FORMATOS.map(t => [t, t]), o.formato)}</div></div></details>
      <details id="o-dx" ${e ? 'open' : ''}><summary>Contar mais, para perguntas melhores</summary><div class="grade" style="padding-top:8px"><label class="c">Temas, separados por vírgula<input type="text" id="o-temas" maxlength="200" value="${esc(o.temas)}" placeholder="Ex.: memória, luto, amizade"></label><label class="c">Nomes das partes, um por linha<textarea id="o-partes" style="min-height:96px">${esc(o.partes.join('\n'))}</textarea></label><label class="c">Outras informações<textarea id="o-contexto" style="min-height:96px">${esc(o.contexto)}</textarea></label></div></details></div>
      <div class="pe"><button class="btn cheio">${e ? 'Salvar' : 'Colocar na biblioteca'}</button>${e ? '<button type="button" class="btn txt cheio" id="o-apaga">Remover da biblioteca</button>' : ''}</div>`,
      pronto(f) {
        const g = i => $('#' + i, f), artes = Object.keys(ARTES); let arte = o.capa.arte;
        const capas = () => { const cor = +(marcado('o-cor') ?? 0); g('o-semfoto').hidden = !img;
          g('o-capas').innerHTML = img ? `<div>${capa({ titulo: '', capa: { img, cor } })}</div>` : artes.map(a => `<label><input type="radio" name="o-arte" value="${a}" ${a === arte ? 'checked' : ''} aria-label="Ilustração ${a}">${capa({ titulo: g('o-titulo').value || 'Título', capa: { arte: a, cor } })}</label>`).join(''); };
        const total = () => g('o-tl').hidden = ['porcento', 'livre'].includes(g('o-unidade').value);
        f._capa = () => ({ arte, cor: +(marcado('o-cor') ?? 0), ...(img ? { img } : {}) });
        capas(); total();
        f.addEventListener('change', x => {
          if (x.target.name === 'o-arte') arte = x.target.value;
          if (x.target.name === 'o-cor' || x.target.id === 'o-titulo') capas();
          if (x.target.name === 'o-tipo' && !e) { g('o-unidade').value = UNID[x.target.value] || 'capitulo'; total(); }
          if (x.target.id === 'o-unidade') total();
          if (x.target.id === 'o-foto' && x.target.files[0]) lerFoto(x.target.files[0]).then(r => { img = r; capas(); }, () => avisa('Não consegui abrir essa imagem. Tente JPG ou PNG.'));
        });
        g('o-semfoto').onclick = () => { img = ''; capas(); };
        if (e) g('o-apaga').onclick = () => { const antes = foto(); S.obras = S.obras.filter(x => x.id !== id); S.notas = S.notas.filter(x => x.obra !== id); fecha(); location.hash = 'biblioteca'; guarda('Obra e anotações removidas', antes); };
      },
      ok(v) {
        const titulo = v('o-titulo'); if (!titulo) { $('#o-titulo').focus(); return avisa('Falta o título.'); }
        const antes = foto(), f = $('form', folha), partes = v('o-partes').split('\n').map(s => s.trim()).filter(Boolean), unidade = v('o-unidade');
        let total = Math.max(0, Math.round(+v('o-total')) || 0); const usaPartes = !['pagina', 'porcento', 'livre'].includes(unidade) && partes.length;
        if (usaPartes) total = partes.length; if (unidade === 'livre' || unidade === 'porcento') total = 0;
        const d = { titulo, autor: v('o-autor'), tipo: marcado('o-tipo') || 'Outro', genero: v('o-genero'), editora: v('o-editora'), edicao: v('o-edicao'), idioma: v('o-idioma'), formato: marcado('o-formato') || '', unidade, total, partes: usaPartes ? partes : [], temas: v('o-temas'), contexto: v('o-contexto'), capa: f._capa(), mexido: Date.now() };
        if (e) { const mudou = e.unidade !== unidade; Object.assign(e, d); if (mudou) e.atual = 0; else if (total) e.atual = Math.min(e.atual, total); fecha(); return guarda('Obra atualizada', antes); }
        const st = marcado('o-status') || 'quero', n = { id: novoId('o'), criado: Date.now(), atual: 0, iniciais: null, finais: null, inicio: null, fim: null, status: st, pastas: $$('[name=o-pasta]:checked', folha).map(x => x.value), ...d };
        if (st !== 'quero') n.inicio = Date.now(); if (st === 'concluido') conclui(n);
        S.obras.push(n); fecha(); guarda('Obra na sua biblioteca', antes); ir('obra-' + n.id);
        if (st === 'lendo') setTimeout(() => abre('iniciais', { id: n.id }), 350); else if (st === 'concluido') setTimeout(() => abre('finais', { id: n.id }), 350);
      } };
  },

  pasta({ id, obra: oid }) {
    const p = id && pasta(id); if (id && !p) return;
    const l = S.obras.slice().sort((a, b) => b.mexido - a.mexido);
    return { t: p ? 'Editar pasta' : 'Nova pasta', h: `<div class="grade"><label class="c">Nome da pasta<input type="text" id="pa-nome" maxlength="60" value="${esc(p?.nome)}" placeholder="Ex.: Lidos em ${new Date().getFullYear()}"></label>
      ${l.length ? `<div class="c">Obras nesta pasta<small>A mesma obra pode ficar em mais de uma pasta.</small><ul class="marcar">${l.map(o => `<li><label>${capa(o)}<span><b>${esc(o.titulo)}</b><br><span class="soft small">${esc(onde(o))}</span></span><input type="checkbox" id="pa-${esc(o.id)}" name="pa-obra" value="${esc(o.id)}" ${(p ? o.pastas.includes(id) : o.id === oid) ? 'checked' : ''}></label></li>`).join('')}</ul></div>` : ''}</div>
      <div class="pe"><button class="btn cheio">${p ? 'Salvar' : 'Criar pasta'}</button>${p ? '<button type="button" class="btn txt cheio" id="pa-apaga">Apagar pasta</button><p class="soft small" style="text-align:center">As obras e anotações continuam na biblioteca.</p>' : ''}</div>`,
      pronto(f) { if (p) $('#pa-apaga', f).onclick = () => { const antes = foto(); S.pastas = S.pastas.filter(x => x.id !== id); S.obras.forEach(o => o.pastas = o.pastas.filter(x => x !== id)); fecha(); guarda('Pasta apagada', antes); ir('biblioteca'); }; },
      ok(v) {
        const nome = v('pa-nome'); if (!nome) { $('#pa-nome').focus(); return avisa('Dê um nome à pasta.'); }
        const antes = foto(), novo = p || { id: novoId('p') }, sim = new Set($$('[name=pa-obra]:checked', folha).map(x => x.value));
        novo.nome = nome; if (!p) S.pastas.push(novo);
        S.obras.forEach(o => { o.pastas = o.pastas.filter(x => x !== novo.id); if (sim.has(o.id)) o.pastas.push(novo.id); });
        fecha(); guarda(p ? 'Pasta atualizada' : 'Pasta criada', antes); if (!p && !oid) ir('pasta-' + novo.id);
      } };
  },

  copia() {
    return { t: 'Copie seus dados', h: `<label class="c">Selecione tudo e guarde em um lugar seguro<textarea id="cp-t" readonly style="font:14px/1.4 monospace;min-height:200px">${esc(JSON.stringify(S))}</textarea></label>`, pronto(f) { const t = $('#cp-t', f); t.onclick = () => t.select(); } };
  },
  restaurar() {
    return { t: 'Restaurar uma cópia', h: `<p class="soft" style="margin-bottom:12px">Isto substitui o que está neste aparelho. Dá para desfazer logo em seguida.</p><label class="c">Cole aqui os dados copiados<textarea id="rs-t" style="font:14px/1.4 monospace"></textarea></label><div class="pe"><button class="btn cheio">Restaurar</button></div>`,
      ok(v) { let d; try { d = JSON.parse(v('rs-t')); } catch {} if (!valido(d)) return avisa('Esse texto não é uma cópia válida.');
        const antes = foto(), num = x => Number.isFinite(+x) ? +x : 0, txt = x => typeof x === 'string' ? x : '';
        const idOk = x => /^[\w-]+$/.test(x), resp = (r, n) => r && Array.isArray(r.r) ? { em: num(r.em), r: Array.from({ length: n }, (_, i) => txt(r.r[i])) } : null;
        const pastas = (Array.isArray(d.pastas) ? d.pastas : []).filter(p => p && idOk(p.id) && txt(p.nome)).map(p => ({ id: p.id, nome: p.nome })), img = x => /^data:image\//.test(txt(x)) ? x : '';
        const obras = d.obras.filter(o => o && idOk(o.id) && txt(o.titulo)).map(o => ({ ...Object.fromEntries(['titulo', 'autor', 'genero', 'editora', 'edicao', 'idioma', 'formato', 'temas', 'contexto', 'tipo'].map(k => [k, txt(o[k])])), id: o.id, status: STATUS[o.status] ? o.status : 'quero', unidade: UNIDADES[o.unidade] ? o.unidade : 'livre', total: num(o.total), atual: num(o.atual), partes: Array.isArray(o.partes) ? o.partes.map(txt) : [], capa: { arte: ARTES[o.capa?.arte] ? o.capa.arte : 'lua', cor: CORES[o.capa?.cor] ? +o.capa.cor : 0, ...(/^data:image\//.test(o.capa?.img || '') ? { img: o.capa.img } : {}) }, iniciais: resp(o.iniciais, 3), finais: resp(o.finais, 5), criado: num(o.criado), mexido: num(o.mexido), inicio: num(o.inicio) || null, fim: num(o.fim) || null, pastas: (Array.isArray(o.pastas) ? o.pastas : []).filter(x => pastas.some(p => p.id === x)) }));
        const notas = d.notas.filter(n => n && idOk(n.id) && txt(n.texto)).map(n => ({ id: n.id, obra: txt(n.obra), tipo: NOTAS[n.tipo] ? n.tipo : 'reflexao', parte: num(n.parte), local: txt(n.local), em: num(n.em), p: txt(n.p), texto: n.texto }));
        S = { v: 1, nome: txt(d.nome), convites: d.convites === 'pedir' ? 'pedir' : 'sempre', bemvindo: true, foto: img(d.foto), pastas, obras, notas };
        fecha(); guarda('Cópia restaurada', antes); } };
  },
};
function conclui(o) { o.status = 'concluido'; o.fim = Date.now(); o.mexido = Date.now(); if (o.unidade === 'porcento') o.atual = 100; else if (o.total) o.atual = o.total; }
async function lerFoto(f, quadrada) { // reduz a imagem; na de perfil, recorta o centro em quadrado
  const u = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const lado = Math.min(im.width, im.height), w = quadrada ? lado : im.width, h = quadrada ? lado : im.height, k = Math.min(1, (quadrada ? 320 : 480) / w), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(im, (im.width - w) / 2, (im.height - h) / 2, w, h, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .82);
  } finally { URL.revokeObjectURL(u); }
}

/* ---------- ações ---------- */
const A = {
  fechar: () => folha.close(), registrar: () => S.obras.length ? abre('registrar') : abre('obra'), nova: d => abre('obra', { ...(d.tipo && { tipo: d.tipo }), ...(d.pasta && { pasta: d.pasta }) }),
  novaPasta: d => abre('pasta', d.obra ? { obra: d.obra } : {}), editarPasta: d => abre('pasta', { id: d.id }),
  naPasta(d) { const o = obra(d.id), tem = o.pastas.includes(d.v), y = scrollY; o.pastas = tem ? o.pastas.filter(x => x !== d.v) : [...o.pastas, d.v]; if (salvar()) { desenha(); $('#toast').innerHTML = ''; } else guarda(''); scrollTo(0, y); },
  semFoto() { const antes = foto(); S.foto = ''; guarda('Foto removida', antes); }, editar: d => abre('obra', { id: d.id }),
  progresso: d => abre('progresso', { id: d.id }), responder: d => abre('reflexao', { id: d.id, i: +d.i }), iniciais: d => abre('iniciais', { id: d.id }), finais: d => abre('finais', { id: d.id }),
  escrever: d => abre('escrever', { obra: d.id || F.obra || '' }), nota: d => abre('escrever', { nota: d.id }),
  girar() { giro++; const y = scrollY; desenha(); scrollTo(0, y); },
  aba(d) { F.aba = d.v; const y = scrollY; desenha(); scrollTo(0, y); },
  filtro(d) { F[d.k] = d.v; const x = $('.chips').scrollLeft; desenha(); $('.chips').scrollLeft = x; },
  convites(d) { S.convites = d.v; guarda('Preferência guardada'); },
  entendi() { S.bemvindo = true; salvar(); desenha(); },
  zerar() { const antes = foto(); S = { ...vazio(), bemvindo: true }; F.obra = ''; guarda('Tudo apagado', antes); },
  ponto(d) { const o = obra(d.id), n = +d.n, k = notasDe(d.id).filter(x => x.parte === n); if (!k.length) return abre('escrever', { obra: d.id, parte: n });
    FOLHAS.pontos = () => ({ t: esc(parteNome(o, n)), h: k.map(x => notaHTML(x, false)).join('') + `<div class="pe"><button type="button" class="btn leve cheio" id="mais">Escrever mais</button></div>`, pronto(f) { $('#mais', f).onclick = () => abre('escrever', { obra: d.id, parte: n }); } }); abre('pontos'); atualFolha = null; },
  comecar(d) { const o = obra(d.id), antes = foto(); o.status = 'lendo'; o.inicio = o.mexido = Date.now(); guarda('Boa leitura', antes); if (!o.iniciais) abre('iniciais', { id: o.id }); },
  retomar(d) { const o = obra(d.id), antes = foto(); o.status = 'lendo'; o.inicio ||= Date.now(); o.mexido = Date.now(); guarda('Que bom ver você de volta', antes); },
  status(d) { const o = obra(d.id), antes = foto(); if (o.status === d.v) return; if (d.v === 'concluido') return abre('fim', { id: o.id });
    const y = scrollY; o.status = d.v; o.mexido = Date.now(); o.fim = null; if (d.v === 'lendo') o.inicio ||= Date.now(); guarda(d.v === 'abandonado' ? 'Tudo bem. Nem toda leitura precisa terminar.' : `Agora está em “${STATUS[d.v]}”`, antes); scrollTo(0, y); },
  async copiar() { try { await navigator.clipboard.writeText(JSON.stringify(S)); avisa('Dados copiados. Cole em um lugar seguro.'); } catch { abre('copia'); } },
  restaurar: () => abre('restaurar'),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset); });
document.addEventListener('change', e => {
  if (e.target.id === 'p-foto' && e.target.files[0]) lerFoto(e.target.files[0], true).then(r => { const antes = foto(); S.foto = r; guarda('Foto de perfil guardada', antes); }, () => avisa('Não consegui abrir essa imagem. Tente JPG ou PNG.'));
});
document.addEventListener('input', e => {
  const k = e.target.dataset?.f;
  if (k) { // troca só a lista, para não interromper acentos em composição no campo de busca
    F[k] = e.target.value; const [t, id] = lerRota(), tmp = document.createElement('template'); tmp.innerHTML = T[t](id); $('#lista').replaceWith(tmp.content.querySelector('#lista'));
  }
  if (e.target.id === 'p-nome') { S.nome = e.target.value.trim(); salvar(); }
});

/* ---------- partida ---------- */
desenha();
if (modoApp) navigator.storage?.persist?.().catch(() => {});
const quente = window.claude?.hot;
quente?.snapshot?.(() => ({ f: atualFolha }));
const volta = d => { if (d?.f && FOLHAS[d.f.nome]) abre(d.f.nome, d.f.arg); };
if (quente?.ready) quente.ready(volta); else volta(quente?.data);
if (modoApp && 'serviceWorker' in navigator && location.protocol === 'https:' || modoApp && location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
}
