# Dozer Tower

> **Lingua / Language:** [Italiano](#italiano) · [English](#english)

---

<a id="italiano"></a>
## Italiano

**Dozer Tower** è una web app interattiva in puro HTML, CSS e JavaScript (zero librerie esterne) nata dall'evoluzione di un semplice script CLI in Python. L'obiettivo è costruire una torre piano dopo piano scegliendo tra nove stili diversi, in due modalità giocabili distinte.

### Caratteristiche principali
- **Due modalità di gioco**:
  - **Versione ASCII**: fedele allo stile testuale originale da terminale, con caratteri monospazio perfettamente allineati.
  - **Versione Realistica**: resa architettonica in CSS puro con facciate, vetrate, balconi, mattoni, giardini pensili, orologio e attico.
- **9 tipi di piano (`1`–`9`)**: Normale, Finestrato, Rinforzato, Balcone, Vetrate, Orologio, Mattoni, Giardino Pensile e Attico.
- **Barra Spaziatrice personalizzabile**: aggiunge rapidamente il piano predefinito (di default segue la sequenza *1 Normale, 2 Finestrati*, oppure può essere impostata su uno qualsiasi dei 9 piani).
- **Interfaccia pulita**: palette bianco, grigio e nero con tasti arancioni, **tema chiaro/scuro** salvato in `localStorage` e **sidebar a scomparsa** apribile dal menu `☰`.
- **Popup AD fisso con zoom**: banner pubblicitario fisso sempre visibile; cliccandoci si apre una finestra modale con l'immagine ingrandita.
- **Easter egg nascosto**: prova a completare una torre davvero molto alta per scoprire cosa succede.

### Comandi da tastiera
| Tasto | Azione |
| --- | --- |
| `Spazio` | Aggiunge il piano predefinito |
| `1` – `9` | Aggiunge il piano corrispondente |
| `Backspace` | Annulla l'ultimo piano aggiunto |
| `Invio` / `X` | Completa e mostra la torre |
| `R` | Ricomincia la partita |
| `Esc` | Chiude la sidebar o la finestra AD |

### Struttura del progetto
```text
dozer-tower/
├── index.html                 # Struttura della pagina, sidebar e modale AD
├── styles.css                 # Palette bianco/grigio/nero, temi e animazioni
├── app.js                     # Logica di gioco, scorciatoie e gestione viste
├── README.md                  # Documentazione bilingue
└── assets/
    └── angelo-caputi-ad.png   # Banner pubblicitario
```

### Avvio
Non richiede installazione né build: apri direttamente `index.html` nel browser.

---

<a id="english"></a>
## English

**Dozer Tower** is an interactive web app built with pure HTML, CSS, and Vanilla JavaScript (zero external libraries), evolved from a simple Python CLI script. Build your tower floor by floor using nine architectural styles across two playable modes.

### Key Features
- **Two playable modes**:
  - **ASCII Version**: faithful to the original terminal aesthetic with aligned monospace art.
  - **Realistic Version**: pure CSS architectural rendering featuring concrete, windows, steel reinforcement, balconies, glass walls, a clock floor, brickwork, hanging gardens, and a penthouse.
- **9 floor types (`1`–`9`)**: Standard, Windowed, Reinforced, Balcony, Panoramic Glass, Clock, Brick, Hanging Garden, and Penthouse.
- **Customizable Spacebar default**: quickly adds your default floor (defaults to the *1 Standard, 2 Windowed* cycle, or can be set to any of the 9 floor types).
- **Clean UI**: white, gray, and black palette with orange buttons, **Light / Dark theme** persisted in `localStorage`, and a **hidden slide-out sidebar** toggled via the `☰` menu button.
- **Fixed AD popup with lightbox**: persistent AD banner that opens an enlarged in-site modal view when clicked.
- **Hidden easter egg**: try finishing a very tall tower to see what happens.

### Keyboard Controls
| Key | Action |
| --- | --- |
| `Space` | Add default floor |
| `1` – `9` | Add specific floor type |
| `Backspace` | Undo last floor |
| `Enter` / `X` | Complete and display the tower |
| `R` | Restart the game |
| `Esc` | Close the sidebar or AD modal |

### Project Structure
```text
dozer-tower/
├── index.html                 # Page layout, sidebar, and AD modal
├── styles.css                 # Monochrome + orange palette, themes, animations
├── app.js                     # Game logic, keyboard shortcuts, and view state
├── README.md                  # Bilingual documentation
└── assets/
    └── angelo-caputi-ad.png   # AD banner image
```

### Getting Started
No dependencies or build step required—just open `index.html` directly in your browser.
## License

This project is licensed under the **Ryoeh Proprietary License v1.2**.

All rights not expressly granted by the license are reserved. Viewing the source code does not grant permission to reuse, modify, reproduce, or redistribute it.

For the complete license terms, see the [Ryoeh Proprietary License v1.2](https://github.com/Ryoeh/Ryoeh-License/blob/main/versions/RYOEH-PROPRIETARY-LICENSE-v1.2.txt).

For permission requests, please open an [Issue](https://github.com/Ryoeh/Ryoeh-License/issues).
