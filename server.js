'use strict';
/* 인챈트리스 마피아 온라인 서버. 추가 설치 없이 Node.js 18 이상에서 실행된다. */
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
const createGame=require('./engine'),{tr}=require('./lang');
const PORT=process.env.PORT||3000,read=f=>fs.readFileSync(path.join(__dirname,f)),PAGE=read('client.html');
/* 영어 주소(/en)는 같은 화면에 제목과 미리보기 문구만 영어로 바꿔 보낸다. */
const TAG='Last night’s friend is today’s enemy. A free party game of lies and hexes for 5 to 10 players. No app needed.';
const PAGE_EN=String(PAGE).replace('<html lang="ko">','<html lang="en">').replace(/<title>[^<]*/,'<title>Enchantress Mafia').replace(/(name="description" content=")[^"]*/,'$1'+TAG).replace(/(og:title" content=")[^"]*/,'$1Enchantress Mafia').replace(/(og:description" content=")[^"]*/,'$1'+TAG).replace('/og.png"','/og-en.png"').replace(/(<div id="app">).*?<\/div>/,'$1<h1>Enchantress Mafia</h1><p>Loading.</p></div>');
const HTML={'/':PAGE,'/en':PAGE_EN,'/guide':read('guide.html'),'/guide/en':read('guide.en.html')},LANG=read('lang.js');
const PICS={'/og-en.png':read('og-en.png'),'/og.png':fs.readFileSync(path.join(__dirname,'og.png')),'/icon.png':fs.readFileSync(path.join(__dirname,'icon.png'))};
const rooms=new Map(),L='ABCDEFGHJKMNPQRSTUVWXYZ';
const unesc=s=>s.replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)).replace(/<[^>]*>/g,'');
const send=(res,ev,d)=>res.write(`event: ${ev}\ndata: ${JSON.stringify(d)}\n\n`);
const on=s=>s.conns.size>0;
const host=r=>Math.max(0,r.seats.findIndex(on));
function push(r){r.at=Date.now();const h=host(r);r.seats.forEach((s,i)=>{if(!on(s))return;
 const v={room:r.code,lang:r.lang,host:i===h,...(r.game?{hist:s.hist,...r.game.view(i,r.seats.map(on))}:{you:i,n:r.n,talk:r.talk,seats:r.seats.map((x,j)=>({name:x.name,on:on(x),host:j===h}))})};s.conns.forEach(c=>send(c,'state',v))})}
function chat(r,c){r.log.push(c);if(r.log.length>200)r.log.shift();r.seats.forEach((s,i)=>{if(sees(r,i,c))s.conns.forEach(x=>send(x,'chat',c))})}
const sees=(r,i,c)=>!c.dead||!r.game||r.game.canChat(i)==='dead'||!!r.game.over();
function drop(r,s){s.conns.forEach(c=>{send(c,'gone',{});c.end()});r.seats=r.seats.filter(x=>x!==s);r.n=Math.max(5,r.seats.length,r.n);if(!r.seats.length)rooms.delete(r.code)}
const API={
create(b){if(rooms.size>=500)return{error:'지금은 방이 너무 많아요.'};let code;do code=Array.from({length:4},()=>L[crypto.randomInt(L.length)]).join('');while(rooms.has(code));
 rooms.set(code,{code,seats:[],n:5,talk:180,lang:b.lang==='en'?'en':'ko',game:null,log:[],at:Date.now()});return API.join({...b,room:code})},
join(b){const r=rooms.get(b.room),name=String(b.name||'').trim().slice(0,12);if(!r)return{error:'그런 방이 없어요. 코드를 확인해 주세요.'};if(!name)return{error:'이름을 적어주세요.'};
 if(r.game)return{error:'이미 게임이 시작된 방이에요.'};if(r.seats.length>=10)return{error:'방이 가득 찼어요.'};if(r.seats.some(s=>s.name===name))return{error:'같은 이름이 있어요. 다른 이름을 써주세요.'};
 const token=crypto.randomBytes(16).toString('hex');r.seats.push({name,token,hist:Array.isArray(b.hist)&&typeof b.hist[0]==='string'&&Number.isInteger(b.hist[1])?b.hist.slice(0,2):null,conns:new Set(),t:Date.now()});r.n=Math.max(r.n,r.seats.length);push(r);return{room:r.code,token}}};
