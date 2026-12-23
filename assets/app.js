const app = document.getElementById('app');
const annuncio = document.getElementById('annuncio');
const NOME = 'Retroformat Pordenone';
const TITOLO_HOME = document.title;
const RELEASE = 'https://api.github.com/repos/retroformat-pordenone/decklist/releases/tags/';
const CARTE = 'https://retroformat-pordenone.github.io/retro-cards/'; // una <passcode>.webp per carta
const GRUPPI = [['mostri', 'Mostri'], ['magie', 'Magie'], ['trappole', 'Trappole']];

// I testi entrano sempre come nodi di testo, mai come HTML.
function el(tag, attributi, ...figli) {
  const nodo = document.createElement(tag);
  for (const [nome, valore] of Object.entries(attributi ?? {})) nodo.setAttribute(nome, valore);
  nodo.append(...figli.filter(figlio => figlio != null));
  return nodo;
}

const conta = carte => carte.reduce((somma, [copie]) => somma + copie, 0);
const dataItaliana = iso => iso.split('-').reverse().join('.');
const quanti = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;
const dettagli = (...parti) => parti.filter(Boolean).join(' · ');

function sezioni(mazzo) {
  const gruppi = GRUPPI.map(([chiave, nome]) => [nome, mazzo.main?.[chiave] ?? []]).filter(([, carte]) => carte.length);
  return {
    gruppi,
    main: gruppi.flatMap(([, carte]) => carte),
    extra: mazzo.extra ?? [],
    side: mazzo.side ?? [],
  };
}

// Stesso formato delle didascalie Instagram: non cambiare righe vuote e maiuscole.
export function testoLista(mazzo) {
  const { gruppi, main, extra, side } = sezioni(mazzo);
  const righe = carte => carte.map(([copie, nome]) => `${copie} ${nome}`).join('\n');
  const parti = [];
  if (main.length) {
    parti.push([`MAIN DECK (${conta(main)})`, ...gruppi.map(([nome, carte]) => `${nome} (${conta(carte)})\n${righe(carte)}`)].join('\n\n'));
  }
  if (extra.length) parti.push(`EXTRA DECK (${conta(extra)})\n${righe(extra)}`);
  if (side.length) parti.push(`SIDE DECK (${conta(side)})\n${righe(side)}`);
  return parti.join('\n\n\n');
}

function intestazione(livello, titolo, numero, classe = 'sezione') {
  return el(livello, { class: classe }, el('span', null, titolo), el('span', { class: 'numero' }, String(numero)));
}

function elencoCarte(carte) {
  return el('ul', { class: 'carte', lang: 'en' }, ...carte.map(([copie, nome, id]) =>
    el('li', null, el('span', { class: 'copie' }, String(copie)), ' ',
      el('a', { class: 'nome', href: `${CARTE}${id}.webp`, 'aria-haspopup': 'dialog' }, nome))));
}

function listaMazzo(mazzo) {
  const { gruppi, main, extra, side } = sezioni(mazzo);
  return el('div', { class: 'lista' },
    main.length ? el('section', { class: 'main' }, intestazione('h3', 'Main deck', conta(main)),
      ...gruppi.map(([nome, carte]) =>
        el('div', { class: 'gruppo' }, intestazione('h4', nome, conta(carte), `tipo ${nome.toLowerCase()}`), elencoCarte(carte)))) : null,
    extra.length ? el('section', { class: 'extra' }, intestazione('h3', 'Extra deck', conta(extra)), elencoCarte(extra)) : null,
    side.length ? el('section', { class: 'side' }, intestazione('h3', 'Side deck', conta(side)), elencoCarte(side)) : null);
}

// Bottoni e carte di un mazzo.
function contenutoMazzo(mazzo, cartella, id, nome) {
  const copia = el('button', { type: 'button', class: 'bottone secondario', 'aria-label': `Copia lista: ${nome}` }, 'Copia lista');
  const errore = el('p', { class: 'errore', hidden: '' }, 'Copia non riuscita. Puoi selezionare le carte dalla lista qui sotto.');

  let timer;
  copia.addEventListener('click', async () => {
    clearTimeout(timer);
    annuncio.textContent = '';
    try {
      await navigator.clipboard.writeText(testoLista(mazzo));
      errore.hidden = true;
      copia.textContent = 'Copiata';
      annuncio.textContent = `Lista copiata: ${nome}`;
      timer = setTimeout(() => { copia.textContent = 'Copia lista'; }, 2000);
    } catch {
      // Alcuni browser interni alle app bloccano gli appunti.
      copia.textContent = 'Copia lista';
      errore.hidden = false;
      annuncio.textContent = errore.textContent;
    }
  });

  return el('div', { class: 'contenuto' },
    el('div', { class: 'azioni' },
      el('a', {
        class: 'bottone',
        href: `${cartella}/${id}/${encodeURIComponent(mazzo.ydk)}`,
        download: `${id}_${mazzo.ydk}`,
        'aria-label': `Scarica .ydk: ${nome}`,
      }, 'Scarica .ydk'),
      copia),
    errore,
    el('p', { class: 'aiuto' }, 'Tocca il nome di una carta per vederla'),
    listaMazzo(mazzo));
}

