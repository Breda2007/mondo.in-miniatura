# 🤖 Mondo in Miniatura — PWA (5 Mondi + Edizione Natale)

Platform 2.5D in stile *Super Mario* ambientato nelle stanze della casa, pronto per essere pubblicato su **GitHub Pages** e installato come app offline (PWA) su smartphone, tablet e PC.

## Caratteristiche
- **5 Mondi, ognuno con la sua meccanica:** Cameretta (trenini e ascensori mobili), Cucina (fiamme a tempo e getti di vapore), Bagno (si nuota!), Garage (presse e nastri trasportatori) e **Salotto di Natale** (vento e ghiaccio).
- **Secondo gioco: Candy-Man** (pulsante nel menu): labirinto goloso con 5 mondi a tema, verdure con personalità diverse (inseguitore, imboscata, speculare, timido), fasi scatter/chase, combo, bonus a sorpresa, 3 stelle per livello, **Modalità Infinita**, avatar *Candy / Robottino / tua foto* e salvataggi dedicati. Le 🔋 dorate raccolte nel platform sbloccano i livelli di Candy-Man senza doverli giocare in ordine. Codice in `js/candy/`, stili in `css/candy.css`.
- **Tap-to-Jump:** tocca ovunque sullo schermo per saltare (tap breve = salto basso, tap lungo = salto alto).
- **2 Modalità di Controllo:** *Classica + Tap* e *Corsa Auto (stile Mario Run)* giocabile con una mano.
- **Supporto universale:** Touch, Tastiera (`WASD`/Frecce + `Spazio`) e Gamepad.
- **PWA Offline:** `manifest.json`, `sw.js` e icone `192x192` / `512x512` già incluse.

## Come pubblicarlo su GitHub Pages
1. Crea un repository pubblico su GitHub (es. `mondo-in-miniatura`).
2. Estrai questo archivio e carica tutti i file nella root del repository (`index.html`, `manifest.json`, `sw.js`, `css/`, `js/`, `icons/`).
3. Vai in **Settings → Pages** → *Build and deployment* → seleziona **Deploy from a branch**, ramo `main` e cartella `/ (root)`, poi clicca **Save**.
4. Dopo 1-2 minuti il gioco sarà online su `https://TUO-USERNAME.github.io/mondo-in-miniatura/`.