const ACT={
n:(r,i,b,h)=>{if(h&&!r.game&&Number.isInteger(b.n))r.n=Math.min(10,Math.max(5,r.seats.length,b.n))},
talk:(r,i,b,h)=>{if(h&&!r.game&&[60,120,180,240,300].includes(b.v))r.talk=b.v},
start:(r,i,b,h)=>{if(!h||r.game)return;const names=r.seats.map(s=>s.name);r.log=[];r.seats.forEach(s=>s.conns.forEach(c=>send(c,'log',[])));
 r.game=createGame(names,r.n,(j,m,name,dead)=>chat(r,{name,text:unesc(m),dead}),r.talk,r.lang,r.seats.map(s=>s.hist));
 r.seats.forEach((s,j)=>{const k=r.game._S().P[j].r;s.hist=[k,s.hist?.[0]===k?s.hist[1]+1:1]})},
again:(r)=>{if(r.game?.over()){r.game=null;r.seats.filter(s=>s.left).forEach(s=>drop(r,s))}},
leave:(r,i)=>{if(r.game){r.seats[i].left=true;r.seats[i].conns.forEach(c=>c.end());r.seats[i].conns.clear()}else drop(r,r.seats[i])},
act:(r,i,b)=>r.game?.act(i,b.id,b.v),ready:(r,i,b)=>r.game?.ready(i,b.id,r.seats.map(on)),ring:(r,i)=>r.game?.ring(i),accuse:(r,i,b)=>r.game?.accuse(i,b.v),
chat:(r,i,b)=>{const s=r.seats[i],t=String(b.text||'').trim().slice(0,120),m=r.game?r.game.canChat(i):'all';if(!t||!m)return;if(Date.now()-(s.said||0)<400)return;s.said=Date.now();chat(r,{name:s.name,text:t,dead:m==='dead'&&!r.game.over()});r.game?.hear(i,t,m==='dead')}};
const json=(res,o,c=200)=>{res.writeHead(c,{'content-type':'application/json; charset=utf-8'});res.end(JSON.stringify(o))};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');
 if(req.method==='GET'&&Object.hasOwn(HTML,u.pathname)){res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});return res.end(HTML[u.pathname])}
 if(req.method==='GET'&&u.pathname==='/lang.js'){res.writeHead(200,{'content-type':'text/javascript; charset=utf-8','cache-control':'no-cache'});return res.end(LANG)}
 if(req.method==='GET'&&u.pathname==='/events'){const r=rooms.get(u.searchParams.get('room')),s=r?.seats.find(x=>x.token===u.searchParams.get('token'));
  res.writeHead(200,{'content-type':'text/event-stream; charset=utf-8','cache-control':'no-cache, no-transform','x-accel-buffering':'no'});
  if(!s){send(res,'gone',{});return res.end()}
  s.conns.add(res);const i=r.seats.indexOf(s);send(res,'log',r.log.filter(c=>sees(r,i,c)));push(r);
  req.on('close',()=>{s.conns.delete(res);s.t=Date.now();if(rooms.get(r.code)===r)push(r)});return}
 if(req.method==='POST'&&u.pathname==='/api'){let t='';req.setEncoding('utf8');req.on('data',d=>{t+=d;if(t.length>4096)req.destroy()});
  let en='ko';const no=(o,c)=>json(res,o.error?{error:tr(en,o.error)}:o,c);
  req.on('end',()=>{try{const b=JSON.parse(t);if(!b||typeof b!=='object')throw 0;en=b.lang==='en'?'en':'ko';if(Object.hasOwn(API,b.a))return no(API[b.a](b));
   const r=rooms.get(b.room),i=r?r.seats.findIndex(s=>s.token===b.token):-1;if(i<0)return no({error:'방을 찾을 수 없어요.'});if(!Object.hasOwn(ACT,b.a))return no({error:'알 수 없는 요청이에요.'},400);
   ACT[b.a](r,i,b,i===host(r));if(b.a!=='chat')push(r);json(res,{ok:1})}catch(e){if(e instanceof Error&&!(e instanceof SyntaxError))console.error(e);no({error:'요청을 처리하지 못했어요.'},400)}});return}
 if(req.method==='GET'&&Object.hasOwn(PICS,u.pathname)){res.writeHead(200,{'content-type':'image/png','cache-control':'public, max-age=86400'});return res.end(PICS[u.pathname])}
 /* 고치기 전에 진행 중인 게임이 있는지 확인하는 주소. 숫자만 알려준다. */
 if(req.method==='GET'&&u.pathname==='/status')return json(res,{playing:[...rooms.values()].filter(r=>r.game&&!r.game.over()&&r.seats.some(on)).length,open:[...rooms.values()].filter(r=>r.seats.some(on)).length});
 if(req.method==='GET'&&u.pathname==='/ping'){res.writeHead(204);return res.end()}
 res.writeHead(404);res.end()});
/* 시간이 다 되면 저절로 다음으로 넘어간다. 모두 나간 방은 멈춰 둔다. */
setInterval(()=>{const now=Date.now();for(const r of rooms.values())if(r.game&&r.seats.some(on))try{r.game.chatter();if(r.game.tick(r.seats.map(on),r.seats.map(s=>!on(s)&&(s.left||now-s.t>20000))))push(r)}catch(e){console.error(e)}},300);
setInterval(()=>{const now=Date.now();for(const r of rooms.values()){r.seats.forEach(s=>s.conns.forEach(c=>c.write(': ping\n\n')));
 if(!r.game){const gone=r.seats.filter(s=>!on(s)&&now-s.t>60000);gone.forEach(s=>drop(r,s));if(gone.length)push(r)}
 if(!r.seats.some(on)&&now-r.at>30*60000)rooms.delete(r.code)}},20000).unref();
server.listen(PORT,'0.0.0.0',()=>{console.log(`\n게임이 켜졌어요.\n\n  이 컴퓨터:        http://localhost:${PORT}`);for(const a of Object.values(os.networkInterfaces()).flat())if(a.family==='IPv4'&&!a.internal)console.log(`  같은 와이파이:    http://${a.address}:${PORT}`);console.log('\n끄려면 Ctrl+C를 누르세요.\n')});