const conteggi = ({ main, extra, side }) =>
  el('p', { class: 'conteggi' }, `Main ${conta(main)} · Extra ${conta(extra)} · Side ${conta(side)}`);

const mascotte = () => el('img', { src: 'assets/mascotte.webp', alt: '', width: 584, height: 512 });

function paginaHome(...contenuto) {
  return el('div', { class: 'pagina home' },
    el('header', { class: 'benvenuto' }, mascotte(),
      el('h1', null, NOME),
      el('p', null, 'Le decklist dei nostri tornei, da scaricare')),
    el('main', null, ...contenuto));
}

function paginaInterna(...contenuto) {
  return el('div', { class: 'pagina' },
    el('header', { class: 'barra' }, el('a', { class: 'marchio', href: '#' }, mascotte(), NOME), el('a', { class: 'indietro', href: '#' }, 'Home')),
    el('main', null, ...contenuto));
}

// Conta la data del torneo, non quando è stato caricato.
const dalPiuRecente = elementi => [...elementi ?? []].sort((a, b) => b.data.localeCompare(a.data));

// Il colore del formato è in style.css.
function dataLuogoFormato({ data, luogo, formato }) {
  return el('p', { class: 'etichetta' }, dettagli(dataItaliana(data), luogo),
    ...formato ? [' · ', el('span', { class: 'formato', 'data-formato': formato }, formato)] : []);
}

function voce(tipo, elemento, riga, recente) {
  return el('li', null, el('a', { class: recente ? 'voce recente' : 'voce', href: `#${tipo}/${elemento.id}` },
    recente ? el('p', { class: 'etichetta segno' }, 'Ultimo torneo') : null,
    dataLuogoFormato(elemento),
    el('h3', null, elemento.titolo),
    riga ? el('p', { class: 'conteggi' }, riga) : null));
}

function elenco(titolo, voci) {
  return el('section', null, intestazione('h2', titolo, voci.length), el('ul', { class: 'voci' }, ...voci));
}

function vistaHome(indice) {
  const tornei = dalPiuRecente(indice?.tornei);
  const showcase = dalPiuRecente(indice?.showcase);
  if (!tornei.length && !showcase.length) return paginaHome(el('p', { class: 'vuoto' }, 'Le prime liste arrivano presto'));
  return paginaHome(
    tornei.length ? elenco('Tornei', tornei.map((torneo, i) => voce('tornei', torneo, dettagli(
      torneo.partecipanti != null && quanti(torneo.partecipanti, 'partecipante', 'partecipanti'),
      quanti(torneo.mazzi, 'mazzo', 'mazzi')), i === 0))) : null,
    showcase.length ? elenco('Deck showcase', showcase.map(deck => voce('showcase', deck))) : null);
}

function testataDettaglio(dati, ...altro) {
  return el('div', { class: 'titolo' },
    dataLuogoFormato(dati),
    el('h1', null, dati.titolo), ...altro);
}

// Aprendo un mazzo lo porta in cima allo schermo, così la lista ha tutto lo spazio.
// Sul clic e non su "toggle", che scatta anche con la ricerca nella pagina.
function allineaApertura({ currentTarget }) {
  const mazzo = currentTarget.parentElement;
  if (mazzo.open) return; // si sta chiudendo
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  requestAnimationFrame(() => mazzo.scrollIntoView({ behavior }));
}

function rigaMazzo(mazzo, id) {
  const riga = el('summary', null,
    el('p', { class: 'etichetta posto' }, mazzo.piazzamento),
    el('h2', null, mazzo.archetipo),
    conteggi(sezioni(mazzo)));
  riga.addEventListener('click', allineaApertura);
  return el('details', { class: 'mazzo' }, riga, contenutoMazzo(mazzo, 'tornei', id, mazzo.archetipo));
}

function vistaTorneo(torneo, id) {
  const mazzi = [...torneo.mazzi].sort((a, b) => a.posto - b.posto);
  return paginaInterna(
    testataDettaglio(torneo, torneo.partecipanti != null
      ? el('p', { class: 'conteggi' }, quanti(torneo.partecipanti, 'partecipante', 'partecipanti')) : null),
    el('div', { class: 'mazzi' }, ...mazzi.map(mazzo => rigaMazzo(mazzo, id))));
}

function vistaShowcase(deck, id) {
  return paginaInterna(
    testataDettaglio(deck, conteggi(sezioni(deck))),
    el('h2', { class: 'solo-lettori' }, 'Lista carte'),
    contenutoMazzo(deck, 'showcase', id, deck.titolo));
}

function vistaMessaggio(titolo, testo, azione) {
  return paginaInterna(el('div', { class: 'messaggio' }, el('h1', null, titolo), el('p', null, testo), azione));
}

async function leggi(url) {
  const risposta = await fetch(url, { cache: 'no-cache' });
  if (risposta.status === 404) return null;
  if (!risposta.ok) throw new Error(`${url}: ${risposta.status}`);
  return risposta.json();
}

