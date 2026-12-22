# Decklist di Retroformat Pordenone

Archivio di @retroformat_pordenone con le decklist dei tornei Edison: https://retroformat-pordenone.github.io/decklist/

GitHub Pages pubblica il branch `main` così com'è. Non c'è nessuna build.

## Chi modifica cosa

| Percorso | Chi lo scrive |
|---|---|
| `data/`, `tornei/`, `showcase/` | solo lo script `pubblica.py`, mai a mano |
| tutto il resto (`index.html`, `404.html`, `assets/`, `.nojekyll`, `README.md`) | a mano, sono le pagine del sito |

Lo script copia i dati e ricostruisce `data/indice.json`. Finché non c'è la prima pubblicazione, la home mostra "Le prime liste arrivano presto".

## Link diretti

- `#tornei/<id>` apre un torneo
- `#showcase/<id>` apre un deck showcase

## Prova in locale

Da una copia del repository che contiene anche i dati:

```
python -m http.server
```

Il font Jost è distribuito con licenza SIL Open Font License, inclusa in `assets/fonts/OFL.txt`.
