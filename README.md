# Poker Tournament App

Eine lokale, browserbasierte Anwendung zur Verwaltung und Durchführung von Pokerturnieren.

Zu finden unter [[gitv](https://r3dphil.github.io/PokerTournamentApp/)](https://r3dphil.github.io/PokerTournamentApp/)

## Projektstruktur

```text
Poker Tournament App/
│
├── index.html              # HTML-Grundstruktur und Benutzeroberfläche
├── style.css               # Gestaltung und Layout
├── script.js               # Anwendungslogik und Interaktionen
│
├── create_all_in_one.py    # Erstellt die zusammengeführte HTML-Datei
│
└── All In One/
    └── PokerTournamentApp.html  # Zusammengeführte Version
```

## Versionen

Das Projekt bietet zwei Möglichkeiten, die Anwendung zu verwenden:

### 1. Entwicklungsvariante

Die Anwendung wird aus drei getrennten Dateien geladen:

- `index.html`
- `style.css`
- `script.js`

Diese Variante ist für die Weiterentwicklung vorgesehen. Änderungen an Design oder Funktionalität können direkt in den jeweiligen Dateien vorgenommen werden.

### 2. All-in-One-Version

Die All-in-One-Version fasst die drei Dateien zu einer einzigen HTML-Datei zusammen.

Dabei werden:
- die Inhalte von `style.css` in einen HTML-`<style>`-Block eingefügt,
- die Inhalte von `script.js` in einen HTML-`<script>`-Block eingefügt,
- die ursprüngliche HTML-Struktur aus `index.html` übernommen.

Das Ergebnis ist:

`All In One/PokerTournamentApp.html`

Diese Version eignet sich insbesondere zur Weitergabe und Nutzung ohne die drei separaten Quelldateien.

## All-in-One-Version erstellen

Voraussetzung ist eine installierte Python-Umgebung.

1. Sicherstellen, dass `index.html`, `style.css` und `script.js` im Projektverzeichnis liegen.
2. Das Python-Skript `create_all_in_one.py` ausführen.
3. Die fertige Datei befindet sich anschließend im Ordner `All In One`.

Der Ausgabeordner wird bei Bedarf automatisch erstellt. Eine bereits vorhandene Ausgabedatei wird überschrieben.

## Hinweise

- Die drei Quelldateien bleiben unverändert.
- Die All-in-One-Datei wird bei jeder Ausführung neu aus den Quelldateien generiert.
- Änderungen an der Entwicklungsvariante werden erst nach erneuter Ausführung des Python-Skripts in die All-in-One-Version übernommen.
- Weitere externe Ressourcen wie Bilder, Logos oder JSON-Dateien werden nicht automatisch eingebettet. Diese müssen gegebenenfalls weiterhin separat verfügbar sein.

## Empfehlung

Die Entwicklung sollte grundsätzlich mit den drei getrennten Quelldateien erfolgen. Die All-in-One-Version dient als zusammengeführte Ausgabe und sollte nicht direkt bearbeitet werden, da Änderungen bei der nächsten Generierung überschrieben werden.
