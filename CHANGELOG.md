# Changelog

## 1.9.0 – 2027-01-02

- Koop-Endlosmodus: Im Koop gibt es jetzt die Auswahl „10 Songs“
  (wie bisher) oder „Endlos“. Endlos wird gespielt, bis drei
  Lieder hintereinander falsch einsortiert werden; ein richtiges
  Lied setzt die Fehler-Serie zurück, drei Herzen im Spielstand
  zeigen den Stand. Die Länge der gemeinsamen Zeitleiste ist der
  Score.
- Persistenter Highscore: lokal im Browser (`localStorage`) und
  öffentlich synchronisiert über den kostenlosen Key-Value-
  Speicher keyvalue.immanuel.co (kein Konto; App-Key steht
  bewusst im öffentlichen Code, gespeichert werden nur Zahl +
  Datum). Es zählt immer der höhere Wert; bei Dienst-Ausfall
  läuft alles still lokal weiter. Anzeige in der Lobby bei
  Koop-Endlos, im Spielstand und am Spielende („Neuer
  Highscore!“ mit Konfetti). Funktioniert lokal an einem Handy
  und verteilt (Host speichert/synchronisiert, Gast sieht den
  Stand über den Spielstand). Gegeneinander und Koop-10
  unverändert. Tests erweitert (Endlos lokal/verteilt,
  Serie-Reset, Highscore-Sync, Ausfall-Fallback), 60 Checks grün.

## 1.8.3 – 2027-01-02

- Der runde ⊘-Knopf „Song nicht mehr spielen“ sitzt jetzt etwas
  tiefer, optisch mittig zur Play-Zeile statt oberkantenbündig,
  und sein Icon ist deutlich größer. Knopf bleibt rund und gut
  tippbar; Funktion unverändert.

## 1.8.2 – 2027-01-02

- „Song nicht mehr spielen“ ist jetzt ein runder ⊘-Knopf oben
  rechts neben dem Play-Knopf (56 px, gut tippbar) statt eines
  langen Textknopfs in der Aktionsleiste. Er erscheint nur in der
  Ratephase; Funktion unverändert (Ersatz-Song sofort, dauerhafte
  Blacklist, beide Spieler, alle Modi).

## 1.8.1 – 2027-01-02

- Darstellungsfehler behoben: Die Karten hatten einen
  halbtransparenten Weiß-Verlauf als Glas-Effekt, der in manchen
  Browsern als große weiße, diagonal begrenzte Fläche gerendert
  wurde und Überschriften/Beschriftungen unleserlich machte.
  Alle Karten, Plätze, Spielstände und Zeitleisten-Karten haben
  jetzt solide dunkle Verläufe mit fester Hintergrundfarbe,
  `backdrop-filter` und `background-attachment: fixed` sind raus,
  die Seite hat eine feste dunkle Grundfarbe. Beschriftung
  „Einladungslink für Anaïs“ mit mehr Kontrast, deaktivierte
  Knöpfe besser lesbar. Alle Ansichten (Lobby lokal/verteilt,
  Ratephase, Auflösung, Übergabe, Sieg, Gast) in Handybreite
  und Desktop geprüft.

## 1.8.0 – 2027-01-02

