# Fucking Hitstär

Eigenständiges Musik-Zeitleisten-Spiel für Markus (fester Host) und Anaïs
(feste zweite Spielerin). Läuft komplett außerhalb von Muse: Anaïs braucht
kein Muse, kein Instagram und kein Login, nur den Browser-Link.

**Spielen:** https://drathal.github.io/hitst-r/
(GitHub Pages aus diesem Repository, Branch `main`, Ordner `/` – kein
Ablaufdatum, kein Badge. Ein Push auf `main` aktualisiert die Seite.)

## Spielen

In der Lobby gibt es zwei unabhängige Auswahlen: **„Gegeneinander“**
(vorausgewählt) oder **„Koop“** und **„Jeder am eigenen Handy“**
(vorausgewählt, Ablauf unten) oder **„Zusammen an einem Handy“**.
Im Koop bauen Markus und Anaïs abwechselnd **eine gemeinsame
Zeitleiste**: Richtige Platzierung bleibt darin, falsche Karte wird
verworfen und die andere Person ist dran. Im Koop gibt es eine
weitere Auswahl: **„10 Songs“** (bei gemeinsam 10 Karten gewinnen
beide zusammen, „Zusammen geschafft!“) oder **„Endlos“** (spielen,
bis drei Lieder hintereinander falsch einsortiert werden; ein
richtiges Lied setzt die Fehler-Serie zurück, drei Herzen zeigen
den Stand; die Länge der gemeinsamen Zeitleiste ist der Score).
Revanche wie sonst.
An einem Handy spielen beide abwechselnd auf demselben Gerät, ohne
Verbindung und ohne Einladungslink: Vor jedem Zug zeigt eine
Übergabe-Ansicht groß, wer dran ist („Handy weitergeben“); erst nach
dem Tippen auf „Los geht's“ wird der Song gezogen, und wer dran ist,
sieht nur die eigene Zeitleiste (im Koop die gemeinsame). Ziel fest
10, „Song nicht mehr spielen“ und Revanche in allen vier
Kombinationen.

1. Markus öffnet die URL oben, bleibt in der Lobby und kopiert den
   Einladungslink für Anaïs. Seine Host-Raum-ID bleibt im Browser
   gespeichert und überlebt Neuladen, sodass derselbe Einladungslink
   weiter gilt. Mit **Neue Raum-ID** in der Lobby oder der URL-Endung
   `?new=1` erzeugt er bewusst eine frische ID; der alte Einladungslink
   gilt danach nicht mehr. Ist die gespeicherte ID noch von einer alten
   Lobby (anderer Tab/Browser) belegt, vergibt das Spiel nach kurzem
   Warten automatisch eine neue ID und aktualisiert den Einladungslink
   in der Lobby – dann den dort angezeigten Link schicken.
2. Anaïs öffnet den Einladungslink und ist direkt verbunden; ihr
   „bereit“-Status erscheint erst nach der Verbindung.
3. Markus startet; das Ziel ist fest 10 Karten. Beide hören denselben
   geheimen Songausschnitt direkt im Browser (öffentliche iTunes-Previews,
   kein Streaming-Login) und ordnen das Erscheinungsjahr abwechselnd in
   ihre eigene Zeitleiste ein. Danach: Auflösung, Weiter, Revanche.

Markus muss seine Lobby geöffnet lassen: Die Verbindung läuft per
PeerJS/WebRTC direkt zwischen den beiden Browsern.

## Songliste und Previews

Die Songliste steht als eigene Datei `songs.json` daneben (nicht inline
in `index.html`) und wird beim Start per `fetch` geladen; GitHub Pages
liefert sie gleich mit aus. Format:
`{"songs":[{"title","artist","year","previewUrl","artwork"}]}`.

