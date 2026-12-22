const app = document.getElementById('app');
const annuncio = document.getElementById('annuncio');
const NOME = 'Retroformat Pordenone';
const TITOLO_HOME = document.title;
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

function intestazione(livello, titolo, numero) {
  return el(livello, { class: 'sezione' }, el('span', null, titolo), el('span', { class: 'numero' }, String(numero)));
}

function elencoCarte(carte) {
  return el('ul', { class: 'carte', lang: 'en' }, ...carte.map(([copie, nome]) =>
    el('li', null, el('span', { class: 'copie' }, String(copie)), ' ', el('span', null, nome))));
}

function listaMazzo(mazzo) {
  const { gruppi, main, extra, side } = sezioni(mazzo);
  return el('div', { class: 'lista' },
    main.length ? el('section', { class: 'main' }, intestazione('h3', 'Main deck', conta(main)),
      el('div', { class: 'gruppi' }, ...gruppi.map(([nome, carte]) =>
        el('div', { class: 'gruppo' }, el('h4', null, `${nome} (${conta(carte)})`), elencoCarte(carte))))) : null,
    extra.length ? el('section', null, intestazione('h3', 'Extra deck', conta(extra)), elencoCarte(extra)) : null,
    side.length ? el('section', null, intestazione('h3', 'Side deck', conta(side)), elencoCarte(side)) : null);
}

function bloccoMazzo(mazzo, cartella, id, nome) {
  const { main, extra, side } = sezioni(mazzo);
  const copia = el('button', { type: 'button', class: 'bottone secondario', 'aria-label': `Copia lista: ${nome}` }, 'Copia lista');
  const lista = el('details', null, el('summary', null, 'Lista carte'), listaMazzo(mazzo));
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
      lista.open = true;
      annuncio.textContent = errore.textContent;
    }
  });

  return el('article', { class: 'mazzo' },
    el('div', { class: 'testa' },
      el('div', null,
        mazzo.piazzamento ? el('p', { class: 'etichetta posto' }, mazzo.piazzamento) : null,
        // Nello showcase il nome è già il titolo della pagina.
        el('h2', mazzo.archetipo ? null : { class: 'solo-lettori' }, nome),
        el('p', { class: 'conteggi' }, `Main ${conta(main)} · Extra ${conta(extra)} · Side ${conta(side)}`)),
      el('div', { class: 'azioni' },
        el('a', {
          class: 'bottone',
          href: `${cartella}/${id}/${encodeURIComponent(mazzo.ydk)}`,
          download: `${id}_${mazzo.ydk}`,
          'aria-label': `Scarica .ydk: ${nome}`,
        }, 'Scarica .ydk'),
        copia)),
    errore,
    lista);
}

const mascotte = () => el('img', { src: 'assets/mascotte.png', alt: '', width: 320, height: 281 });

function paginaHome(...contenuto) {
  return el('div', { class: 'pagina home' },
    el('header', { class: 'benvenuto' }, mascotte(),
      el('h1', null, NOME),
      el('p', null, 'Le decklist dei nostri tornei, da scaricare')),
    el('main', null, ...contenuto));
}

function paginaInterna(...contenuto) {
  return el('div', { class: 'pagina' },
    el('header', { class: 'barra' }, el('a', { class: 'marchio', href: '#' }, mascotte(), NOME)),
    el('main', null, ...contenuto));
}

const tornaHome = () => el('a', { class: 'indietro', href: '#' }, 'Torna alla home');

function voce(tipo, elemento, riga) {
  return el('li', null, el('a', { class: 'voce', href: `#${tipo}/${elemento.id}` },
    el('p', { class: 'etichetta' }, dettagli(dataItaliana(elemento.data), elemento.luogo, elemento.formato)),
    el('h3', null, elemento.titolo),
    riga ? el('p', { class: 'conteggi' }, riga) : null));
}

function elenco(titolo, voci) {
  return el('section', null, intestazione('h2', titolo, voci.length), el('ul', { class: 'voci' }, ...voci));
}

function vistaHome(indice) {
  const tornei = indice?.tornei ?? [];
  const showcase = indice?.showcase ?? [];
  if (!tornei.length && !showcase.length) return paginaHome(el('p', { class: 'vuoto' }, 'Le prime liste arrivano presto'));
  return paginaHome(
    tornei.length ? elenco('Tornei', tornei.map(torneo => voce('tornei', torneo, dettagli(
      torneo.partecipanti != null && quanti(torneo.partecipanti, 'partecipante', 'partecipanti'),
      quanti(torneo.mazzi, 'mazzo', 'mazzi'))))) : null,
    showcase.length ? elenco('Deck showcase', showcase.map(deck => voce('showcase', deck))) : null);
}

function testataDettaglio(dati, ...altro) {
  return el('div', { class: 'titolo' }, tornaHome(),
    el('p', { class: 'etichetta' }, dettagli(dataItaliana(dati.data), dati.luogo, dati.formato)),
    el('h1', null, dati.titolo), ...altro);
}

function vistaTorneo(torneo, id) {
  const mazzi = [...torneo.mazzi].sort((a, b) => a.posto - b.posto);
  return paginaInterna(
    testataDettaglio(torneo, torneo.partecipanti != null
      ? el('p', { class: 'conteggi' }, quanti(torneo.partecipanti, 'partecipante', 'partecipanti')) : null),
    ...mazzi.map(mazzo => bloccoMazzo(mazzo, 'tornei', id, mazzo.archetipo)));
}

function vistaShowcase(deck, id) {
  return paginaInterna(testataDettaglio(deck), bloccoMazzo(deck, 'showcase', id, deck.titolo));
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

async function vista(hash) {
  if (hash === '' || hash === '#') return vistaHome(await leggi('data/indice.json'));
  const [, tipo, id] = hash.match(/^#(tornei|showcase)\/([\w-]+)$/) ?? [];
  if (!tipo) return nonTrovata();
  const dati = await leggi(`${tipo}/${id}/${tipo === 'tornei' ? 'torneo' : 'showcase'}.json`);
  if (!dati) return nonTrovata();
  return tipo === 'tornei' ? vistaTorneo(dati, id) : vistaShowcase(dati, id);
}

let ultimoGiro = 0;
async function mostra(spostaFocus) {
  const giro = ++ultimoGiro;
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
