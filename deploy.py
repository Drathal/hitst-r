#!/usr/bin/env python3
"""Deploy index.html anonymously to ship.page and verify the live page.

No account, API key, or login is used. Anonymous ship.page drops get a new
URL on every deploy and expire after about 7 days. The one-time claim token
returned by ship.page is deliberately neither printed nor stored.
"""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "index.html"
LAST_DEPLOY = ROOT / "last-deploy.json"
DEPLOY_URL = "https://ship.page/deploy?agent=muse"
EXPECTED_TITLE = "<title>Fucking Hitstär</title>"
FORBIDDEN = [
    "Spieler 1",
    "Spieler 2",
    "Apple Music",
    "Deezer",
    "raten die Jahre",
    "Schick den Link an die zweite Person",
]


def fail(message: str) -> "SystemExit":
    print(f"Fehler: {message}", file=sys.stderr)
    return SystemExit(1)


def check_source(html: str) -> None:
    if EXPECTED_TITLE not in html:
        raise fail(f"Titel {EXPECTED_TITLE!r} fehlt in index.html")
    for name in ("Markus", "Anaïs", "Neue Raum-ID", "fucking-hitstar-host-room-code"):
        if name not in html:
            raise fail(f"{name} fehlt in index.html")
    found = [text for text in FORBIDDEN if text in html]
    if found:
        raise fail("Unerwünschter Text in index.html: " + ", ".join(found))


def format_expiry(value: object) -> str:
    if not isinstance(value, str) or not value:
        return "nicht angegeben"
    try:
        moment = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return value
    berlin = moment.astimezone(ZoneInfo("Europe/Berlin"))
    return berlin.strftime("%d.%m.%Y, %H:%M Uhr MEZ/MESZ") + f" ({value})"


def main() -> int:
    if not INDEX.is_file():
        raise fail(f"{INDEX} nicht gefunden")

    html_bytes = INDEX.read_bytes()
    check_source(html_bytes.decode("utf-8"))

    request = urllib.request.Request(
        DEPLOY_URL,
        data=html_bytes,
        method="POST",
        headers={"Content-Type": "text/html; charset=utf-8"},
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        body = error.read().decode("utf-8", "replace")
        raise fail(f"ship.page antwortete mit HTTP {error.code}: {body[:500]}")
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as error:
        raise fail(f"Deploy fehlgeschlagen: {error}")

    url = payload.get("url")
    if not isinstance(url, str) or not url.startswith("https://"):
        raise fail(f"Keine gültige URL in ship.page-Antwort: {payload!r}")

    expires_raw = (
        payload.get("expires_at")
        or payload.get("expiresAt")
        or payload.get("expiry")
        or payload.get("expires")
    )

    # Verify the published page: HTTP 200 and expected title.
    try:
        with urllib.request.urlopen(url, timeout=60) as response:
            status = response.status
            live_html = response.read().decode("utf-8", "replace")
    except (urllib.error.URLError, TimeoutError) as error:
        raise fail(f"Deploy-URL {url} nicht erreichbar: {error}")
    if status != 200:
        raise fail(f"Deploy-URL {url} antwortete mit HTTP {status}")
    if EXPECTED_TITLE not in live_html:
        raise fail(f"Titel auf {url} stimmt nicht")
    check_source(live_html)

    record = {
        "url": url,
        "expires_at": expires_raw,
        "deployed_at": datetime.now(ZoneInfo("Europe/Berlin")).isoformat(),
        "verified_http_status": status,
        "verified_title": "Fucking Hitstär",
    }
    LAST_DEPLOY.write_text(
        json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    print(f"URL: {url}")
    print(f"Ablauf: {format_expiry(expires_raw)}")
    print("Geprüft: HTTP 200, Titel „Fucking Hitstär“, Lobby-Texte ok")
    print(f"Gespeichert in: {LAST_DEPLOY.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
