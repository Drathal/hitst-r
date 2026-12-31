#!/usr/bin/env node
/*
 * Löst für alle kuratierten Songs in index.html die iTunes-Preview-URL
 * (und das Cover) vorab auf und bettet sie als 4./5. Element in die
 * SONGS-Einträge ein: [Titel, Artist, Jahr, PreviewUrl, ArtworkUrl].
 * Dadurch muss das Spiel zur Laufzeit keine iTunes-Suche mehr machen.
 *
 * Aufruf:  node resolve-previews.js [--force]
 *   Ohne --force werden nur Einträge ohne Preview neu aufgelöst,
 *   mit --force alle. Songs ohne Treffer bleiben 3-elementig und
 *   werden zur Laufzeit per Fallback-Suche versucht bzw. übersprungen.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "index.html");
const FORCE = process.argv.includes("--force");

function normalize(s) {
  return String(s || "").toLowerCase()
    .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function mainTitle(title) {
  return normalize(String(title).replace(/\([^)]*\)/g, " ").replace(/\[[^\]]*\]/g, " "));
}
/* Gleiche Match-Logik wie matchTrack() in index.html. */
function matchTrack(song, results) {
  const wantTitle = mainTitle(song[0]);
  const wantArtist = normalize(String(song[1]).split(/\s+(?:feat\.?|ft\.?)\s+/i)[0]);
  let best = null, bestScore = 0;
  (results || []).forEach(function (r) {
    if (!r.previewUrl || !r.trackName || !r.artistName) return;
    const t = normalize(r.trackName), a = normalize(r.artistName);
    const hay = t + " " + a + " " + normalize(r.collectionName);
    if (/karaoke|tribute|originally performed|made famous|instrumental|lullaby|8 bit|cover version/.test(hay)) return;
    if (/\blive\b/.test(t) && !/\blive\b/.test(normalize(song[0]))) return;
    if (/remix/.test(t) && !/remix/.test(normalize(song[0]))) return;
    let titleScore = 0;
    if (t === normalize(song[0]) || t === wantTitle) titleScore = 60;
    else if (wantTitle.length >= 4 && t.indexOf(wantTitle) !== -1) titleScore = 45;
    else if (mainTitle(r.trackName).length >= 4 && wantTitle.indexOf(mainTitle(r.trackName)) !== -1) titleScore = 35;
    let artistScore = 0;
    if (a === wantArtist) artistScore = 40;
    else if (a.indexOf(wantArtist) !== -1 || wantArtist.indexOf(a) !== -1) artistScore = 30;
    const score = titleScore + artistScore;
    if (titleScore >= 35 && artistScore >= 30 && score > bestScore) { bestScore = score; best = r; }
  });
  return best;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function itunesSearch(term, country) {
  const url = "https://itunes.apple.com/search?term=" + encodeURIComponent(term) +
    "&country=" + (country || "DE") + "&media=music&entity=song&limit=15";
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (res.status === 403 || res.status === 429) { await sleep(5000 * (attempt + 1)); continue; }
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (e) {
      if (attempt === 3) throw e;
      await sleep(1500 * Math.pow(2, attempt));
    }
  }
  throw new Error("rate limited");
}

async function resolveSong(song) {
  const cleanTitle = String(song[0]).replace(/\([^)]*\)/g, "").trim();
  let data = await itunesSearch(song[1] + " " + cleanTitle);
  let hit = matchTrack(song, data.results);
  if (!hit) {
    data = await itunesSearch(cleanTitle);
    hit = matchTrack(song, data.results);
  }
  if (!hit) {
    /* Manche Titel fehlen im DE-Store oder ohne Preview (z. B. explicit);
       die US-Preview-URL spielt auch hier. */
    data = await itunesSearch(song[1] + " " + cleanTitle, "US");
    hit = matchTrack(song, data.results);
  }
  if (!hit) return null;
  return {
    previewUrl: hit.previewUrl,
    artwork: hit.artworkUrl100 ? hit.artworkUrl100.replace("100x100", "300x300") : null,
    matchedTitle: hit.trackName,
    matchedArtist: hit.artistName,
  };
}

async function main() {
  const html = fs.readFileSync(FILE, "utf8");
  const m = html.match(/var SONGS = \[([\s\S]*?)\n\];/);
  if (!m) throw new Error("SONGS-Array nicht gefunden");
  const SONGS = eval("[" + m[1] + "]");
  console.log("Songs gesamt:", SONGS.length);

  const todo = SONGS.map((s, i) => i).filter((i) => FORCE || !SONGS[i][3]);
  console.log("Aufzulösen:", todo.length);

  let done = 0, found = 0;
  const missing = [];
  const CONCURRENCY = 3;
  let cursor = 0;
  async function worker() {
    while (cursor < todo.length) {
      const i = todo[cursor++];
      const song = SONGS[i];
      try {
        const hit = await resolveSong(song);
        if (hit) {
          song[3] = hit.previewUrl;
          if (hit.artwork) song[4] = hit.artwork; else delete song[4];
          found++;
        } else {
          delete song[3]; delete song[4];
          missing.push(song[0] + " — " + song[1]);
        }
      } catch (e) {
        missing.push(song[0] + " — " + song[1] + " (Fehler: " + e.message + ")");
      }
      done++;
      if (done % 25 === 0) console.log(done + "/" + todo.length, "Treffer bisher:", found);
      await sleep(120);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const withPreview = SONGS.filter((s) => s[3]).length;
  console.log("Mit Preview:", withPreview, "/", SONGS.length);
  if (missing.length) {
    console.log("Ohne Treffer (" + missing.length + "):");
    missing.forEach((x) => console.log("  -", x));
  }

  /* SONGS-Block neu schreiben: ein Eintrag pro Zeile, Dekaden-Kommentare. */
  const lines = [];
  let decade = null;
  for (const s of SONGS) {
    const d = Math.floor(s[2] / 10) * 10;
    if (d !== decade) { decade = d; lines.push("  /* " + d + "er */"); }
    const parts = [JSON.stringify(s[0]), JSON.stringify(s[1]), String(s[2])];
    if (s[3]) parts.push(JSON.stringify(s[3]));
    if (s[3] && s[4]) parts.push(JSON.stringify(s[4]));
    lines.push("  [" + parts.join(",") + "],");
  }
  lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, "");
  const block = "var SONGS = [\n" + lines.join("\n") + "\n];";
  fs.writeFileSync(FILE, html.replace(m[0], block));
  console.log("index.html aktualisiert.");
}

main().catch((e) => { console.error(e); process.exit(1); });
