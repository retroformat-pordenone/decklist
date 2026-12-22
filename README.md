# Decklist di Retroformat Pordenone

Archivio di @retroformat_pordenone con le decklist dei tornei: https://retroformat-pordenone.github.io/decklist/

GitHub Pages pubblica il branch `main` così com'è. Non c'è nessuna build.

## Chi modifica cosa

| Percorso | Chi lo scrive |
|---|---|
| `data/`, `tornei/`, `showcase/`, `carte/` | solo lo script `pubblica.py`, mai a mano |
| tutto il resto (`index.html`, `404.html`, `assets/`, `.github/`, `.nojekyll`, `README.md`) | a mano, sono le pagine del sito |

Lo script copia i dati e ricostruisce `data/indice.json`. Finché non c'è la prima pubblicazione, la home mostra "Le prime liste arrivano presto".

`carte/<passcode>.webp` sono le immagini intere delle carte (600 px), comuni a tutte le liste: si aprono dal nome della carta, col mouse o con un tocco. Ognuna si carica solo quando serve.

## Contatore dei download

A ogni push con nuovi `.ydk`, `.github/workflows/download.yml` li allega a una release che ha per nome l'id del torneo o dello showcase. GitHub ne conta i download e il sito mostra il numero. Non cancellare le release: il conteggio andrebbe perso. Riparte da zero anche quando un `.ydk` viene corretto.

## Link diretti

- `#tornei/<id>` apre un torneo
- `#showcase/<id>` apre un deck showcase

## Prova in locale

Da una copia del repository che contiene anche i dati:

```
python -m http.server
```

Il font Jost è distribuito con licenza SIL Open Font License, inclusa in `assets/fonts/OFL.txt`.
