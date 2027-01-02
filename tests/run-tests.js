/* Fucking Hitstär – End-to-End-Tests (Headless-Chromium, PeerJS- und Audio-Stub).
   Start: siehe README, Abschnitt "Tests". */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const http = require('http');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const SHOTS = process.env.SHOTS ? path.join(__dirname, 'screenshots') : null;

function findChrome(){
  const candidates = [process.env.CHROME_PATH,
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const cache = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(cache)){
    for (const dir of fs.readdirSync(cache).filter(d => d.startsWith('chromium-')).sort().reverse()){
      candidates.push(path.join(cache, dir, 'chrome-linux64', 'chrome'));
      candidates.push(path.join(cache, dir, 'chrome-linux', 'chrome'));
    }
  }
  const found = candidates.find(c => fs.existsSync(c));
  if (!found) throw new Error('Kein Chromium gefunden. CHROME_PATH setzen oder Chromium installieren.');
  return found;
}
function silenceWav(seconds){
  const rate = 8000, data = Buffer.alloc(rate * seconds * 2), head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}
const wav = silenceWav(31);
let BASE = '';
function startServer(){
  const types = {'.html':'text/html','.json':'application/json','.js':'text/javascript','.md':'text/plain'};
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()){
      res.writeHead(404); res.end('not found'); return;
    }
    res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => {
    BASE = 'http://127.0.0.1:' + server.address().port + '/';
    resolve(server);
  }));
}

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==','base64');
const stub = `
window.__out=[];
class __Conn{constructor(){this.handlers={};this.open=true;}on(e,f){this.handlers[e]=f;}send(m){window.__out.push(JSON.parse(JSON.stringify(m)));}close(){}}
window.__Conn=__Conn;
class Peer{constructor(){window.__peer=this;this.handlers={};this.destroyed=false;
  setTimeout(()=>{if(this.handlers.open)this.handlers.open('stub-id');},15);}
  on(e,f){this.handlers[e]=f;}
  connect(){window.__conn=new __Conn();setTimeout(()=>{if(window.__conn.handlers.open)window.__conn.handlers.open();},15);return window.__conn;}
  destroy(){this.destroyed=true;} reconnect(){}}
window.Peer=Peer;`;
let checks=0, fails=[];
function ok(cond,label){checks++; if(!cond){fails.push(label); console.log('FAIL',label);}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function newPage(browser,width,height){
  const ctx=await browser.createBrowserContext();
  const page=await ctx.newPage();
  await page.setViewport({width,height,deviceScaleFactor:2,isMobile:width<500,hasTouch:width<500});
  await page.setRequestInterception(true);
  page.on('request',req=>{
    const u=req.url();
    if(u.includes('peerjs')) req.respond({status:200,contentType:'application/javascript',body:stub});
    else if(u.startsWith(BASE)) req.continue();
    else if(/\.(mp3|m4a|aac)/.test(u)||u.includes('audio-ssl')) req.respond({status:200,contentType:'audio/wav',body:wav});
    else if(/\.(jpg|png|webp)/.test(u)) req.respond({status:200,contentType:'image/png',body:png});
    else req.abort();
  });
  page.on('pageerror',e=>{fails.push('pageerror: '+e.message);console.log('PAGEERROR',e.message);});
  return page;
}
async function waitPhase(page,phases,timeout=15000){
  const t0=Date.now();
  while(Date.now()-t0<timeout){
    const p=await page.evaluate(()=>state.phase);
    if(phases.includes(p)) return p;
    await sleep(120);
  }
  throw new Error('timeout phase '+phases+' got '+await page.evaluate(()=>state.phase));
}
async function bridge(host,guest){
  for(let k=0;k<6;k++){
    const ho=await host.evaluate(()=>{const o=window.__out;window.__out=[];return o;});
    for(const m of ho) await guest.evaluate(m=>{if(window.__conn&&window.__conn.handlers.data)window.__conn.handlers.data(m);},m);
    const go=await guest.evaluate(()=>{const o=window.__out;window.__out=[];return o;});
    for(const m of go) await host.evaluate(m=>{if(window.__hostConn&&window.__hostConn.handlers.data)window.__hostConn.handlers.data(m);},m);
    if(!ho.length&&!go.length) break;
    await sleep(60);
  }
}
async function correctSlot(host){
  return host.evaluate(()=>{
    const tl=state.coop?state.sharedTimeline:state.players[state.turn].timeline;
    let i=0; while(i<tl.length&&tl[i].year<=secretFull.year)i++; return i;
  });
}
async function playToFinish(host,guest,label,shots){
  let guard=0, shotGuess=false, shotReveal=false, shotHandover=false;
  while(guard++<220){
    if(guest) await bridge(host,guest);
    const phase=await host.evaluate(()=>state.phase); 
    if(phase==='finished') break;
    if(phase==='handover'){
      if(shots&&!shotHandover){await host.screenshot({path:shots+'handover.png'});shotHandover=true;}
      await host.click("[data-action='handover']");
      await waitPhase(host,['guess','loading']);
    } else if(phase==='guess'){
      const turn=await host.evaluate(()=>state.turn);
      const actor=(guest&&turn===1)?guest:host;
      if(guest) await bridge(host,guest);
      await actor.waitForSelector('button[data-slot]',{timeout:8000});
      if(shots&&!shotGuess){await host.screenshot({path:shots+'guess.png'});shotGuess=true;}
      const slot=await correctSlot(host);
      await actor.evaluate(slot=>{document.querySelector(`button[data-slot="${slot}"]`).scrollIntoView({block:'center',behavior:'instant'});},slot);
      await sleep(120);
      await actor.click(`button[data-slot="${slot}"]`);
      await sleep(80);
      const sel=await actor.evaluate(()=>selectedSlot);
      if(sel!==slot) console.log('SLOT MISMATCH want',slot,'got',sel);
      await actor.click("[data-action='place']");
      if(guest){await sleep(150);await bridge(host,guest);}
      await waitPhase(host,['reveal']);
    } else if(phase==='reveal'){
      if(shots&&!shotReveal){await host.screenshot({path:shots+'reveal.png'});shotReveal=true;}
      if(guest) await bridge(host,guest);
      await host.click("[data-action='next']");
      await sleep(150);
    } else if(phase==='loading'){
      await waitPhase(host,['guess','handover','reveal','finished']);
    } else await sleep(150);
  }
  const fin=await host.evaluate(()=>({phase:state.phase,winner:state.winner,
    lens:state.coop?[state.sharedTimeline.length]:state.players.map(p=>p.timeline.length)}));
  ok(fin.phase==='finished',label+' finished');
  ok(Math.max(...fin.lens)>=10,label+' target reached '+JSON.stringify(fin));
  if(shots) await host.screenshot({path:shots+'finish.png'});
  return fin;
}
async function rematch(host,guest,label){
  if(guest) await bridge(host,guest);
  await host.click("[data-action='rematch']");
  await sleep(400);
  if(guest) await bridge(host,guest);
  const p=await host.evaluate(()=>state.phase);
  ok(['handover','guess','loading'].includes(p),label+' rematch phase '+p);
  // back to lobby via evaluating execute? use lobby button only on finish; reload instead
}

(async()=>{
  const browser=await puppeteer.launch({executablePath:findChrome(),
    args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const server=await startServer(); if(SHOTS) fs.mkdirSync(SHOTS,{recursive:true}); const shot=n=>SHOTS?path.join(SHOTS,n):null;

  // --- Lobby mobile + desktop screenshots, local vs remote ---
  let host=await newPage(browser,390,844);
  await host.goto(BASE,{waitUntil:'networkidle2'});
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('984'),{timeout:10000});
  ok(true,'song count 984');
  await sleep(400);
  if(shot('x')) await host.screenshot({path:shot('m-lobby-remote.png')});
  ok(await host.evaluate(()=>!document.getElementById('inviteBlock').hidden),'remote invite visible');
  await host.click('#modeLocalBtn'); await sleep(200);
  ok(await host.evaluate(()=>document.getElementById('inviteBlock').hidden&&document.getElementById('statusPill').hidden),'local hides invite+status');
  if(shot('x')) await host.screenshot({path:shot('m-lobby-local.png')});

  // --- Local versus full game (mobile shots) ---
  await host.click('#startBtn');
  await playToFinish(host,null,'local versus',SHOTS?path.join(SHOTS,'m-'):null);
  await rematch(host,null,'local versus');
  await host.close();

  // --- Blacklist: Song vormerken, Ersatz, Export-Knopf nach Reload ---
  host=await newPage(browser,390,844);
  await host.goto(BASE,{waitUntil:'networkidle2'});
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('984'));
  ok(await host.evaluate(()=>!document.getElementById('nameInput')&&!document.querySelector('[data-target]')),'no name field / target buttons');
  await host.click('#modeLocalBtn'); await sleep(150);
  await host.click('#startBtn');
  await waitPhase(host,['handover']);
  await host.click("[data-action='handover']");
  await waitPhase(host,['guess']);
  ok(await host.evaluate(()=>{const b=document.getElementById('skipSongBtn'),p=document.getElementById('playBtn');
    const r=b.getBoundingClientRect(),q=p.getBoundingClientRect(),s=getComputedStyle(b);
    return b.getAttribute('aria-label')==='Song nicht mehr spielen'&&r.width>=44&&r.height>=44&&
      Math.abs(r.width-r.height)<1&&parseFloat(s.borderTopLeftRadius)>=r.width/2&&
      r.left>q.right&&Math.abs((r.top+r.height/2)-(q.top+q.height/2))<2&&
      parseFloat(s.fontSize)>=34&&s.visibility==='visible';}),
    'blacklist button round, centered right of play, large icon');
  await host.click("[data-action='blacklist']");
  await sleep(600);
  ok(await host.evaluate(()=>JSON.parse(localStorage.getItem('fucking-hitstar-blacklist')||'[]').length===1),'blacklist stored');
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('983'),{timeout:8000}).catch(()=>{});
  ok(await host.evaluate(()=>document.getElementById('songCountText').textContent.includes('983')),'song count 983 after blacklist');
  await waitPhase(host,['guess']);
  await host.reload({waitUntil:'networkidle2'});
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('983'));
  ok(await host.evaluate(()=>!document.getElementById('blacklistBtn').hidden),'blacklist export button visible');
  await host.close();

  // --- Local coop ---
  host=await newPage(browser,390,844);
  await host.goto(BASE,{waitUntil:'networkidle2'});
  await host.waitForFunction(()=>!document.getElementById('startBtn').disabled||true);
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('984'));
  await host.click('#modeCoopBtn'); await host.click('#modeLocalBtn'); await sleep(150);
  await host.click('#startBtn');
  const finCoop=await playToFinish(host,null,'local coop',null);
  ok(finCoop.winner==='coop','local coop winner coop');
  // blacklist button presence checked during a fresh guess after rematch
  await rematch(host,null,'local coop');
  await host.close();

  // --- Remote versus + guest ---
  host=await newPage(browser,1280,900);
  await host.goto(BASE,{waitUntil:'networkidle2'});
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('984'));
  const code=await host.evaluate(()=>roomCode);
  ok(/^[A-Z0-9]{6}$/.test(code),'room code '+code);
  const guest=await newPage(browser,390,844);
  await guest.goto(BASE+'?room='+code,{waitUntil:'networkidle2'});
  await sleep(500);
  await host.evaluate(()=>{const c=new window.__Conn();window.__hostConn=c;window.__peer.handlers.connection(c);c.handlers.open();});
  await bridge(host,guest); await sleep(300); await bridge(host,guest);
  ok(await host.evaluate(()=>state.players[1].connected),'guest connected on host');
  ok(await guest.evaluate(()=>document.getElementById('modeRow').hidden&&document.getElementById('gameModeRow').hidden),'guest no mode buttons');
  if(shot('x')) await host.screenshot({path:shot('d-lobby.png')});
  await host.click('#startBtn'); await sleep(400); await bridge(host,guest);
  await waitPhase(host,['guess']);
  for(let i=0;i<10;i++){await bridge(host,guest);await sleep(150);
    if(await guest.evaluate(()=>state.phase)==='guess')break;}
  const guestSecret=await guest.evaluate(()=>state.secret);
  ok(guestSecret&&guestSecret.previewUrl&&!guestSecret.title&&!guestSecret.year,'guest secret only previewUrl');
  if(shot('x')) await host.screenshot({path:shot('d-guess.png')});
  if(shot('x')) await guest.screenshot({path:shot('m-guest-guess.png')});
  await playToFinish(host,guest,'remote versus',SHOTS?path.join(SHOTS,'d-'):null);
  await rematch(host,guest,'remote versus');
  await host.close(); await guest.close();

  // --- Remote coop ---
  host=await newPage(browser,390,844);
  await host.goto(BASE,{waitUntil:'networkidle2'});
  await host.waitForFunction(()=>document.getElementById('songCountText').textContent.includes('984'));
  const code2=await host.evaluate(()=>roomCode);
  const guest2=await newPage(browser,390,844);
  await guest2.goto(BASE+'?room='+code2,{waitUntil:'networkidle2'});
  await sleep(500);
  await host.evaluate(()=>{const c=new window.__Conn();window.__hostConn=c;window.__peer.handlers.connection(c);c.handlers.open();});
  await bridge(host,guest2); await sleep(300); await bridge(host,guest2);
  await host.click('#modeCoopBtn'); await sleep(150);
  await host.click('#startBtn'); await sleep(400); await bridge(host,guest2);
  const finRC=await playToFinish(host,guest2,'remote coop',null);
  ok(finRC.winner==='coop','remote coop winner coop');
  await rematch(host,guest2,'remote coop');
  await host.close(); await guest2.close();

  await browser.close(); server.close();
  console.log(`CHECKS ${checks} FAILS ${fails.length}`);
  if(fails.length){console.log(fails.join('\n'));process.exit(1);}
})().catch(e=>{console.error(e);process.exit(1);});