function nonTrovata() {
  return vistaMessaggio('Lista non trovata', 'Il link potrebbe essere sbagliato o incompleto.',
    el('a', { class: 'bottone', href: '#' }, 'Torna alla home'));
}

// GitHub conta i download dei file allegati alle release (.github/workflows/download.yml).
// Se non risponde, i link restano quelli del sito e il numero non compare.
async function contaDownload(id, pagina) {
  const risposta = await fetch(RELEASE + id);
  if (!risposta.ok) return;
  const { assets } = await risposta.json();
  for (const link of pagina.querySelectorAll('a[download]')) {
    const file = assets.find(({ name }) => name === link.download);
    if (!file) continue;
    link.href = file.browser_download_url;
    if (file.download_count) {
      const numero = `${file.download_count.toLocaleString('it')} download`;
      link.append(el('span', { class: 'scaricati' }, numero));
      link.setAttribute('aria-label', `${link.getAttribute('aria-label')}, ${numero}`);
    }
  }
}

async function vista(hash) {
  if (hash === '' || hash === '#') return vistaHome(await leggi('data/indice.json'));
  const [, tipo, id] = hash.match(/^#(tornei|showcase)\/([\w-]+)$/) ?? [];
  if (!tipo) return nonTrovata();
  const dati = await leggi(`${tipo}/${id}/${tipo === 'tornei' ? 'torneo' : 'showcase'}.json`);
  if (!dati) return nonTrovata();
  const pagina = tipo === 'tornei' ? vistaTorneo(dati, id) : vistaShowcase(dati, id);
  contaDownload(id, pagina).catch(() => {});
  return pagina;
}

// La carta grande: col mouse compare accanto al nome, con un clic o un tocco si apre in primo piano.
const accanto = el('div', { class: 'accanto', 'aria-hidden': 'true', hidden: '' });
const primoPiano = el('dialog', { class: 'primo-piano' });
document.body.append(accanto, primoPiano);
let attesa;

const carta = nome => el('img', { src: nome.href, alt: nome.textContent, width: 600, height: 875 });

function nascondiAccanto() {
  clearTimeout(attesa);
  accanto.hidden = true;
}

function mostraAccanto(nome) {
  accanto.replaceChildren(carta(nome));
  accanto.hidden = false;
  const riga = nome.getBoundingClientRect();
  const { offsetWidth: larga, offsetHeight: alta } = accanto;
  const { clientWidth, clientHeight } = document.documentElement;
  const x = riga.left < clientWidth / 2 ? riga.right + 16 : riga.left - larga - 16;
  const y = riga.top + riga.height / 2 - alta / 2;
  accanto.style.left = `${Math.max(8, Math.min(x, clientWidth - larga - 8))}px`;
  accanto.style.top = `${Math.max(8, Math.min(y, clientHeight - alta - 8))}px`;
}

app.addEventListener('pointerover', ({ target, pointerType }) => {
  nascondiAccanto();
  const nome = target.closest('.nome');
  // La breve attesa evita di caricare tutte le carte su cui si passa scorrendo la lista.
  if (nome && pointerType === 'mouse') attesa = setTimeout(mostraAccanto, 120, nome);
});
app.addEventListener('pointerleave', nascondiAccanto);
addEventListener('scroll', nascondiAccanto, { passive: true });

app.addEventListener('click', evento => {
  const nome = evento.target.closest('.nome');
  if (!nome || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  nascondiAccanto();
  primoPiano.replaceChildren(carta(nome), el('button', { type: 'button', class: 'bottone secondario' }, 'Chiudi'));
  primoPiano.setAttribute('aria-label', nome.textContent);
  primoPiano.showModal();
  history.pushState({ carta: true }, ''); // così il tasto indietro chiude la carta e non la pagina
});
primoPiano.addEventListener('click', () => primoPiano.close());
primoPiano.addEventListener('close', () => { if (history.state?.carta) history.back(); });
addEventListener('popstate', () => primoPiano.close());

let ultimoGiro = 0;
async function mostra(spostaFocus) {
  const giro = ++ultimoGiro;
  nascondiAccanto();
  const { hash } = location;
  const cornice = hash === '' || hash === '#' ? paginaHome : paginaInterna;
  app.replaceChildren(cornice(el('p', { class: 'caricamento' }, 'Caricamento…')));

  let pagina;
  try {
    pagina = await vista(hash);
  } catch (errore) {
    console.error(errore);
    const riprova = el('button', { type: 'button', class: 'bottone' }, 'Riprova');
    riprova.addEventListener('click', () => mostra(true));
    pagina = vistaMessaggio('Caricamento non riuscito', 'Controlla la connessione e riprova.', riprova);
  }
  if (giro !== ultimoGiro) return; // nel frattempo si è passati a un'altra pagina

  app.replaceChildren(pagina);
  const h1 = pagina.querySelector('h1');
  document.title = cornice === paginaHome ? TITOLO_HOME : `${h1.textContent} | ${NOME}`;
  if (spostaFocus) {
    scrollTo(0, 0);
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
  }
}

addEventListener('hashchange', () => mostra(true));
mostra(false);