Stand 1.9.0: 984 Songs. Oben in der Kopfzeile steht klein, wie viele
Songs in der Auswahl sind (Liste minus vorgemerkte Blacklist-Songs). Die ursprünglichen 339 kuratierten Songs sind
übernommen, dazu 240 neue: je Band/Künstler aus Markus’ Spotify-
Playlists (v. a. Liked Songs) wenn möglich die 2 bekanntesten Titel
(Spotify-Top-Titel), Duplikate entfernt. Dazu seit 1.5.0 weitere
405 Songs aus Anaïs’ Deezer-Playlist „Favorite tracks“ (421 Titel,
250 Künstler, je wenn möglich die 2 bekanntesten Titel). 978 Songs
haben eine vorab aufgelöste iTunes-Preview-URL (alle neuen per HTTP
verifiziert);
das Spiel braucht zur Laufzeit **keine** iTunes-Suche mehr. Nur die
6 Songs ohne iTunes-Preview (u. a. „Boulevard of Broken Dreams“,
„Roller“) würden – erst wenn alle Songs mit Preview durch sind – per
Fallback-Suche (fetch mit Retries, JSONP als letzter Ausweg) versucht.
Lädt eine Preview-URL im Browser einmal nicht, zieht der Host
automatisch einen Ersatz-Song (max. 3 pro Runde).

## Koop-Endlos-Highscore

Der Endlos-Highscore (längste gemeinsame Zeitleiste, mit Datum) wird
persistent auf zwei Wegen gespeichert, es zählt immer der höhere
Wert aus beiden:

- **Lokal** im Browser (`localStorage`, Schlüssel
  `fucking-hitstar-coop-highscore`, JSON `{score, date}`).