- UX-Überarbeitung: modernes Dark-Design mit Farbverläufen und
  Glas-Karten, klare Hierarchie und große Touch-Ziele. Die zwei
  Lobby-Auswahlen sind jetzt Segmented Controls, die Spielerplätze
  Karten mit Avataren. Spielstand mit Fortschritts-Segmenten (10
  Karten) und Puls-Punkt bei der Person am Zug. Player mit großer
  Schallplatte (dreht sich beim Abspielen), Gradient-Fortschritt und
  großem Play-Knopf. Zeitleiste als Fluss mit Farb-Schiene,
  Jahres-Punkten und klaren gestrichelten Einfüge-Slots mit
  Plus-Markierung; die Aktionsleiste klebt unten und verdeckt keine
  Slots mehr. Auflösung mit Verdict-Pille und Einblend-Animation,
  Übergabe-Ansicht groß und schlicht, Sieg-Ansicht mit Pokal und
  Konfetti. Auf dem Desktop Player links (klebt beim Scrollen),
  Zeitleiste rechts. `prefers-reduced-motion` wird respektiert,
  Fokus bleibt sichtbar, Kontraste geprüft. Alle Regeln und
  Funktionen unverändert (Ziel fest 10, kein Namensfeld,
  Song-Anzahl oben, „Song nicht mehr spielen“, Blacklist-Export,
  stabile Raum-ID + Neue Raum-ID + `?new=1`, Gast bekommt in der
  Ratephase nur die Preview-URL, Anzeigen pro Modus wie 1.7.1).
- Tests als eigener Ordner `tests/` im Projekt: End-to-End-Lauf in
  Headless-Chromium (PeerJS- und Audio-Stub) über alle vier
  Modus-Kombinationen plus Gast-Ansicht, Lobby, Blacklist und
  Sieg/Revanche, wiederholbar per `npm test` (siehe README).

## 1.7.1 – 2027-01-02

- Anzeigen pro Modus-Kombination bereinigt, sodass nur das dasteht,
  was man dort braucht: An einem Handy und im Solo-Test keine
  Verbindungs-Statuspille und keine Raumpille mehr (und keine
  Verbindungs-Banner); der Raumcode steht beim Host nur noch in der
  Lobby, beim Gast gar nicht. Lobby-Plätze ohne „Host“/„Du“-Rollen;
  „bereit“ nur noch, wenn Anaïs wirklich verbunden ist (Host-Sicht).
  „Alleine testen“ nur noch verteilt und gegeneinander und nur,
  solange Anaïs nicht verbunden ist. Im Spiel: kein
  Verbindungs-Punkt im Punktestand, Karten-Zähler nur noch im
  Punktestand statt zusätzlich über jeder Zeitleiste, Punktestand
  auf der Ergebnis-Ansicht weg (Ergebnis steht in der Finish-Karte),
  Zug-Banner ohne Unterzeilen, Aktionsbereich ohne doppelte
  Hinweise/Warte-Texte und ganz weg, wenn er leer wäre. Ziel fest 10,
  Song-Anzahl oben und „Song nicht mehr spielen“ wie bisher.

## 1.7.0 – 2027-01-01

- Koop-Modus: In der Lobby gibt es jetzt zwei unabhängige Auswahlen –
  **„Gegeneinander“** (vorausgewählt, unverändert) oder **„Koop“**
  und wie bisher **„Zusammen an einem Handy“** oder **„Jeder am
  eigenen Handy“** (vorausgewählt). Im Koop bauen Markus und Anaïs
  abwechselnd eine gemeinsame Zeitleiste (eine gemeinsame Startkarte):
  Richtige Platzierung bleibt darin, falsche Karte wird verworfen und
  die andere Person ist dran. Bei gemeinsam 10 Karten gewinnen beide
  zusammen („Zusammen geschafft!“), Revanche behält Modus und Ort.
  Funktioniert lokal mit Übergabe-Ansicht und verteilt über den
  Einladungslink (Anaïs bekommt in der Ratephase weiter nur die
  Preview-URL). „Song nicht mehr spielen“, Song-Anzahl oben und
  Ziel fest 10 in allen vier Kombinationen.

## 1.6.0 – 2027-01-01

