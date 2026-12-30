# Fucking Hitstär

Eigenständiges Musik-Zeitleisten-Spiel für Markus (fester Host) und Anaïs
(feste zweite Spielerin). Läuft komplett außerhalb von Muse: Anaïs braucht
kein Muse, kein Instagram und kein Login, nur den Browser-Link.

## Spielen

1. Markus öffnet die aktuelle URL (steht in `last-deploy.json`), bleibt in
   der Lobby und kopiert den Einladungslink für Anaïs. Seine Host-Raum-ID
   bleibt im Browser gespeichert und überlebt Neuladen, sodass derselbe
   Einladungslink weiter gilt. Mit **Neue Raum-ID** in der Lobby oder der
   URL-Endung `?new=1` erzeugt er bewusst eine frische ID; der alte
   Einladungslink gilt danach nicht mehr. Ist die gespeicherte ID noch von
   einer alten Lobby (anderer Tab/Browser) belegt, vergibt das Spiel nach
   kurzem Warten automatisch eine neue ID und aktualisiert den
   Einladungslink in der Lobby – dann den dort angezeigten Link schicken.
2. Anaïs öffnet den Einladungslink und ist direkt verbunden; ihr
   „bereit“-Status erscheint erst nach der Verbindung.
3. Markus wählt 5, 7 oder 10 Karten und startet. Beide hören denselben
   geheimen Songausschnitt direkt im Browser (öffentliche iTunes-Previews,
   kein Streaming-Login) und ordnen das Erscheinungsjahr abwechselnd in
   ihre eigene Zeitleiste ein. Danach: Auflösung, Weiter, Revanche.

Markus muss seine Lobby geöffnet lassen: Die Verbindung läuft per
PeerJS/WebRTC direkt zwischen den beiden Browsern.

## Deployen (nach jeder Änderung)

```bash
cd ~/workspace/projects/fucking-hitstar
./deploy.sh
```

Das Skript veröffentlicht `index.html` anonym über ship.page (kein Account,
kein API-Key), prüft die neue Seite per HTTP (Status 200, Titel
„Fucking Hitstär“, keine unerwünschten Texte) und gibt neue URL und
Ablaufdatum aus. URL und Ablauf werden in `last-deploy.json` gespeichert.

Wichtig:

- Jeder anonyme Deploy bekommt eine **neue URL** und läuft nach etwa
  **7 Tagen** ab. Danach einfach erneut `./deploy.sh` ausführen und den
  neuen Link verwenden.
- Der von ship.page zurückgegebene Claim-Token wird bewusst weder
  ausgegeben noch gespeichert.
- Einladungslinks nur an Anaïs schicken: Jeder mit dem Link kann
  versuchen, als zweite Spielerin beizutreten.
- Das kleine „Hosted on ship.page“-Badge unten rechts gehört zur
  kostenlosen ship.page-Stufe und lässt sich dort nicht legitim
  standardmäßig ausblenden; Besucher können es wegklicken. Entfernt wird
  es laut ship.page mit Pro (4 USD/Monat) oder einem Page Pass
  (9 USD einmalig für eine Seite). Ein kostenloser Claim-Account entfernt
  das Badge nicht.

## Dateien

- `index.html` – das komplette Spiel (eine Datei, keine Build-Schritte)
- `deploy.sh` / `deploy.py` – anonymer Deploy zu ship.page inkl. Prüfung
- `last-deploy.json` – letzte veröffentlichte URL und Ablaufdatum
- `CHANGELOG.md` – Versions-/Änderungsnotizen

## Feste Eigenschaften (nicht wieder einbauen)

- Markus fester Host, Anaïs feste zweite Spielerin; kein „Spieler 1/2“
- Anaïs’ Bereit-Status erst nach Verbindung sichtbar
- Kein Untertitel, kein Apple-Music-/Deezer-Hinweis, keine direkten
  Erklärtexte an die beiden
- Songpreviews ohne Login, Ziel 5/7/10 Karten, Revanche