- **Öffentlich synchronisiert** über den kostenlosen Key-Value-
  Speicher [keyvalue.immanuel.co](https://keyvalue.immanuel.co/)
  (kein Konto, keine Zugangsdaten). App-Key `rk3fhsam` und Item-Key
  `coop-endless-highscore` stehen bewusst im Code (`index.html`,
  Konstanten `HIGHSCORE_APP_KEY`/`HIGHSCORE_ITEM_KEY`); gespeichert
  wird nur `score|datum`, keine persönlichen Daten. Jeder, der den
  App-Key kennt, könnte den Wert ändern – für einen Highscore ok.

Beim Laden und beim Auswählen von Koop/Endlos liest das Spiel den
öffentlichen Wert und übernimmt den höheren Stand (lokal höher wird
hochgeschoben); am Spielende speichert der Host einen neuen
Highscore lokal und öffentlich, Anaïs sieht ihn über den
Spielstand und speichert ihn lokal mit. Ist der Dienst nicht
erreichbar (Timeout 4 s), läuft alles still lokal weiter – das
Spiel blockiert nie. Anzeige: dezent in der Lobby bei
Koop-Endlos, im Spielstand und am Spielende („Neuer Highscore!“
mit Konfetti).

## Songs vormerken („Song nicht mehr spielen“)

In der Ratephase sitzt oben rechts neben dem Play-Knopf ein runder
⊘-Knopf **„Song nicht mehr spielen“** (beide Spieler dürfen ihn
drücken; Anaïs’ Druck geht an den Host).
Der aktuelle geheime Song wird sofort durch einen Ersatz-Song ersetzt
und dauerhaft ausgeschlossen: Er steht danach in der Blacklist im
`localStorage` des Host-Geräts (Schlüssel
`fucking-hitstar-blacklist`, Einträge mit `title`, `artist`, `year`,
`previewUrl`, `markedAt`) und wird bei keinem künftigen Spiel mehr
gezogen.

So liest Lilly die vorgemerkten Songs aus, um sie aus `songs.json` zu
entfernen: Markus tippt in der Lobby auf **„Vorgemerkte Songs
kopieren“** (Knopf erscheint nur, wenn die Liste nicht leer ist) und
schickt die kopierte JSON-Liste an Lilly. Alternativ in der
Browser-Konsole auf dem Host-Gerät: `hitstarBlacklist()` oder
`localStorage.getItem("fucking-hitstar-blacklist")`.

Neu auflösen (z. B. nach Songlisten-Änderungen):

```bash
cd ~/workspace/projects/fucking-hitstar
node resolve-previews.js          # nur Einträge ohne Preview
node resolve-previews.js --force  # alle neu auflösen
```

## Tests

End-to-End-Tests liegen in `tests/` und spielen alle vier
Modus-Kombinationen (gegeneinander/Koop × ein Handy/eigene Handys)
plus Koop-Endlos (drei Fehler hintereinander, Serie-Reset,
Highscore lokal/öffentlich, Dienst-Ausfall-Fallback), Gast-Ansicht,
Lobby-Anzeigen, Blacklist und Sieg/Revanche. Der öffentliche
Highscore-Speicher wird im Test gestubbt, es wird nichts ins Netz
geladen.
komplett durch – in Headless-Chromium mit PeerJS-Stub (die
Host-/Gast-Nachrichten werden im Test zwischen zwei Browser-Kontexten
weitergereicht) und gestubbtem Audio (stille WAV-Datei statt echter
Previews). Der Test startet seinen eigenen lokalen Server für das
Projektverzeichnis.

```bash
cd tests
npm install   # einmalig: puppeteer-core (lädt keinen Browser)
npm test
```

Voraussetzung: Node.js und ein installiertes Chromium/Chrome. Gefunden
wird es über `CHROME_PATH`, übliche Systempfade oder den
Playwright-Browser-Cache (`~/.cache/ms-playwright`); sonst z. B.
`CHROME_PATH=/usr/bin/chromium npm test`. Mit `SHOTS=1 npm test`
landen zusätzlich Screenshots (Lobby, Ratephase, Auflösung, Übergabe,
Sieg; Handybreite und Desktop) in `tests/screenshots/`.

## Deployen (nach jeder Änderung)

Änderungen committen und auf `main` pushen – GitHub Pages serviert
`index.html` aus dem Repository-Root, die Seite ist kurz danach unter
https://drathal.github.io/hitst-r/ aktuell.

(`deploy.sh`/`deploy.py`/`last-deploy.json` sind der alte anonyme
ship.page-Weg mit 7-Tage-Ablauf und werden nicht mehr gebraucht.)

- Einladungslinks nur an Anaïs schicken: Jeder mit dem Link kann
  versuchen, als zweite Spielerin beizutreten.

## Dateien

- `index.html` – das Spiel (lädt `songs.json` per fetch, keine Build-Schritte)
- `songs.json` – Songliste mit Preview-URLs und Covern
- `resolve-previews.js` – löst iTunes-Preview-URLs vorab auf und schreibt
  sie in `songs.json`
- `CHANGELOG.md` – Versions-/Änderungsnotizen
- `tests/` – End-to-End-Tests (siehe Abschnitt „Tests“)
- `deploy.sh` / `deploy.py` / `last-deploy.json` – alter ship.page-Deploy
  (Legacy, nicht mehr nötig)

## Feste Eigenschaften (nicht wieder einbauen)

- Markus fester Host, Anaïs feste zweite Spielerin; kein „Spieler 1/2“,
  kein Namens-Textfeld in der Lobby
- Anaïs’ Bereit-Status erst nach Verbindung sichtbar
- Kein Untertitel, kein Apple-Music-/Deezer-Hinweis, keine direkten
  Erklärtexte an die beiden
- Songpreviews ohne Login, festes Ziel 10 Karten ohne Auswahlknopf, Revanche
- Zwei unabhängige Auswahlen in der Lobby: gegeneinander oder Koop
  (gemeinsame Zeitleiste; im Koop zusätzlich „10 Songs“ oder
  „Endlos“ bis drei falsche hintereinander, mit persistentem
  Highscore lokal + öffentlich, siehe oben) und zusammen an einem
  Handy (mit Übergabe-Ansicht vor jedem Zug) oder jeder am eigenen
  Handy
- Anzeigen nur, wo sie zählen: lokal/Solo keine Verbindungs- und
  Raumanzeigen, Raumcode nur in der Host-Lobby, „bereit“ nur bei
  verbundener Anaïs, „Alleine testen“ nur verteilt/gegeneinander
  ohne Anaïs
