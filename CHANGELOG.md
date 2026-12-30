# Changelog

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