- Ein-Handy-Modus: In der Lobby wählt Markus zwischen
  **„Zusammen an einem Handy“** und **„Jeder am eigenen Handy“**
  (vorausgewählt, bisheriger Ablauf mit Einladungslink unverändert).
  An einem Handy spielen beide abwechselnd auf demselben Gerät:
  Vor jedem Zug kommt eine Übergabe-Ansicht („Handy weitergeben“,
  groß „Markus/Anaïs ist dran“), erst nach dem Tippen auf
  „Los geht's“ wird der Song gezogen. Wer dran ist, sieht nur die
  eigene Zeitleiste groß; Ziel fest 10, „Song nicht mehr spielen“
  und Revanche (mit wechselnder Startperson und Übergabe) wie
  bisher. Keine Verbindung nötig; ein laufendes Ein-Handy-Spiel
  wird nicht an ein verbundenes zweites Handy gesendet.

## 1.5.0 – 2027-01-01

- Anaïs’ Deezer-Playlist („Favorite tracks“, 421 Titel) ins Spiel
  eingetragen: je Band/Künstler wenn möglich die 2 bekanntesten
  Titel (250 Künstler ausgewertet, bei nur einem Playlist-Titel der
  bekannteste weitere Titel ergänzt), Duplikate zur bestehenden
  Liste entfernt. 405 neue Songs, jetzt **984 Songs** gesamt;
  978 haben eine vorab aufgelöste iTunes-Preview-URL (alle 405
  neuen per HTTP verifiziert), die 6 ohne Preview bleiben Fallback
  wie bisher. 14 ausgewählte Titel ohne iTunes-Preview wurden
  ausgelassen.

## 1.4.1 – 2027-01-01

- Kleine Anzeige oben in der Kopfzeile, wie viele Songs in der
  Auswahl sind (z. B. „579 Songs“): geladene `songs.json` minus
  vorgemerkte Blacklist-Songs. Aktualisiert sich nach dem Laden der
  Liste und nach jeder Blacklist-Änderung; der Host schickt die Zahl
  im Spielstand an Anaïs mit, damit beide dieselbe sehen.

## 1.4.0 – 2027-01-01

- Songliste erweitert und ausgelagert: Sie steht jetzt als eigene
  `songs.json` daneben (nicht mehr inline in `index.html`) und wird
  per `fetch` geladen. 579 Songs gesamt: die 339 kuratierten plus
  240 neue – je Band/Künstler aus Markus’ Spotify-Playlists wenn
  möglich die 2 bekanntesten Titel (133 Künstler ausgewertet,
  Duplikate entfernt). Preview-URLs/Cover der neuen Titel sind vorab
  aufgelöst und alle 240 per HTTP verifiziert; 573 von 579 Songs
  haben eine Preview, die 6 ohne bleiben Fallback wie bisher.
  Start-/Solo-Knöpfe sind erst aktiv, wenn `songs.json` geladen ist;
  bei Ladefehler gibt es ein Banner mit „Erneut versuchen“.
- Neuer Knopf „Song nicht mehr spielen“ in der Ratephase (beide
  Spieler): Der aktuelle geheime Song wird sofort ersetzt und
  dauerhaft ausgeschlossen (Blacklist im `localStorage` des
  Host-Geräts, Schlüssel `fucking-hitstar-blacklist`). In der Lobby
  kopiert „Vorgemerkte Songs kopieren“ die Liste als JSON, damit
  Lilly die Titel später aus `songs.json` entfernen kann
  (Details im README).
- `resolve-previews.js` arbeitet jetzt auf `songs.json` statt auf
  dem Inline-Array in `index.html`.

## 1.3.2 – 2027-01-01

- Namens-Textfeld aus der Lobby entfernt: Die Namen Markus und Anaïs
  stehen fest und werden wie bisher an den Spielerplätzen angezeigt.

## 1.3.1 – 2027-01-01

- Ziel fest auf 10 Karten gesetzt: Die Ziel-Auswahlknöpfe (5/7/10) sind
  aus der Lobby entfernt, jedes Spiel startet mit Ziel 10.

## 1.3.0 – 2026-12-31

- Fix „Song konnte nicht geladen werden“: Die Preview-URLs (und Cover)
  von 333 der 339 kuratierten Songs sind jetzt vorab per
  `resolve-previews.js` aufgelöst, per HTTP verifiziert und in
  `index.html` eingebettet. Startkarten und geheimer Song brauchen zur
  Laufzeit keine iTunes-Suche mehr (vorher: 5 parallele JSONP-Suchen
  mit 6-s-Timeout pro Karte – ein langsamer Batch reichte für den
  Fehler). Die 6 Songs ohne iTunes-Preview kommen erst dran, wenn alle
  eingebetteten durch sind.
- Fallback-Suche für Songs ohne eingebettete Preview robuster: fetch
  mit 10-s-Timeout und Retries mit Backoff, kleinere Batches,
  US-Store als zusätzliche Quelle, JSONP nur noch als letzter Ausweg;
  Fehler erst nach mehreren echten Fehlversuchen.
- Lädt eine Preview-URL im Browser nicht, zieht der Host automatisch
  einen Ersatz-Song (auch wenn der Fehler auf Anaïs’ Seite auftritt),
  statt dass beide vor einem stummen geheimen Song sitzen.
- Hosting ist jetzt GitHub Pages (https://drathal.github.io/hitst-r/),
  README entsprechend aktualisiert; ship.page-Deploy ist Legacy.

## 1.2.0 – 2026-12-30

- Fix „Der Raum konnte nicht erstellt werden“ / „Verbindung wird erneuert…“:
  Ist die gespeicherte Raum-ID noch registriert (z. B. alte Lobby in einem
  anderen Tab/Browser), wird kurz gewartet, ob sie frei wird; sonst vergibt
  das Spiel automatisch eine neue Raum-ID, speichert sie und aktualisiert den
  Einladungslink, statt endlos dieselbe belegte ID zu versuchen.
- Eindeutigeres Peer-ID-Präfix (`fucking-hitstar-markus-…`), damit die
  Raum-IDs nicht mit fremden PeerJS-Apps kollidieren.
- Netzwerkfehler beim Raum-Erstellen und beim Gast-Beitritt werden mit
  Backoff automatisch erneut versucht; Banner erst nach mehreren Fehlversuchen.
  Events alter Peer-Instanzen können den Status nicht mehr überschreiben.
- Gast verbindet sich nach Host-Reload automatisch neu; eine tote
  Gast-Verbindung blockiert den Platz nicht mehr als „voll“.

## 1.1.0 – 2026-12-27

- Host-Raum-ID bleibt per `localStorage` über Neuladen hinweg stabil;
  derselbe Einladungslink für Anaïs gilt weiter.
- Neuer Button „Neue Raum-ID“ in der Lobby und URL-Parameter `?new=1`
  für einen bewusst frischen Raum; der alte Einladungslink gilt danach
  nicht mehr.
- Ship.page-Badge geprüft: Auf der kostenlosen Stufe wird das
  „Hosted on ship.page“-Badge offiziell angezeigt und nur per Pro oder
  Page Pass entfernt; kein legitimer Aus-Schalter, daher kein Hack.

## 1.0.0 – 2026-12-27

- Eigenständige Version außerhalb von Muse als wiederholbar deploybares
  Projekt angelegt (`index.html`, `deploy.sh`, `deploy.py`, README).
- Deploy: anonym über ship.page, neue URL je Deploy, Ablauf nach ca. 7 Tagen.
- Markus fester Host, Anaïs feste zweite Spielerin; ihr Bereit-Status
  erscheint erst nach Verbindung über den Einladungslink.
- Kein Untertitel, kein Apple-Music-/Deezer-Hinweis, keine direkten
  Erklärtexte an die beiden.
- Geheime Songausschnitte direkt im Browser ohne Streaming-Login
  (öffentliche iTunes-Previews, kuratierte Songliste mit festen Jahren).
- Ziel 5/7/10 Karten, Auflösung, Weiter, Revanche.
